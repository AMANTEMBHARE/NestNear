import mongoose from 'mongoose';
import {
  AMENITIES,
  GENDER_PREFERENCE,
  LISTING_STATUS,
  LISTING_TYPES,
} from '../config/constants.js';

const listingSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, maxlength: 4000 },
    propertyType: { type: String, enum: LISTING_TYPES, required: true },
    city: { type: String, required: true, trim: true, maxlength: 80, index: true },
    locality: { type: String, required: true, trim: true, maxlength: 120 },
    address: { type: String, required: true, trim: true, maxlength: 240 },
    rentPaise: { type: Number, required: true, min: 0 },
    depositPaise: { type: Number, required: true, min: 0 },
    amenities: [{ type: String, enum: AMENITIES }],
    genderPreference: { type: String, enum: GENDER_PREFERENCE, default: 'any' },
    occupancy: {
      totalBeds: { type: Number, required: true, min: 1 },
      availableBeds: { type: Number, required: true, min: 0 },
    },
    availableFrom: { type: Date, required: true },
    photos: [{ type: String }],
    status: {
      type: String,
      enum: Object.values(LISTING_STATUS),
      default: LISTING_STATUS.PENDING,
      index: true,
    },
    ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    isAvailable: { type: Boolean, default: true },
    closedForCapacity: { type: Boolean, select: false },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true, optimisticConcurrency: true }
);

listingSchema.index({ title: 'text', city: 'text', locality: 'text' });
listingSchema.index({ city: 1, locality: 1, rentPaise: 1 });
listingSchema.index({ propertyType: 1, status: 1, isAvailable: 1 });
listingSchema.index({ ratingAverage: -1, createdAt: -1 });
listingSchema.index({ 'occupancy.availableBeds': 1 });

listingSchema.virtual('rentInr').get(function rentInr() {
  return this.rentPaise / 100;
});

listingSchema.set('toJSON', { virtuals: true });
listingSchema.set('toObject', { virtuals: true });

export const Listing = mongoose.model('Listing', listingSchema);
