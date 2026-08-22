import prisma from '../utils/prisma';
import { CreateBudgetInput, UpdateBudgetInput } from '../types/budget.schema';
import { Prisma } from '@prisma/client';

const verifyCategoryOwnership = async (userId: string, categoryId: string) => {
  const category = await prisma.category.findFirst({
    where: { id: categoryId, userId }
  });
  if (!category) {
    const error = new Error('Category not found or belongs to another user');
    error.name = 'NotFoundError';
    throw error;
  }
};

export const createBudget = async (userId: string, data: CreateBudgetInput) => {
  if (data.categoryId) {
    await verifyCategoryOwnership(userId, data.categoryId);
  }

  try {
    return await prisma.budget.create({
      data: {
        userId,
        categoryId: data.categoryId || null,
        amount: new Prisma.Decimal(data.amount),
        month: data.month,
        year: data.year,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const conflictError = new Error('A budget for this category, month, and year already exists.');
      conflictError.name = 'ConflictError';
      throw conflictError;
    }
    throw error;
  }
};

export const getBudgets = async (userId: string) => {
  return await prisma.budget.findMany({
    where: { userId },
    orderBy: [
      { year: 'desc' },
      { month: 'desc' }
    ]
  });
};

export const getBudgetById = async (userId: string, budgetId: string) => {
  const budget = await prisma.budget.findFirst({
    where: { id: budgetId, userId },
  });

  if (!budget) {
    const error = new Error('Budget not found');
    error.name = 'NotFoundError';
    throw error;
  }

  return budget;
};

export const updateBudget = async (userId: string, budgetId: string, data: UpdateBudgetInput) => {
  // Verify ownership
  await getBudgetById(userId, budgetId);

  // If changing category, verify category ownership
  if (data.categoryId) {
    await verifyCategoryOwnership(userId, data.categoryId);
  }

  const updateData: Prisma.BudgetUpdateInput = {};
  if (data.amount !== undefined) updateData.amount = new Prisma.Decimal(data.amount);
  if (data.month !== undefined) updateData.month = data.month;
  if (data.year !== undefined) updateData.year = data.year;
  if (data.categoryId !== undefined) {
    updateData.category = data.categoryId ? { connect: { id: data.categoryId } } : { disconnect: true };
  }

  try {
    return await prisma.budget.update({
      where: { id: budgetId },
      data: updateData,
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const conflictError = new Error('A budget for this category, month, and year already exists.');
      conflictError.name = 'ConflictError';
      throw conflictError;
    }
    throw error;
  }
};

export const deleteBudget = async (userId: string, budgetId: string) => {
  // Verify ownership
  await getBudgetById(userId, budgetId);

  await prisma.budget.delete({
    where: { id: budgetId },
  });
};
