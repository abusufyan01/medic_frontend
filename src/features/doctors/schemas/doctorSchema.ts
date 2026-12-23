import { z } from 'zod';

export const doctorCreateSchema = z.object({
  name: z.string().trim().min(2, 'Doctor name must be at least 2 characters').max(150),
  email: z.string().trim().email('Enter a valid login email address'),
  phone: z.string().trim().min(7, 'Phone number is required').max(25),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100),
  department_id: z.string().optional(),
  specialization_id: z.string().optional(),
  specialization: z
    .string()
    .trim()
    .min(2, 'Specialization is required')
    .max(120),
  license_number: z.string().trim().min(2, 'Medical license number is required').max(80),
  qualification: z.string().trim().max(150).optional(),
  experience_years: z.number().int().min(0, 'Cannot be negative').max(70),
  consultation_fee: z.number().min(0, 'Consultation fee cannot be negative'),
  slot_duration_minutes: z
    .number()
    .int()
    .min(5, 'Minimum 5 minutes')
    .max(120, 'Maximum 120 minutes'),
  bio: z.string().trim().max(2000).optional(),
  is_active: z.boolean(),
});

export const doctorEditSchema = doctorCreateSchema.extend({
  password: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(100)
    .or(z.literal(''))
    .optional(),
});

export type DoctorFormValues = z.infer<typeof doctorEditSchema>;

export const departmentSchema = z.object({
  name: z.string().trim().min(2, 'Department name is required').max(120),
  code: z.string().trim().max(20).optional(),
  description: z.string().trim().max(500).optional(),
  is_active: z.boolean(),
});

export type DepartmentFormValues = z.infer<typeof departmentSchema>;

export const specializationSchema = z.object({
  name: z.string().trim().min(2, 'Specialization name is required').max(120),
  department_id: z.string().optional(),
  description: z.string().trim().max(500).optional(),
  is_active: z.boolean(),
});

export type SpecializationFormValues = z.infer<typeof specializationSchema>;