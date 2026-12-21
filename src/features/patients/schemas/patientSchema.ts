import { z } from 'zod';

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;
export const GENDERS = ['male', 'female', 'other'] as const;

export function isMinorDob(dateOfBirth: string): boolean {
  if (!dateOfBirth) return false;
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return false;

  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age < 18;
}

export const patientSchema = z
  .object({
    name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(150),
    date_of_birth: z
      .string()
      .min(1, 'Date of birth is required')
      .refine((val) => {
        const parsed = new Date(val);
        return !Number.isNaN(parsed.getTime()) && parsed <= new Date();
      }, 'Date of birth cannot be in the future'),
    gender: z.enum(GENDERS, { message: 'Please select a gender' }),
    blood_group: z.enum(BLOOD_GROUPS).or(z.literal('')).optional(),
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
    national_id: z.string().trim().max(40, 'National ID cannot exceed 40 characters').optional(),
    address: z.string().trim().max(255).optional(),
    city: z.string().trim().max(80).optional(),
    guardian_name: z.string().trim().max(120).optional(),
    guardian_phone: z.string().trim().max(25).optional(),
    emergency_contact_name: z.string().trim().max(100).optional(),
    emergency_contact_phone: z.string().trim().max(25).optional(),
    emergency_contact_relation: z.string().trim().max(60).optional(),
    allergies: z.string().trim().max(1000).optional(),
    chronic_conditions: z.string().trim().max(1000).optional(),
    notes: z.string().trim().max(2000).optional(),
  })
  .superRefine((data, ctx) => {
    if (isMinorDob(data.date_of_birth)) {
      if (!data.guardian_name || data.guardian_name.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['guardian_name'],
          message: 'Guardian name is required for patients under 18.',
        });
      }
      if (!data.guardian_phone || data.guardian_phone.trim().length < 7) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['guardian_phone'],
          message: 'Guardian phone is required for patients under 18.',
        });
      }
    }
  });

export type PatientFormValues = z.infer<typeof patientSchema>;