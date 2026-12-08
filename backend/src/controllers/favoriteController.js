import { Favorite } from '../models/Favorite.js';
import { Listing } from '../models/Listing.js';
import { created, success } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { NotFoundError } from '../utils/AppError.js';
import { listingToClient } from '../services/listingService.js';
import { paginationMeta, parsePagination } from '../utils/pagination.js';

export const list = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { student: req.user._id };
  const [rows, total] = await Promise.all([
    Favorite.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('listing').lean(),
    Favorite.countDocuments(filter),
  ]);
  return success(res, {
    data: rows
      .filter((r) => r.listing)
      .map((r) => ({ id: r._id, createdAt: r.createdAt, listing: listingToClient(r.listing) })),
    meta: paginationMeta({ page, limit, total }),
  });
});

export const add = asyncHandler(async (req, res) => {
  const listing = await Listing.findOne({ _id: req.body.listingId, status: 'approved' });
  if (!listing) throw new NotFoundError('Listing not found');
  const fav = await Favorite.findOneAndUpdate(
    { student: req.user._id, listing: listing._id },
    { $setOnInsert: { student: req.user._id, listing: listing._id } },
    { upsert: true, new: true }
  );
  return created(res, { message: 'Added to favorites', data: fav });
});

export const remove = asyncHandler(async (req, res) => {
  await Favorite.findOneAndDelete({ student: req.user._id, listing: req.params.listingId });
  return success(res, { message: 'Removed from favorites', data: null });
});
