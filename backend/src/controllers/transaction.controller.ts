import { Request, Response, NextFunction } from 'express';
import * as transactionService from '../services/transaction.service';
import { createTransactionSchema, updateTransactionSchema, getTransactionsQuerySchema } from '../types/transaction.schema';
import { z } from 'zod';

export const createTransaction = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = createTransactionSchema.parse(req.body);
    const userId = req.user!.id;
    const transaction = await transactionService.createTransaction(userId, validatedData);
    res.status(201).json({ success: true, data: { transaction } });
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
    next(error);
  }
};

export const getTransactions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = getTransactionsQuerySchema.parse(req.query);
    const userId = req.user!.id;
    const result = await transactionService.getTransactions(userId, query);
    res.status(200).json({ success: true, data: result });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation Error',
        details: error.issues.map(e => ({ path: e.path, message: e.message }))
      });
    }
    next(error);
  }
};

export const getTransactionById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const transactionId = req.params.id as string;
    const transaction = await transactionService.getTransactionById(userId, transactionId);
    res.status(200).json({ success: true, data: { transaction } });
  } catch (error: any) {
    if (error.name === 'NotFoundError') {
      return res.status(404).json({ error: 'Not Found', message: error.message });
    }
    next(error);
  }
};

export const updateTransaction = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = updateTransactionSchema.parse(req.body);
    const userId = req.user!.id;
    const transactionId = req.params.id as string;
    const transaction = await transactionService.updateTransaction(userId, transactionId, validatedData);
    res.status(200).json({ success: true, data: { transaction } });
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
    next(error);
  }
};

export const deleteTransaction = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const transactionId = req.params.id as string;
    await transactionService.deleteTransaction(userId, transactionId);
    res.status(200).json({ success: true, message: 'Transaction deleted successfully' });
  } catch (error: any) {
    if (error.name === 'NotFoundError') {
      return res.status(404).json({ error: 'Not Found', message: error.message });
    }
    next(error);
  }
};
