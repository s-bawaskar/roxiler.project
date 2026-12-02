import { z } from 'zod';

export const nameSchema = z
  .string()
  .trim()
  .min(20, 'Name must be at least 20 characters')
  .max(60, 'Name must be at most 60 characters');
export const emailSchema = z.string().trim().toLowerCase().email('Invalid email address');
export const addressSchema = z.string().trim().max(400, 'Address must be at most 400 characters');
export const passwordSchema = z
  .string()
  .min(8, 'Password must be 8-16 characters')
  .max(16, 'Password must be 8-16 characters')
  .regex(/[A-Z]/, 'Password needs at least one uppercase letter')
  .regex(/[^A-Za-z0-9]/, 'Password needs at least one special character');

export const signupSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordSchema,
});

export const adminCreateUserSchema = signupSchema.extend({
  role: z.enum(['ADMIN', 'USER', 'OWNER']),
});

export const adminCreateStoreSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  ownerId: z.number().int().positive().nullable().optional(),
});

export const ratingSchema = z.object({
  value: z.number().int().min(1, 'Rating must be 1-5').max(5, 'Rating must be 1-5'),
});
