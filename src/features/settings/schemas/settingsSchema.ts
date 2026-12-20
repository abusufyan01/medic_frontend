import { z } from 'zod';

export const settingsSchema = z.object({
  hospital_name: z.string().min(2, 'Hospital name is required'),
  currency: z.string().length(3, 'Use 3-letter ISO currency code (e.g. PKR, USD)').toUpperCase(),
  timezone: z.string().min(1, 'Time zone is required'),
  tax_rate: z.number().min(0, 'Tax rate cannot be negative').max(100, 'Max 100%'),
  slot_hold_minutes: z.number().int().min(1, 'Minimum 1 minute').max(60, 'Max 60 minutes'),
  cancellation_cutoff_hours: z.number().int().min(0, 'Cannot be negative').max(168),
  discount_approval_limit_percent: z.number().min(0).max(100),
  refund_approval_limit_amount: z.number().min(0),
  require_clearance_before_discharge: z.boolean(),
});

export type SettingsFormValues = z.infer<typeof settingsSchema>;