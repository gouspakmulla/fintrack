import { Request, Response, NextFunction } from 'express';
import * as dashboardService from '../services/dashboard.service';

export const getDashboardSummary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const summary = await dashboardService.getDashboardSummary(userId);
    res.status(200).json({ success: true, data: summary });
  } catch (error: any) {
    next(error);
  }
};
