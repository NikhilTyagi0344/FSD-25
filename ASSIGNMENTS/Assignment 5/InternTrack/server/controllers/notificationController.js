import mongoose from 'mongoose';
import { Notification } from '../models/Notification.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  res.status(200).json({
    success: true,
    unreadCount,
    notifications,
  });
});

export const markAsRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid notification ID.');
  }

  const updated = await Notification.findOneAndUpdate(
    { _id: id, recipient: req.user._id },
    { isRead: true },
    { new: true }
  );

  if (!updated) {
    throw new ApiError(404, 'Notification not found.');
  }

  res.status(200).json({
    success: true,
    notification: updated,
  });
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });

  res.status(200).json({
    success: true,
    message: 'All notifications marked as read.',
  });
});
