import { z } from 'zod';

export const portalProfileSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(7, 'Enter a valid phone number (at least 7 digits)')
    .max(25, 'Phone number is too long'),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address')
    .or(z.literal(''))
    .optional(),
  address: z.string().trim().max(255, 'Address cannot exceed 255 characters').optional(),
  city: z.string().trim().max(80, 'City cannot exceed 80 characters').optional(),
  emergency_contact_name: z.string().trim().max(100).optional(),
  emergency_contact_phone: z.string().trim().max(25).optional(),
  emergency_contact_relation: z.string().trim().max(60).optional(),
});

export type PortalProfileFormValues = z.infer<typeof portalProfileSchema>;