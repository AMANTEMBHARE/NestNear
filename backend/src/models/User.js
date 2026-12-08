import mongoose from 'mongoose';
import { PROVIDER_VERIFICATION, ROLES } from '../config/constants.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.STUDENT,
      required: true,
    },
    phone: { type: String, trim: true, maxlength: 20 },
    city: { type: String, trim: true, maxlength: 80 },
    gender: { type: String, enum: ['male', 'female', 'other', 'prefer_not_say'], default: 'prefer_not_say' },
    avatarUrl: { type: String, default: '' },
    bio: { type: String, maxlength: 500, default: '' },
    isActive: { type: Boolean, default: true },
    providerVerificationStatus: {
      type: String,
      enum: Object.values(PROVIDER_VERIFICATION),
      default: PROVIDER_VERIFICATION.UNVERIFIED,
    },
    verificationNote: { type: String, maxlength: 300, default: '' },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ providerVerificationStatus: 1 });

userSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

export const User = mongoose.model('User', userSchema);
