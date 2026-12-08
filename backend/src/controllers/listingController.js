import { Listing } from '../models/Listing.js';
import { Review } from '../models/Review.js';
import { Favorite } from '../models/Favorite.js';
import * as listingService from '../services/listingService.js';
import { created, success } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paginationMeta, parsePagination } from '../utils/pagination.js';
import { getEnv } from '../config/env.js';

export const search = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { filter, sort } = await listingService.searchListings(req.query);
  const [items, total] = await Promise.all([
    Listing.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .select('title city locality rentPaise depositPaise photos ratingAverage ratingCount propertyType genderPreference occupancy amenities availableFrom isAvailable featured createdAt')
      .lean(),
    Listing.countDocuments(filter),
  ]);
  return success(res, {
    data: items.map(listingService.listingToClient),
    meta: paginationMeta({ page, limit, total }),
  });
});

export const featured = asyncHandler(async (req, res) => {
  const items = await Listing.find({ status: 'approved', isAvailable: true, featured: true })
    .sort({ ratingAverage: -1 })
    .limit(6)
    .lean();
  if (!items.length) {
    const fallback = await Listing.find({ status: 'approved', isAvailable: true })
      .sort({ ratingAverage: -1, createdAt: -1 })
      .limit(6)
      .lean();
    return success(res, { data: fallback.map(listingService.listingToClient) });
  }
  return success(res, { data: items.map(listingService.listingToClient) });
});

export const getOne = asyncHandler(async (req, res) => {
  const listing = await listingService.getPublicListing(req.params.id);
  const reviews = await Review.find({ listing: listing._id, isHidden: false })
    .populate('student', 'name')
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();
  let favorited = false;
  if (req.user?.role === 'student') {
    favorited = Boolean(await Favorite.exists({ student: req.user._id, listing: listing._id }));
  }
  return success(res, {
    data: {
      ...listingService.listingToClient(listing),
      reviews,
      favorited,
    },
  });
});

export const related = asyncHandler(async (req, res) => {
  const listing = await listingService.getPublicListing(req.params.id);
  const items = await listingService.getRelated(listing);
  return success(res, { data: items.map(listingService.listingToClient) });
});

export const create = asyncHandler(async (req, res) => {
  const listing = await listingService.createListing(req.user, req.body);
  return created(res, { message: 'Listing submitted for review', data: listingService.listingToClient(listing) });
});

export const mine = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { owner: req.user._id };
  const [items, total] = await Promise.all([
    Listing.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Listing.countDocuments(filter),
  ]);
  return success(res, {
    data: items.map(listingService.listingToClient),
    meta: paginationMeta({ page, limit, total }),
  });
});

export const getOneForProvider = asyncHandler(async (req, res) => {
  const listing = await listingService.assertListingOwner(req.params.id, req.user);
  return success(res, { data: listingService.listingToClient(listing) });
});

export const update = asyncHandler(async (req, res) => {
  const listing = await listingService.assertListingOwner(req.params.id, req.user);
  const updated = await listingService.updateListing(listing, req.body);
  return success(res, { message: 'Listing updated', data: listingService.listingToClient(updated) });
});

export const remove = asyncHandler(async (req, res) => {
  const listing = await listingService.assertListingOwner(req.params.id, req.user);
  await listingService.deleteListing(listing);
  return success(res, { message: 'Listing deleted', data: null });
});

export const addPhotos = asyncHandler(async (req, res) => {
  const listing = await listingService.assertListingOwner(req.params.id, req.user);
  const env = getEnv();
  const files = req.files || [];
  const urls = files.map((f) => `${env.PUBLIC_UPLOAD_URL}/listings/${f.filename}`);
  listing.photos = [...listing.photos, ...urls].slice(0, 12);
  await listing.save();
  return success(res, { message: 'Photos uploaded', data: listingService.listingToClient(listing) });
});
