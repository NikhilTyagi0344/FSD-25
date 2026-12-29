import { Notification } from '../models/Notification.js';

/**
 * Creates a notification safely while ignoring duplicate dedupeKey conflicts.
 */
export async function createNotification({ recipient, type, title, message, link = '/student/notifications', dedupeKey = null }) {
  try {
    return await Notification.create({
      recipient,
      type,
      title,
      message,
      link,
      dedupeKey,
    });
  } catch (error) {
    if (error && error.code === 11000) {
      return null;
    }
    throw error;
  }
}

export async function notifyStudentsBulk(recipients, payloadBuilder) {
  const operations = recipients.map(async (studentId) => {
    const payload = payloadBuilder(studentId);
    return createNotification({ recipient: studentId, ...payload });
  });
  await Promise.allSettled(operations);
}
