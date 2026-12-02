import { z } from 'zod';

// Mirrors server/src/validators/schemas.ts
export const nameField = z
  .string()
  .trim()
  .min(20, 'Name must be at least 20 characters')
  .max(60, 'Name must be at most 60 characters');
export const emailField = z.string().trim().pipe(z.email('Enter a valid email address'));
export const addressField = z.string().trim().max(400, 'Address must be at most 400 characters');
export const passwordField = z
  .string()
  .min(8, 'Password must be 8-16 characters')
  .max(16, 'Password must be 8-16 characters')
  .regex(/[A-Z]/, 'Include at least one uppercase letter')
  .regex(/[^A-Za-z0-9]/, 'Include at least one special character');

export const signupSchema = z.object({
  name: nameField,
  email: emailField,
  address: addressField,
  password: passwordField,
});
export type SignupForm = z.infer<typeof signupSchema>;

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required'),
});
export type LoginForm = z.infer<typeof loginSchema>;

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordField,
});
export type ChangePasswordForm = z.infer<typeof changePasswordSchema>;

export const adminUserSchema = signupSchema.extend({
  role: z.enum(['ADMIN', 'USER', 'OWNER']),
});
export type AdminUserForm = z.infer<typeof adminUserSchema>;

export const adminStoreSchema = z.object({
  name: nameField,
  email: emailField,
  address: addressField,
  ownerId: z.string().optional(),
});
export type AdminStoreForm = z.infer<typeof adminStoreSchema>;
