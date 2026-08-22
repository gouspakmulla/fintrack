import { z } from 'zod';

export const createBudgetSchema = z.object({
  amount: z.string().refine(val => {
    const num = Number(val);
    return !isNaN(num) && isFinite(num) && num >= 0;
  }, { message: 'Amount must be a valid positive monetary value or zero' }),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2000).max(2100),
  categoryId: z.string().uuid('Invalid category ID').optional(),
});

export const updateBudgetSchema = z.object({
  amount: z.string().refine(val => {
    const num = Number(val);
    return !isNaN(num) && isFinite(num) && num >= 0;
  }, { message: 'Amount must be a valid positive monetary value or zero' }).optional(),
  month: z.number().int().min(1).max(12).optional(),
  year: z.number().int().min(2000).max(2100).optional(),
  categoryId: z.string().uuid('Invalid category ID').optional(),
}).refine(data => Object.keys(data).length > 0, {
  message: 'At least one field must be provided to update',
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>;
