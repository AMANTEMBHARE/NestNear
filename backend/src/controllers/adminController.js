import { Booking } from '../models/Booking.js';
import { Listing } from '../models/Listing.js';
import { Report } from '../models/Report.js';
import { Review } from '../models/Review.js';
import { User } from '../models/User.js';
import { LISTING_STATUS, PROVIDER_VERIFICATION, ROLES } from '../config/constants.js';
import { success } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paginationMeta, parsePagination } from '../utils/pagination.js';
import { NotFoundError, ForbiddenError } from '../utils/AppError.js';
import { listingToClient } from '../services/listingService.js';
import { recountListingRating } from '../services/reviewService.js';
import { notifyUser } from '../services/notificationService.js';
import { sanitizeUser } from '../utils/sanitizeUser.js';

export const stats = asyncHandler(async (_req, res) => {
  const [users, providers, listings, bookings, reviews, pendingListings, pendingProviders] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: ROLES.PROVIDER }),
    Listing.countDocuments(),
    Booking.countDocuments(),
    Review.countDocuments(),
    Listing.countDocuments({ status: LISTING_STATUS.PENDING }),
    User.countDocuments({ role: ROLES.PROVIDER, providerVerificationStatus: PROVIDER_VERIFICATION.PENDING }),
  ]);
  return success(res, {
    data: { users, providers, listings, bookings, reviews, pendingListings, pendingProviders },
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  return success(res, {
    data: items.map(sanitizeUser),
    meta: paginationMeta({ page, limit, total }),
  });
});

export const setUserActive = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    throw new ForbiddenError('You cannot deactivate your own admin account');
  }
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: req.body.isActive },
    { new: true }
  );
  if (!user) throw new NotFoundError('User not found');
  return success(res, { data: sanitizeUser(user) });
});

export const verifyProvider = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role !== ROLES.PROVIDER) throw new NotFoundError('Provider not found');
  user.providerVerificationStatus = req.body.status;
  user.verificationNote = req.body.note || '';
  await user.save();
  await notifyUser({
    userId: user._id,
    title: 'Verification update',
    body: `Your provider verification is now ${req.body.status}.`,
    type: 'provider_verified',
  });
  return success(res, { data: sanitizeUser(user) });
});

export const listListings = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const [items, total] = await Promise.all([
    Listing.find(filter).populate('owner', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Listing.countDocuments(filter),
  ]);
  return success(res, {
    data: items.map(listingToClient),
    meta: paginationMeta({ page, limit, total }),
  });
});

export const moderateListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw new NotFoundError('Listing not found');
  listing.status = req.body.status;
  if (req.body.status === LISTING_STATUS.REJECTED || req.body.status === LISTING_STATUS.DEACTIVATED) {
    listing.isAvailable = false;
  }
  if (req.body.status === LISTING_STATUS.APPROVED) listing.isAvailable = listing.occupancy.availableBeds > 0;
  await listing.save();
  await notifyUser({
    userId: listing.owner,
    title: 'Listing moderation',
    body: `Your listing "${listing.title}" is now ${listing.status}.`,
    type: 'listing_moderated',
    meta: { listingId: listing._id },
  });
  return success(res, { data: listingToClient(listing) });
});

export const listBookings = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const [items, total] = await Promise.all([
    Booking.find().populate('listing', 'title').populate('student', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Booking.countDocuments(),
  ]);
  return success(res, { data: items, meta: paginationMeta({ page, limit, total }) });
});

export const listReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const [items, total] = await Promise.all([
    Review.find().populate('student', 'name').populate('listing', 'title').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Review.countDocuments(),
  ]);
  return success(res, { data: items, meta: paginationMeta({ page, limit, total }) });
});

export const hideReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new NotFoundError('Review not found');
  review.isHidden = Boolean(req.body.isHidden);
  await review.save();
  await recountListingRating(review.listing);
  await notifyUser({
    userId: review.student,
    title: 'Review moderation',
    body: review.isHidden ? 'A review you wrote was hidden by a moderator.' : 'Your review is visible again.',
    type: 'review_moderated',
  });
  return success(res, { data: review });
});

export const listReports = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const [items, total] = await Promise.all([
    Report.find().populate('reporter', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Report.countDocuments(),
  ]);
  return success(res, { data: items, meta: paginationMeta({ page, limit, total }) });
});

export const resolveReport = asyncHandler(async (req, res) => {
  const report = await Report.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status, adminNote: req.body.adminNote || '' },
    { new: true }
  );
  if (!report) throw new NotFoundError('Report not found');
  return success(res, { data: report });
});

export const createReport = asyncHandler(async (req, res) => {
  const report = await Report.create({ ...req.body, reporter: req.user._id });
  return success(res, { status: 201, message: 'Report submitted', data: report });
});
