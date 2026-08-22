import { Request, Response, NextFunction } from 'express';
import * as budgetService from '../services/budget.service';
import { createBudgetSchema, updateBudgetSchema } from '../types/budget.schema';
import { z } from 'zod';

export const createBudget = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = createBudgetSchema.parse(req.body);
    const userId = req.user!.id;
    const budget = await budgetService.createBudget(userId, validatedData);
    res.status(201).json({ success: true, data: { budget } });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation Error',
        details: error.issues.map(e => ({ path: e.path, message: e.message }))
      });
    }
    if (error.name === 'NotFoundError') {
      return res.status(404).json({ error: 'Not Found', message: error.message });
    }
    if (error.name === 'ConflictError') {
      return res.status(409).json({ error: 'Conflict', message: error.message });
    }
    next(error);
  }
};

export const getBudgets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const budgets = await budgetService.getBudgets(userId);
    res.status(200).json({ success: true, data: { budgets } });
  } catch (error: any) {
    next(error);
  }
};

export const getBudgetById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const budgetId = req.params.id as string;
    const budget = await budgetService.getBudgetById(userId, budgetId);
    res.status(200).json({ success: true, data: { budget } });
  } catch (error: any) {
    if (error.name === 'NotFoundError') {
      return res.status(404).json({ error: 'Not Found', message: error.message });
    }
    next(error);
  }
};

export const updateBudget = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = updateBudgetSchema.parse(req.body);
    const userId = req.user!.id;
    const budgetId = req.params.id as string;
    const budget = await budgetService.updateBudget(userId, budgetId, validatedData);
    res.status(200).json({ success: true, data: { budget } });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation Error',
        details: error.issues.map(e => ({ path: e.path, message: e.message }))
      });
    }
    if (error.name === 'NotFoundError') {
      return res.status(404).json({ error: 'Not Found', message: error.message });
    }
    if (error.name === 'ConflictError') {
      return res.status(409).json({ error: 'Conflict', message: error.message });
    }
    next(error);
  }
};

export const deleteBudget = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const budgetId = req.params.id as string;
    await budgetService.deleteBudget(userId, budgetId);
    res.status(200).json({ success: true, message: 'Budget deleted successfully' });
  } catch (error: any) {
    if (error.name === 'NotFoundError') {
      return res.status(404).json({ error: 'Not Found', message: error.message });
    }
    next(error);
  }
};
