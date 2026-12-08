import { BOOKING_STATUS, BOOKING_TRANSITIONS, LISTING_STATUS } from '../config/constants.js';
import { Booking } from '../models/Booking.js';
import { Listing } from '../models/Listing.js';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../utils/AppError.js';
import { notifyUser } from './notificationService.js';

export async function createBooking(student, payload) {
  const listing = await Listing.findById(payload.listingId);
  if (!listing || listing.status !== LISTING_STATUS.APPROVED) {
    throw new NotFoundError('Listing is not available');
  }
  if (!listing.isAvailable || listing.occupancy.availableBeds < 1) {
    throw new BadRequestError('This listing has no availability');
  }
  if (listing.owner.toString() === student._id.toString()) {
    throw new BadRequestError('You cannot request your own listing');
  }

  const duplicate = await Booking.findOne({
    student: student._id,
    listing: listing._id,
    status: { $in: [BOOKING_STATUS.PENDING, BOOKING_STATUS.ACCEPTED] },
  });
  if (duplicate) {
    throw new ConflictError('You already have an active request for this listing');
  }

  const booking = await Booking.create({
    student: student._id,
    provider: listing.owner,
    listing: listing._id,
    type: payload.type,
    moveInDate: payload.moveInDate,
    visitDate: payload.visitDate,
    message: payload.message || '',
    status: BOOKING_STATUS.PENDING,
  });

  await notifyUser({
    userId: listing.owner,
    title: payload.type === 'visit' ? 'New visit request' : 'New stay request',
    body: `${student.name} requested a ${payload.type} for ${listing.title}`,
    type: 'booking_created',
    meta: { bookingId: booking._id, listingId: listing._id },
  });

  return booking;
}

export function assertBookingAccess(booking, user) {
  const id = user._id.toString();
  const isStudent = booking.student.toString() === id;
  const isProvider = booking.provider.toString() === id;
  const isAdmin = user.role === 'admin';
  if (!isStudent && !isProvider && !isAdmin) {
    throw new ForbiddenError('You cannot access this booking');
  }
  return { isStudent, isProvider, isAdmin };
}

export async function transitionBooking(bookingId, user, { status, providerNote }) {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new NotFoundError('Booking not found');
  const access = assertBookingAccess(booking, user);

  const allowed = BOOKING_TRANSITIONS[booking.status] || [];
  if (!allowed.includes(status)) {
    throw new BadRequestError(`Cannot change status from ${booking.status} to ${status}`);
  }

  if (status === BOOKING_STATUS.CANCELLED && !access.isStudent && !access.isAdmin) {
    throw new ForbiddenError('Only the student can cancel this request');
  }
  if ([BOOKING_STATUS.ACCEPTED, BOOKING_STATUS.REJECTED, BOOKING_STATUS.COMPLETED].includes(status)) {
    if (!access.isProvider && !access.isAdmin) {
      throw new ForbiddenError('Only the listing provider can accept, reject, or complete requests');
    }
  }

  const updated = await Booking.findOneAndUpdate(
    { _id: bookingId, status: booking.status },
    {
      $set: {
        status,
        ...(providerNote != null ? { providerNote } : {}),
      },
    },
    { new: true }
  );
  if (!updated) throw new ConflictError('Booking was updated by another request. Refresh and try again.');

  if (status === BOOKING_STATUS.ACCEPTED && updated.type === 'stay') {
    const listing = await Listing.findById(updated.listing);
    if (listing && listing.occupancy.availableBeds > 0) {
      listing.occupancy.availableBeds -= 1;
      if (listing.occupancy.availableBeds === 0) listing.isAvailable = false;
      await listing.save();
    }
  }

  await notifyUser({
    userId: updated.student,
    title: 'Booking status updated',
    body: `Your ${updated.type} request is now ${status}.`,
    type: 'booking_updated',
    meta: { bookingId: updated._id, status },
  });

  return updated;
}
