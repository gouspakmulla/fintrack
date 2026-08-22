import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';
import { registerSchema, loginSchema } from '../types/auth.schema';
import { z } from 'zod';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = registerSchema.parse(req.body);
    
    const { user, token } = await authService.registerUser(validatedData);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 2 * 60 * 60 * 1000, // 2 hours
      path: '/'
    });

    res.status(201).json({
      success: true,
      data: { user }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation Error',
        details: error.issues.map(e => ({ path: e.path, message: e.message }))
      });
    }
    if (error.message === 'Email is already registered') {
      return res.status(409).json({
        error: 'Conflict',
        message: 'An account with this email already exists.'
      });
    }
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = loginSchema.parse(req.body);

    const { user, token } = await authService.loginUser(validatedData);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 2 * 60 * 60 * 1000,
      path: '/'
    });

    res.status(200).json({
      success: true,
      data: { user }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation Error',
        details: error.issues.map(e => ({ path: e.path, message: e.message }))
      });
    }
    if (error.name === 'AuthenticationError') {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid email or password'
      });
    }
    next(error);
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'User is not authenticated'
      });
    }

    const user = await authService.getCurrentUser(userId);

    res.status(200).json({
      success: true,
      data: { user }
    });
  } catch (error: any) {
    if (error.name === 'AuthenticationError') {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid authentication session'
      });
    }
    next(error);
  }
};

export const logout = async (req: Request, res: Response) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    path: '/'
  });
  res.status(200).json({ success: true, message: 'Logged out successfully' });
};
