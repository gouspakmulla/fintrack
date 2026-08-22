import prisma from '../utils/prisma';
import { CreateTransactionInput, UpdateTransactionInput, GetTransactionsQueryInput } from '../types/transaction.schema';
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

export const createTransaction = async (userId: string, data: CreateTransactionInput) => {
  await verifyCategoryOwnership(userId, data.categoryId);

  return await prisma.transaction.create({
    data: {
      userId,
      categoryId: data.categoryId,
      amount: new Prisma.Decimal(data.amount),
      type: data.type,
      description: data.description,
      date: new Date(data.date),
    },
  });
};

export const getTransactions = async (userId: string, query: GetTransactionsQueryInput) => {
  const { page, limit, categoryId, type, startDate, endDate, sortBy, sortOrder } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.TransactionWhereInput = { userId };
  if (categoryId) where.categoryId = categoryId;
  if (type) where.type = type;
  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date.gte = new Date(startDate);
    if (endDate) where.date.lte = new Date(endDate);
  }

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: { category: true },
    }),
    prisma.transaction.count({ where })
  ]);

  const totalPages = Math.ceil(total / limit);

  return { 
    transactions, 
    pagination: {
      totalPages: totalPages > 0 ? totalPages : 1,
      totalRecords: total
    }
  };
};

export const getTransactionById = async (userId: string, transactionId: string) => {
  const transaction = await prisma.transaction.findFirst({
    where: { id: transactionId, userId },
  });

  if (!transaction) {
    const error = new Error('Transaction not found');
    error.name = 'NotFoundError';
    throw error;
  }

  return transaction;
};

export const updateTransaction = async (userId: string, transactionId: string, data: UpdateTransactionInput) => {
  // Verify ownership
  await getTransactionById(userId, transactionId);

  // If changing category, verify category ownership
  if (data.categoryId) {
    await verifyCategoryOwnership(userId, data.categoryId);
  }

  const updateData: Prisma.TransactionUpdateInput = {};
  if (data.amount) updateData.amount = new Prisma.Decimal(data.amount);
  if (data.description !== undefined) updateData.description = data.description;
  if (data.date) updateData.date = new Date(data.date);
  if (data.categoryId) updateData.category = { connect: { id: data.categoryId } };
  if (data.type) updateData.type = data.type;

  return await prisma.transaction.update({
    where: { id: transactionId },
    data: updateData,
  });
};

export const deleteTransaction = async (userId: string, transactionId: string) => {
  // Verify ownership
  await getTransactionById(userId, transactionId);

  await prisma.transaction.delete({
    where: { id: transactionId },
  });
};
