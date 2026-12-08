import { BOOKING_STATUS } from '../config/constants.js';
import { Booking } from '../models/Booking.js';
import { Listing } from '../models/Listing.js';
import { Review } from '../models/Review.js';
import { ForbiddenError, NotFoundError } from '../utils/AppError.js';

export async function recountListingRating(listingId) {
  const stats = await Review.aggregate([
    { $match: { listing: listingId, isHidden: false } },
    { $group: { _id: '$listing', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const avg = stats[0]?.avg ? Math.round(stats[0].avg * 10) / 10 : 0;
  const count = stats[0]?.count || 0;
  await Listing.findByIdAndUpdate(listingId, { ratingAverage: avg, ratingCount: count });
}

/**
 * Review policy: a student may review a listing only if they have an accepted
 * or completed stay booking for that listing, and only one review per booking.
 */
export async function assertCanReview(studentId, listingId, bookingId) {
  const booking = await Booking.findOne({
    _id: bookingId,
    student: studentId,
    listing: listingId,
    type: 'stay',
    status: { $in: [BOOKING_STATUS.ACCEPTED, BOOKING_STATUS.COMPLETED] },
  });
  if (!booking) {
    throw new ForbiddenError(
      'Reviews are allowed only after an accepted or completed stay booking for this listing'
    );
  }
  return booking;
}

export async function createReview(student, payload) {
  await assertCanReview(student._id, payload.listingId, payload.bookingId);
  const review = await Review.create({
    student: student._id,
    listing: payload.listingId,
    booking: payload.bookingId,
    rating: payload.rating,
    comment: payload.comment,
  });
  await recountListingRating(review.listing);
  return review;
}

export async function updateReview(user, reviewId, payload) {
  const review = await Review.findById(reviewId);
  if (!review) throw new NotFoundError('Review not found');
  if (review.student.toString() !== user._id.toString()) {
    throw new ForbiddenError('You can only edit your own reviews');
  }
  if (review.isHidden) throw new ForbiddenError('This review was removed by moderation');
  if (payload.rating != null) review.rating = payload.rating;
  if (payload.comment != null) review.comment = payload.comment;
  await review.save();
  await recountListingRating(review.listing);
  return review;
}

export async function deleteReview(user, reviewId) {
  const review = await Review.findById(reviewId);
  if (!review) throw new NotFoundError('Review not found');
  const isOwner = review.student.toString() === user._id.toString();
  if (!isOwner && user.role !== 'admin') {
    throw new ForbiddenError('You can only delete your own reviews');
  }
  const listingId = review.listing;
  await review.deleteOne();
  await recountListingRating(listingId);
}
