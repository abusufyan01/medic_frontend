import { z } from 'zod';

export const PRICE_CATEGORIES = [
  { value: 'consultation', label: 'Consultation' },
  { value: 'laboratory', label: 'Laboratory' },
  { value: 'radiology', label: 'Radiology & Imaging' },
  { value: 'procedure', label: 'Clinical Procedure' },
  { value: 'pharmacy', label: 'Pharmacy / Medication' },
  { value: 'room', label: 'Room & Bed Charges' },
  { value: 'other', label: 'Other Service' },
] as const;

export const priceListSchema = z.object({
  code: z
    .string()
    .trim()
    .max(40, 'Service code cannot exceed 40 characters')
    .optional(),
  name: z
    .string()
    .trim()
    .min(2, 'Service name must be at least 2 characters')
    .max(150, 'Service name is too long'),
  category: z.string().trim().min(1, 'Category is required'),
  unit_price: z.number().min(0, 'Unit price cannot be negative'),
  tax_applicable: z.boolean(),
  description: z.string().trim().max(500, 'Description cannot exceed 500 characters').optional(),
  is_active: z.boolean(),
});

export type PriceListFormValues = z.infer<typeof priceListSchema>;