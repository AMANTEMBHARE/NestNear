import mongoose from 'mongoose';
import { LISTING_STATUS } from '../config/constants.js';
import { Listing } from '../models/Listing.js';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/AppError.js';
import { escapeRegex } from '../utils/normalize.js';

function inrToPaise(value) {
  return Math.round(Number(value) * 100);
}

export function listingToClient(listing) {
  const obj = typeof listing.toObject === 'function' ? listing.toObject() : { ...listing };
  delete obj.closedForCapacity;
  obj.rentInr = (obj.rentPaise ?? 0) / 100;
  obj.depositInr = (obj.depositPaise ?? 0) / 100;
  obj.currency = 'INR';
  return obj;
}

export async function searchListings(query, { includeUnapproved = false } = {}) {
  const filter = {};
  if (!includeUnapproved) {
    filter.status = LISTING_STATUS.APPROVED;
    filter.isAvailable = true;
  }
  if (query.city) filter.city = new RegExp(`^${escapeRegex(query.city)}$`, 'i');
  if (query.locality) filter.locality = new RegExp(escapeRegex(query.locality), 'i');
  if (query.propertyType) filter.propertyType = query.propertyType;
  if (query.genderPreference && query.genderPreference !== 'any') {
    filter.genderPreference = { $in: [query.genderPreference, 'any'] };
  }
  if (query.available === 'true') filter.isAvailable = true;
  if (query.available === 'false') filter.isAvailable = false;
  if (query.featured === 'true') filter.featured = true;
  if (query.minRent != null || query.maxRent != null) {
    filter.rentPaise = {};
    if (query.minRent != null) filter.rentPaise.$gte = inrToPaise(query.minRent);
    if (query.maxRent != null) filter.rentPaise.$lte = inrToPaise(query.maxRent);
  }
  if (query.amenities) {
    const list = query.amenities.split(',').map((a) => a.trim()).filter(Boolean);
    if (list.length) filter.amenities = { $all: list };
  }
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ title: rx }, { city: rx }, { locality: rx }];
  }

  const sortMap = {
    price_asc: { rentPaise: 1 },
    price_desc: { rentPaise: -1 },
    newest: { createdAt: -1 },
    rating: { ratingAverage: -1, ratingCount: -1 },
  };
  const sort = sortMap[query.sort] || { createdAt: -1 };

  return { filter, sort };
}

export async function getPublicListing(id) {
  if (!mongoose.isValidObjectId(id)) throw new NotFoundError('Listing not found');
  const listing = await Listing.findOne({
    _id: id,
    status: LISTING_STATUS.APPROVED,
  }).populate('owner', 'name providerVerificationStatus createdAt');
  if (!listing) throw new NotFoundError('Listing not found');
  return listing;
}

export async function getRelated(listing, limit = 4) {
  return Listing.find({
    _id: { $ne: listing._id },
    status: LISTING_STATUS.APPROVED,
    isAvailable: true,
    $or: [{ city: listing.city }, { propertyType: listing.propertyType }],
  })
    .sort({ ratingAverage: -1, createdAt: -1 })
    .limit(limit)
    .select('title city locality rentPaise photos ratingAverage ratingCount propertyType genderPreference occupancy');
}

export function mapListingInput(body) {
  const data = { ...body };
  if (body.rentInr != null) data.rentPaise = inrToPaise(body.rentInr);
  if (body.depositInr != null) data.depositPaise = inrToPaise(body.depositInr);
  delete data.rentInr;
  delete data.depositInr;
  if (data.occupancy && data.occupancy.availableBeds > data.occupancy.totalBeds) {
    throw new BadRequestError('availableBeds cannot exceed totalBeds');
  }
  return data;
}

export async function createListing(owner, body) {
  const data = mapListingInput(body);
  return Listing.create({
    ...data,
    owner: owner._id,
    status: LISTING_STATUS.PENDING,
  });
}

export async function assertListingOwner(listingId, user) {
  const listing = await Listing.findById(listingId);
  if (!listing) throw new NotFoundError('Listing not found');
  if (listing.owner.toString() !== user._id.toString() && user.role !== 'admin') {
    throw new ForbiddenError('You can only manage your own listings');
  }
  return listing;
}

export async function updateListing(listing, body) {
  const data = mapListingInput(body);
  Object.assign(listing, data);
  if (data.isAvailable !== undefined) listing.closedForCapacity = false;
  if (listing.status === LISTING_STATUS.REJECTED) listing.status = LISTING_STATUS.PENDING;
  await listing.save();
  return listing;
}

export async function deleteListing(listing) {
  const { Booking } = await import('../models/Booking.js');
  const active = await Booking.countDocuments({
    listing: listing._id,
    status: { $in: ['pending', 'accepted'] },
  });
  if (active > 0) {
    throw new BadRequestError('Cannot delete a listing with pending or accepted bookings. Deactivate it instead.');
  }
  await listing.deleteOne();
}
