import { z } from 'zod';

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a valid date.')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
  }, 'Use a valid date.');

export const studentSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  phone: z.string().trim().min(7).max(25).regex(/^[+()\d.\-\s]+$/, 'Enter a valid phone number.'),
  gender: z.enum(['Female', 'Male', 'Other', 'Prefer not to say']),
  dateOfBirth: dateString
    .refine((value) => value <= new Date().toISOString().slice(0, 10), 'Date of birth cannot be in the future.')
    .transform((value) => new Date(`${value}T00:00:00.000Z`)),
  course: z.string().trim().min(2).max(100),
  department: z.string().trim().min(2).max(100),
  semester: z.string().trim().min(1).max(50),
  address: z.string().trim().min(3).max(500),
  enrollmentDate: dateString.transform((value) => new Date(`${value}T00:00:00.000Z`)),
  status: z.enum(['Active', 'Inactive'])
});
