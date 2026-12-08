import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
  },
  { timestamps: true }
);

favoriteSchema.index({ student: 1, listing: 1 }, { unique: true });
favoriteSchema.index({ listing: 1 });

export const Favorite = mongoose.model('Favorite', favoriteSchema);
