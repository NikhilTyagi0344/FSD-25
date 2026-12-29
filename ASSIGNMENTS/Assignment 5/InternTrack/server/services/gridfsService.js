import mongoose from 'mongoose';
import { Readable } from 'node:stream';
import { getGridFSBucket } from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Validates that an uploaded file buffer begins with the PDF magic header (%PDF-).
 */
export function assertValidPdfBuffer(buffer, originalName = '') {
  if (!buffer || buffer.length < 5) {
    throw new ApiError(400, 'Uploaded resume file is empty or corrupted.');
  }

  const header = buffer.subarray(0, 5).toString('ascii');
  if (header !== '%PDF-') {
    throw new ApiError(400, 'Invalid PDF file signature. Only authentic PDF resumes are accepted.');
  }

  if (originalName && !originalName.toLowerCase().endsWith('.pdf')) {
    throw new ApiError(400, 'Resume filename must have a .pdf extension.');
  }
}

export async function uploadResumeBufferToGridFS({ buffer, filename, metadata = {} }) {
  assertValidPdfBuffer(buffer, filename);
  const bucket = getGridFSBucket();

  return new Promise((resolve, reject) => {
    const uploadStream = bucket.openUploadStream(filename, {
      contentType: 'application/pdf',
      metadata,
    });

    const readable = Readable.from(buffer);
    readable
      .pipe(uploadStream)
      .on('error', (err) => reject(err))
      .on('finish', () => {
        resolve({
          fileId: uploadStream.id,
          filename: uploadStream.filename,
          sizeBytes: buffer.length,
        });
      });
  });
}

export async function getResumeFileRecord(fileId) {
  if (!mongoose.Types.ObjectId.isValid(fileId)) {
    throw new ApiError(400, 'Invalid resume file ID.');
  }
  const bucket = getGridFSBucket();
  const objectId = new mongoose.Types.ObjectId(fileId);
  const files = await bucket.find({ _id: objectId }).toArray();
  return files[0] || null;
}

export function openResumeDownloadStream(fileId) {
  const bucket = getGridFSBucket();
  return bucket.openDownloadStream(new mongoose.Types.ObjectId(fileId));
}

export async function deleteResumeFromGridFS(fileId) {
  if (!mongoose.Types.ObjectId.isValid(fileId)) {
    return;
  }
  const bucket = getGridFSBucket();
  const objectId = new mongoose.Types.ObjectId(fileId);
  const existing = await bucket.find({ _id: objectId }).toArray();
  if (existing.length > 0) {
    await bucket.delete(objectId);
  }
}
