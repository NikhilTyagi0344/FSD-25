import mongoose from 'mongoose';
import { Feedback } from '../models/Feedback.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { logActivity } from '../services/activityService.js';

export const submitFeedback = asyncHandler(async (req, res) => {
  const { name, email, category = 'General Inquiry', subject, message } = req.body;

  const feedback = await Feedback.create({
    user: req.user?._id || null,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    category,
    subject: subject.trim(),
    message: message.trim(),
  });

  res.status(201).json({
    success: true,
    message: 'Thank you! Your message has been received by the placement support team.',
    feedback,
  });
});

export const getMyFeedback = asyncHandler(async (req, res) => {
  const items = await Feedback.find({
    $or: [{ user: req.user._id }, { email: req.user.email }],
  })
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    feedback: items,
  });
});

export const getAllFeedback = asyncHandler(async (_req, res) => {
  const items = await Feedback.find().sort({ createdAt: -1 }).lean();
  res.status(200).json({
    success: true,
    feedback: items,
  });
});

export const respondToFeedback = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid feedback ID.');
  }

  const { status, adminReply } = req.body;
  const updated = await Feedback.findByIdAndUpdate(
    id,
    {
      ...(status ? { status } : {}),
      ...(adminReply !== undefined ? { adminReply: String(adminReply).trim() } : {}),
    },
    { new: true, runValidators: true }
  );

  if (!updated) {
    throw new ApiError(404, 'Feedback entry not found.');
  }

  await logActivity({
    actor: req.user,
    action: 'FEEDBACK_UPDATED',
    entityType: 'Feedback',
    entityId: updated._id,
    details: `Updated feedback "${updated.subject}" to ${updated.status}`,
  });

  res.status(200).json({
    success: true,
    message: 'Feedback updated.',
    feedback: updated,
  });
});
