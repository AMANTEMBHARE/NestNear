import { z } from 'zod';
import { objectId } from './common.js';

export const createReviewSchema = z.object({
  body: z.object({
    listingId: objectId,
    bookingId: objectId,
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().min(10).max(1500),
  }),
});

export const updateReviewSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    rating: z.number().int().min(1).max(5).optional(),
    comment: z.string().trim().min(10).max(1500).optional(),
  }),
});
