import mongoose from 'mongoose';
import path from 'node:path';
import { Application } from '../models/Application.js';
import { User } from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import {
  deleteResumeFromGridFS,
  getResumeFileRecord,
  openResumeDownloadStream,
  uploadResumeBufferToGridFS,
} from '../services/gridfsService.js';

function sanitizeResumeFilename(originalName) {
  const base = path.basename(originalName || 'resume.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
  return base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`;
}

export const listMyResumes = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    resumes: req.user.resumes || [],
  });
});

export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select a PDF resume file to upload.');
  }

  const safeName = sanitizeResumeFilename(req.file.originalname);
  const stored = await uploadResumeBufferToGridFS({
    buffer: req.file.buffer,
    filename: safeName,
    metadata: {
      studentId: String(req.user._id),
      uploadedByEmail: req.user.email,
    },
  });

  const user = await User.findById(req.user._id);
  const shouldBeDefault = user.resumes.length === 0 || req.body.isDefault === 'true';

  if (shouldBeDefault) {
    user.resumes.forEach((item) => {
      item.isDefault = false;
    });
  }

  user.resumes.push({
    fileId: stored.fileId,
    filename: stored.filename,
    originalName: req.file.originalname,
    sizeBytes: stored.sizeBytes,
    isDefault: shouldBeDefault,
    uploadedAt: new Date(),
  });

  await user.save();

  res.status(201).json({
    success: true,
    message: 'PDF resume uploaded securely to GridFS.',
    resumes: user.resumes,
    uploaded: user.resumes[user.resumes.length - 1],
  });
});

export const setDefaultResume = asyncHandler(async (req, res) => {
  const { fileId } = req.params;
  const user = await User.findById(req.user._id);
  const target = user.resumes.find((item) => String(item.fileId) === fileId);

  if (!target) {
    throw new ApiError(404, 'Resume not found in your profile.');
  }

  user.resumes.forEach((item) => {
    item.isDefault = String(item.fileId) === fileId;
  });

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Default resume updated.',
    resumes: user.resumes,
  });
});

export const replaceResume = asyncHandler(async (req, res) => {
  const { fileId } = req.params;
  if (!req.file) {
    throw new ApiError(400, 'Please provide a replacement PDF file.');
  }

  const user = await User.findById(req.user._id);
  const existing = user.resumes.find((item) => String(item.fileId) === fileId);
  if (!existing) {
    throw new ApiError(404, 'Original resume version not found.');
  }

  const safeName = sanitizeResumeFilename(req.file.originalname);
  const stored = await uploadResumeBufferToGridFS({
    buffer: req.file.buffer,
    filename: safeName,
    metadata: {
      studentId: String(req.user._id),
      replacedFileId: fileId,
    },
  });

  const oldFileId = existing.fileId;
  existing.fileId = stored.fileId;
  existing.filename = stored.filename;
  existing.originalName = req.file.originalname;
  existing.sizeBytes = stored.sizeBytes;
  existing.uploadedAt = new Date();

  await user.save();
  await deleteResumeFromGridFS(oldFileId);

  res.status(200).json({
    success: true,
    message: 'Resume replaced successfully.',
    resumes: user.resumes,
  });
});

export const deleteResume = asyncHandler(async (req, res) => {
  const { fileId } = req.params;
  const user = await User.findById(req.user._id);
  const index = user.resumes.findIndex((item) => String(item.fileId) === fileId);

  if (index === -1) {
    throw new ApiError(404, 'Resume not found.');
  }

  const [removed] = user.resumes.splice(index, 1);
  if (removed.isDefault && user.resumes.length > 0) {
    user.resumes[0].isDefault = true;
  }

  await user.save();
  await deleteResumeFromGridFS(removed.fileId);

  res.status(200).json({
    success: true,
    message: 'Resume deleted from GridFS.',
    resumes: user.resumes,
  });
});

export const streamResumeFile = asyncHandler(async (req, res) => {
  const { fileId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(fileId)) {
    throw new ApiError(400, 'Invalid resume identifier.');
  }

  const fileDoc = await getResumeFileRecord(fileId);
  if (!fileDoc) {
    throw new ApiError(404, 'Resume file not found in storage.');
  }

  // Strictly enforce document access: owner student or an admin reviewing an application with this resume
  let authorized = false;
  if (req.user.role === 'student') {
    authorized = (req.user.resumes || []).some((r) => String(r.fileId) === fileId);
    if (!authorized) {
      const ownApp = await Application.findOne({ student: req.user._id, resumeFileId: fileId }).lean();
      authorized = Boolean(ownApp);
    }
  } else if (req.user.role === 'admin') {
    const linkedApp = await Application.findOne({ resumeFileId: fileId }).lean();
    authorized = Boolean(linkedApp);
  }

  if (!authorized) {
    throw new ApiError(403, 'You are not authorized to access this resume document.');
  }

  const isDownload = req.query.download === 'true' || req.query.download === '1';
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader(
    'Content-Disposition',
    `${isDownload ? 'attachment' : 'inline'}; filename="${fileDoc.filename}"`
  );

  const downloadStream = openResumeDownloadStream(fileId);
  downloadStream.on('error', () => {
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: 'Failed to stream resume PDF.' });
    }
  });
  downloadStream.pipe(res);
});
