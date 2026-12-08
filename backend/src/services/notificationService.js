import { Notification } from '../models/Notification.js';

export async function notifyUser({ userId, title, body, type, meta = {} }, session) {
  return new Notification({ user: userId, title, body, type, meta }).save({ session });
}

export async function listNotifications(userId, { unreadOnly, skip, limit }) {
  const filter = { user: userId };
  if (unreadOnly) filter.readAt = null;
  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: userId, readAt: null }),
  ]);
  return { items, total, unreadCount };
}

export async function markRead(userId, notificationId) {
  return Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { $set: { readAt: new Date() } },
    { new: true }
  );
}

export async function markAllRead(userId) {
  const result = await Notification.updateMany(
    { user: userId, readAt: null },
    { $set: { readAt: new Date() } }
  );
  return result.modifiedCount;
}
