import * as notificationService from '../services/notificationService.js';
import { success } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paginationMeta, parsePagination } from '../utils/pagination.js';
import { NotFoundError } from '../utils/AppError.js';

export const list = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const result = await notificationService.listNotifications(req.user._id, {
    unreadOnly: req.query.unread === 'true',
    skip,
    limit,
  });
  return success(res, {
    data: result.items,
    meta: { ...paginationMeta({ page, limit, total: result.total }), unreadCount: result.unreadCount },
  });
});

export const markOne = asyncHandler(async (req, res) => {
  const item = await notificationService.markRead(req.user._id, req.params.id);
  if (!item) throw new NotFoundError('Notification not found');
  return success(res, { data: item });
});

export const markAll = asyncHandler(async (req, res) => {
  const count = await notificationService.markAllRead(req.user._id);
  return success(res, { message: 'All notifications marked read', data: { count } });
});
