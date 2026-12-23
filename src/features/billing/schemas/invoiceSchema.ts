import { z } from 'zod';

export const invoiceLineItemSchema = z.object({
  price_item_id: z.string().optional(),
  description: z.string().trim().min(1, 'Item description is required').max(255),
  quantity: z.number().min(1, 'Min qty 1').max(10000),
  unit_price: z.number().min(0, 'Price cannot be negative'),
  tax_rate: z.number().min(0).max(100),
});

export const invoiceFormSchema = z.object({
  patient_id: z.string().min(1, 'Please select a patient'),
  due_date: z.string().optional(),
  discount_amount: z.number().min(0, 'Discount cannot be negative'),
  notes: z.string().trim().max(1000).optional(),
  items: z.array(invoiceLineItemSchema).min(1, 'At least one invoice line item is required'),
});

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;