import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(50, 'Name must be at most 50 characters'),
  type: z.string().refine(val => val === 'INCOME' || val === 'EXPENSE', { message: 'Type must be INCOME or EXPENSE' }),
});

export const updateCategorySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(50, 'Name must be at most 50 characters').optional(),
  type: z.string().refine(val => val === 'INCOME' || val === 'EXPENSE', { message: 'Type must be INCOME or EXPENSE' }).optional(),
}).refine(data => data.name !== undefined || data.type !== undefined, {
  message: 'At least one field must be provided to update',
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
