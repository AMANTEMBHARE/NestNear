import { z } from 'zod';
import { BOOKING_STATUS, BOOKING_TYPES } from '../config/constants.js';
import { objectId, paginationQuery } from './common.js';

export const createBookingSchema = z.object({
  body: z
    .object({
      listingId: objectId,
      type: z.enum(BOOKING_TYPES),
      moveInDate: z.coerce.date().optional(),
      visitDate: z.coerce.date().optional(),
      message: z.string().max(1000).optional(),
    })
    .refine((data) => (data.type === 'stay' ? Boolean(data.moveInDate) : Boolean(data.visitDate)), {
      message: 'stay requests require moveInDate; visit requests require visitDate',
    }),
});

export const updateBookingStatusSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    status: z.enum(Object.values(BOOKING_STATUS)),
    providerNote: z.string().max(1000).optional(),
  }),
});

export const bookingQuerySchema = z.object({
  query: paginationQuery.extend({
    status: z.enum(Object.values(BOOKING_STATUS)).optional(),
  }),
});
