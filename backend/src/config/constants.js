export const ROLES = {
  STUDENT: 'student',
  PROVIDER: 'provider',
  ADMIN: 'admin',
};

export const LISTING_TYPES = ['pg', 'hostel', 'room'];

export const GENDER_PREFERENCE = ['any', 'male', 'female'];

export const LISTING_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  DEACTIVATED: 'deactivated',
};

export const PROVIDER_VERIFICATION = {
  UNVERIFIED: 'unverified',
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
};

export const BOOKING_TYPES = ['visit', 'stay'];

export const BOOKING_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
};

export const BOOKING_TRANSITIONS = {
  pending: ['accepted', 'rejected', 'cancelled'],
  accepted: ['completed', 'cancelled'],
  rejected: [],
  cancelled: [],
  completed: [],
};

export const REPORT_STATUS = {
  OPEN: 'open',
  RESOLVED: 'resolved',
  DISMISSED: 'dismissed',
};

export const AMENITIES = [
  'wifi',
  'meals',
  'ac',
  'laundry',
  'parking',
  'power_backup',
  'gym',
  'security',
  'attached_bath',
  'housekeeping',
  'study_room',
  'cctv',
];

/** Amounts are stored in paise (INR minor units). 1 INR = 100 paise. */
export const CURRENCY = 'INR';
export const MINOR_UNITS = 100;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 12,
  MAX_LIMIT: 50,
};
