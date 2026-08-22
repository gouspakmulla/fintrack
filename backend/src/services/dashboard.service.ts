import prisma from '../utils/prisma';
import { Prisma } from '@prisma/client';

export const getDashboardSummary = async (userId: string) => {
  // Current month bounds (UTC-based to avoid local timezone drift for simplicity, but strictly using Date objects)
  const now = new Date();
  const currentMonth = now.getMonth() + 1; // 1-12
  const currentYear = now.getFullYear();
  
  const startOfMonth = new Date(Date.UTC(currentYear, currentMonth - 1, 1));
  const endOfMonth = new Date(Date.UTC(currentYear, currentMonth, 1));

  // 1. All-time Totals
  const allTimeAgg = await prisma.transaction.groupBy({
    by: ['type'],
    where: { userId },
    _sum: { amount: true },
    _count: { _all: true }
  });

  let totalIncome = new Prisma.Decimal(0);
  let totalExpenses = new Prisma.Decimal(0);
  let transactionCount = 0;

  allTimeAgg.forEach(group => {
    transactionCount += group._count._all;
    if (group.type === 'INCOME') totalIncome = totalIncome.add(group._sum.amount || 0);
    if (group.type === 'EXPENSE') totalExpenses = totalExpenses.add(group._sum.amount || 0);
  });
  const currentBalance = totalIncome.sub(totalExpenses);

  // 2. Current Month Totals
  const currentMonthAgg = await prisma.transaction.groupBy({
    by: ['type'],
    where: {
      userId,
      date: { gte: startOfMonth, lt: endOfMonth }
    },
    _sum: { amount: true }
  });

  let currentMonthIncome = new Prisma.Decimal(0);
  let currentMonthExpenses = new Prisma.Decimal(0);
  
  currentMonthAgg.forEach(group => {
    if (group.type === 'INCOME') currentMonthIncome = currentMonthIncome.add(group._sum.amount || 0);
    if (group.type === 'EXPENSE') currentMonthExpenses = currentMonthExpenses.add(group._sum.amount || 0);
  });
  const currentMonthBalance = currentMonthIncome.sub(currentMonthExpenses);

  // 3. Category Spending (Current Month)
  const categorySpendingAgg = await prisma.transaction.groupBy({
    by: ['categoryId'],
    where: {
      userId,
      type: 'EXPENSE',
      date: { gte: startOfMonth, lt: endOfMonth }
    },
    _sum: { amount: true }
  });

  // Fetch category names
  const categoryIds = categorySpendingAgg.map(c => c.categoryId).filter(Boolean) as string[];
  const categories = await prisma.category.findMany({
    where: { id: { in: categoryIds } },
    select: { id: true, name: true }
  });
  const categoryMap = new Map(categories.map(c => [c.id, c.name]));

  const spendingByCategory = categorySpendingAgg.map(agg => ({
    categoryId: agg.categoryId,
    categoryName: agg.categoryId ? categoryMap.get(agg.categoryId) || 'Unknown' : 'Uncategorized',
    spent: (agg._sum.amount || new Prisma.Decimal(0)).toString()
  }));

  // 4. Budget Summary (Current Month)
  const budgets = await prisma.budget.findMany({
    where: { userId, month: currentMonth, year: currentYear },
    include: { category: { select: { name: true } } }
  });

  const budgetSummary = budgets.map(budget => {
    // Find amount spent for this budget
    let spent = new Prisma.Decimal(0);
    if (budget.categoryId) {
      // Category-specific budget
      const match = spendingByCategory.find(s => s.categoryId === budget.categoryId);
      if (match) spent = new Prisma.Decimal(match.spent);
    } else {
      // Global budget -> total current month expenses
      spent = currentMonthExpenses;
    }

    const remaining = budget.amount.sub(spent);
    let utilization = 0;
    if (budget.amount.greaterThan(0)) {
      utilization = Math.min(100, Math.max(0, spent.dividedBy(budget.amount).mul(100).toNumber()));
    }

    return {
      id: budget.id,
      amount: budget.amount.toString(),
      spent: spent.toString(),
      remaining: remaining.toString(),
      utilizationPercentage: utilization.toFixed(2),
      categoryId: budget.categoryId,
      categoryName: budget.category ? budget.category.name : 'Global',
      month: budget.month,
      year: budget.year
    };
  });

  // 5. Recent Transactions
  const recentTransactions = await prisma.transaction.findMany({
    where: { userId },
    orderBy: { date: 'desc' },
    take: 5,
    include: {
      category: { select: { id: true, name: true } }
    }
  });

  return {
    totalIncome: totalIncome.toString(),
    totalExpenses: totalExpenses.toString(),
    currentBalance: currentBalance.toString(),
    transactionCount,
    currentMonthIncome: currentMonthIncome.toString(),
    currentMonthExpenses: currentMonthExpenses.toString(),
    currentMonthBalance: currentMonthBalance.toString(),
    spendingByCategory,
    budgetSummary,
    recentTransactions: recentTransactions.map(tx => ({
      id: tx.id,
      amount: tx.amount.toString(),
      type: tx.type,
      description: tx.description,
      date: tx.date,
      categoryId: tx.categoryId,
      categoryName: tx.category?.name || 'Uncategorized',
      createdAt: tx.createdAt
    }))
  };
};
