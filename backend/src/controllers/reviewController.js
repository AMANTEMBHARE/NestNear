import { Review } from '../models/Review.js';
import * as reviewService from '../services/reviewService.js';
import { created, success } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const create = asyncHandler(async (req, res) => {
  const review = await reviewService.createReview(req.user, req.body);
  return created(res, { message: 'Review published', data: review });
});

export const update = asyncHandler(async (req, res) => {
  const review = await reviewService.updateReview(req.user, req.params.id, req.body);
  return success(res, { message: 'Review updated', data: review });
});

export const remove = asyncHandler(async (req, res) => {
  await reviewService.deleteReview(req.user, req.params.id);
  return success(res, { message: 'Review deleted', data: null });
});

export const forListing = asyncHandler(async (req, res) => {
  const items = await Review.find({ listing: req.params.id, isHidden: false })
    .populate('student', 'name')
    .sort({ createdAt: -1 })
    .lean();
  return success(res, { data: items });
});
