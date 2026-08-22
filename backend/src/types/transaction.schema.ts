import { z } from 'zod';

// Decimal values will be passed as strings to preserve precision
export const createTransactionSchema = z.object({
  amount: z.string().refine(val => {
    const num = Number(val);
    return !isNaN(num) && isFinite(num) && num > 0;
  }, { message: 'Amount must be a positive valid monetary value' }),
  description: z.string().trim().max(255, 'Description too long').optional(),
  date: z.string().refine(val => !isNaN(Date.parse(val)), { message: 'Invalid date format' }),
  categoryId: z.string().uuid('Invalid category ID'),
  type: z.string().refine(val => val === 'INCOME' || val === 'EXPENSE', { message: 'Type must be INCOME or EXPENSE' }),
});

export const updateTransactionSchema = z.object({
  amount: z.string().refine(val => {
    const num = Number(val);
    return !isNaN(num) && isFinite(num) && num > 0;
  }, { message: 'Amount must be a positive valid monetary value' }).optional(),
  description: z.string().trim().max(255, 'Description too long').optional(),
  date: z.string().refine(val => !isNaN(Date.parse(val)), { message: 'Invalid date format' }).optional(),
  categoryId: z.string().uuid('Invalid category ID').optional(),
  type: z.string().refine(val => val === 'INCOME' || val === 'EXPENSE', { message: 'Type must be INCOME or EXPENSE' }).optional(),
}).refine(data => Object.keys(data).length > 0, {
  message: 'At least one field must be provided to update',
});

export const getTransactionsQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).default('1').transform(Number),
  limit: z.string().regex(/^\d+$/).default('20').transform(Number),
  categoryId: z.string().uuid().optional(),
  type: z.string().refine(val => val === 'INCOME' || val === 'EXPENSE').optional(),
  startDate: z.string().refine(val => !isNaN(Date.parse(val))).optional(),
  endDate: z.string().refine(val => !isNaN(Date.parse(val))).optional(),
  sortBy: z.enum(['date', 'createdAt', 'amount']).default('date'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
export type GetTransactionsQueryInput = z.infer<typeof getTransactionsQuerySchema>;
