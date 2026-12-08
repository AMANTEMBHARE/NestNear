import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, maxlength: 1500, trim: true },
    isHidden: { type: Boolean, default: false },
  },
  { timestamps: true }
);

reviewSchema.index({ listing: 1, isHidden: 1 });
reviewSchema.index({ booking: 1 }, { unique: true });
reviewSchema.index({ student: 1, listing: 1 }, { unique: true });

export const Review = mongoose.model('Review', reviewSchema);
