import prisma from '../utils/prisma';
import { CreateCategoryInput, UpdateCategoryInput } from '../types/category.schema';
import { Prisma } from '@prisma/client';

export const createCategory = async (userId: string, data: CreateCategoryInput) => {
  try {
    return await prisma.category.create({
      data: {
        userId,
        name: data.name,
        type: data.type,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const conflictError = new Error('A category with this name and type already exists for this user.');
      conflictError.name = 'ConflictError';
      throw conflictError;
    }
    throw error;
  }
};

export const getCategories = async (userId: string) => {
  return prisma.category.findMany({
    where: { userId },
    orderBy: { name: 'asc' },
  });
};

export const getCategoryById = async (userId: string, categoryId: string) => {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });

  if (!category || category.userId !== userId) {
    const error = new Error('Category not found');
    error.name = 'NotFoundError';
    throw error;
  }

  return category;
};

export const updateCategory = async (userId: string, categoryId: string, data: UpdateCategoryInput) => {
  // Verify ownership
  await getCategoryById(userId, categoryId);

  try {
    return await prisma.category.update({
      where: { id: categoryId },
      data,
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const conflictError = new Error('A category with this name and type already exists for this user.');
      conflictError.name = 'ConflictError';
      throw conflictError;
    }
    throw error;
  }
};

export const deleteCategory = async (userId: string, categoryId: string) => {
  // Verify ownership
  await getCategoryById(userId, categoryId);

  try {
    await prisma.category.delete({
      where: { id: categoryId },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
      const conflictError = new Error('Category cannot be deleted because it is being used by existing records.');
      conflictError.name = 'ConflictError';
      throw conflictError;
    }
    throw error;
  }
};
