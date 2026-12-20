import { z } from 'zod';

const roleEnum = z.enum(['admin', 'receptionist', 'doctor', 'accountant', 'patient']);

export const createUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(10, 'Temporary password must be at least 10 characters (BR-USR-03)'),
  roles: z.array(roleEnum).min(1, 'Select at least one role'),
});
export type CreateUserFormValues = z.infer<typeof createUserSchema>;

export const editUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z
    .string()
    .refine((val) => val === '' || val.length >= 10, {
      message: 'New password must be at least 10 characters if provided',
    })
    .optional(),
  roles: z.array(roleEnum).min(1, 'Select at least one role'),
});
export type EditUserFormValues = z.infer<typeof editUserSchema>;