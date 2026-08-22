import { Request, Response, NextFunction } from 'express';
import * as categoryService from '../services/category.service';
import { createCategorySchema, updateCategorySchema } from '../types/category.schema';
import { z } from 'zod';

export const createCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = createCategorySchema.parse(req.body);
    const userId = req.user!.id;
    const category = await categoryService.createCategory(userId, validatedData);
    res.status(201).json({ success: true, data: { category } });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation Error',
        details: error.issues.map(e => ({ path: e.path, message: e.message }))
      });
    }
    if (error.name === 'ConflictError') {
      return res.status(409).json({ error: 'Conflict', message: error.message });
    }
    next(error);
  }
};

export const getCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const categories = await categoryService.getCategories(userId);
    res.status(200).json({ success: true, data: { categories } });
  } catch (error) {
    next(error);
  }
};

export const getCategoryById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const categoryId = req.params.id as string;
    const category = await categoryService.getCategoryById(userId, categoryId);
    res.status(200).json({ success: true, data: { category } });
  } catch (error: any) {
    if (error.name === 'NotFoundError') {
      return res.status(404).json({ error: 'Not Found', message: error.message });
    }
    next(error);
  }
};

export const updateCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = updateCategorySchema.parse(req.body);
    const userId = req.user!.id;
    const categoryId = req.params.id as string;
    const category = await categoryService.updateCategory(userId, categoryId, validatedData);
    res.status(200).json({ success: true, data: { category } });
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

export const deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const categoryId = req.params.id as string;
    await categoryService.deleteCategory(userId, categoryId);
    res.status(200).json({ success: true, message: 'Category deleted successfully' });
  } catch (error: any) {
    if (error.name === 'NotFoundError') {
      return res.status(404).json({ error: 'Not Found', message: error.message });
    }
    if (error.name === 'ConflictError') {
      return res.status(409).json({ error: 'Conflict', message: error.message });
    }
    next(error);
  }
};
