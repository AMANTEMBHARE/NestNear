import { z } from 'zod';
import { AMENITIES, GENDER_PREFERENCE, LISTING_TYPES } from '../config/constants.js';
import { objectId, paginationQuery } from './common.js';

export const listingBody = z.object({
  title: z.string().trim().min(5).max(120),
  description: z.string().trim().min(20).max(4000),
  propertyType: z.enum(LISTING_TYPES),
  city: z.string().trim().min(2).max(80),
  locality: z.string().trim().min(2).max(120),
  address: z.string().trim().min(5).max(240),
  rentInr: z.number().positive().max(1_000_000),
  depositInr: z.number().min(0).max(5_000_000),
  amenities: z.array(z.enum(AMENITIES)).default([]),
  genderPreference: z.enum(GENDER_PREFERENCE).default('any'),
  occupancy: z.object({
    totalBeds: z.number().int().min(1).max(500),
    availableBeds: z.number().int().min(0).max(500),
  }),
  availableFrom: z.coerce.date(),
  isAvailable: z.boolean().optional(),
});

export const createListingSchema = z.object({ body: listingBody });
export const updateListingSchema = z.object({
  params: z.object({ id: objectId }),
  body: listingBody.partial(),
});

export const listingIdParam = z.object({ params: z.object({ id: objectId }) });

export const searchListingsSchema = z.object({
  query: paginationQuery.extend({
    q: z.string().trim().max(120).optional(),
    city: z.string().trim().max(80).optional(),
    locality: z.string().trim().max(120).optional(),
    propertyType: z.enum(LISTING_TYPES).optional(),
    minRent: z.coerce.number().min(0).optional(),
    maxRent: z.coerce.number().min(0).optional(),
    amenities: z.string().optional(),
    genderPreference: z.enum(GENDER_PREFERENCE).optional(),
    available: z.enum(['true', 'false']).optional(),
    sort: z.enum(['price_asc', 'price_desc', 'newest', 'rating']).optional(),
    featured: z.enum(['true', 'false']).optional(),
  }),
});
