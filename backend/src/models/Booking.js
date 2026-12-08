import mongoose from 'mongoose';
import { BOOKING_STATUS, BOOKING_TYPES } from '../config/constants.js';

const bookingSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true, index: true },
    type: { type: String, enum: BOOKING_TYPES, required: true },
    status: {
      type: String,
      enum: Object.values(BOOKING_STATUS),
      default: BOOKING_STATUS.PENDING,
      index: true,
    },
    moveInDate: { type: Date },
    visitDate: { type: Date },
    message: { type: String, maxlength: 1000, default: '' },
    providerNote: { type: String, maxlength: 1000, default: '' },
  },
  { timestamps: true }
);

bookingSchema.index({ student: 1, listing: 1, status: 1 });
bookingSchema.index({ provider: 1, status: 1, createdAt: -1 });

export const Booking = mongoose.model('Booking', bookingSchema);
