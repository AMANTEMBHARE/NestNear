import { z } from 'zod';
import { ROLES } from '../config/constants.js';
import { passwordSchema } from './common.js';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().email(),
    password: passwordSchema,
    role: z.enum([ROLES.STUDENT, ROLES.PROVIDER]).default(ROLES.STUDENT),
    phone: z.string().trim().max(20).optional(),
    city: z.string().trim().max(80).optional(),
    gender: z.enum(['male', 'female', 'other', 'prefer_not_say']).optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80).optional(),
    phone: z.string().trim().max(20).optional(),
    city: z.string().trim().max(80).optional(),
    gender: z.enum(['male', 'female', 'other', 'prefer_not_say']).optional(),
    bio: z.string().max(500).optional(),
    avatarUrl: z.string().url().or(z.literal('')).optional(),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1),
    newPassword: passwordSchema,
  }),
});
