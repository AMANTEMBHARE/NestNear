import { Booking } from '../models/Booking.js';
import * as bookingService from '../services/bookingService.js';
import { created, success } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paginationMeta, parsePagination } from '../utils/pagination.js';
import { NotFoundError } from '../utils/AppError.js';

function populateBooking(q) {
  return q
    .populate('listing', 'title city locality rentPaise photos propertyType')
    .populate('student', 'name email')
    .populate('provider', 'name');
}

export const create = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking(req.user, req.body);
  const full = await populateBooking(Booking.findById(booking._id));
  return created(res, { message: 'Request submitted', data: full });
});

export const mine = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { student: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  const [items, total] = await Promise.all([
    populateBooking(Booking.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)),
    Booking.countDocuments(filter),
  ]);
  return success(res, { data: items, meta: paginationMeta({ page, limit, total }) });
});

export const providerList = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { provider: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  const [items, total] = await Promise.all([
    populateBooking(Booking.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)),
    Booking.countDocuments(filter),
  ]);
  return success(res, { data: items, meta: paginationMeta({ page, limit, total }) });
});

export const getOne = asyncHandler(async (req, res) => {
  const booking = await populateBooking(Booking.findById(req.params.id));
  if (!booking) throw new NotFoundError('Booking not found');
  bookingService.assertBookingAccess(booking, req.user);
  return success(res, { data: booking });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const updated = await bookingService.transitionBooking(req.params.id, req.user, req.body);
  const full = await populateBooking(Booking.findById(updated._id));
  return success(res, { message: 'Booking updated', data: full });
});
