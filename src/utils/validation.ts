import { z } from 'zod';

export function normalizeName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function sanitizeDisplayName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters.')
      .max(80, 'Full name must be 80 characters or fewer.')
      .regex(/^[a-zA-Z\s.'-]+$/, 'Name can only contain letters, spaces, dots, hyphens, and apostrophes.'),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters.')
      .max(128, 'Password must be 128 characters or fewer.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Please enter your registered name.')
    .max(80, 'Name is too long.'),
  password: z
    .string()
    .min(1, 'Please enter your password.')
    .max(128, 'Password is too long.'),
});

export const adminLoginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, 'Please enter the admin username.')
    .max(80, 'Username is too long.'),
  password: z
    .string()
    .min(1, 'Please enter the admin password.')
    .max(128, 'Password is too long.'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
