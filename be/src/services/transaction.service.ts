import { prisma } from "../config/database";
import { TransactionType, CreateTransactionData, TransactionFilters, MonthlyStats, CategorySpending } from "../types";

const transactionInclude = {
  wallet: { select: { id: true, name: true, color: true } },
  toWallet: { select: { id: true, name: true, color: true } },
  category: { select: { id: true, name: true, icon: true, color: true, type: true } },
};

async function getEffectiveUserId(userId?: string): Promise<string | null> {
  if (userId) return userId;
  const demoUser = await prisma.user.findUnique({ where: { email: "demo@pbp.vn" } });
  return demoUser?.id ?? null;
}

export class TransactionService {
  static async getAll(filters: TransactionFilters = {}, userId?: string) {
    const effectiveUserId = await getEffectiveUserId(userId);
    const where: Record<string, unknown> = {};

    if (effectiveUserId) {
      where.userId = effectiveUserId;
    }

    if (filters.type) where.type = filters.type;
    if (filters.walletId) where.walletId = filters.walletId;
    if (filters.categoryId) where.categoryId = filters.categoryId;

    if (filters.month && filters.year) {
      const start = new Date(filters.year, filters.month - 1, 1);
      const end = new Date(filters.year, filters.month, 1);
      where.date = { gte: start, lt: end };
    } else if (filters.year) {
      const start = new Date(filters.year, 0, 1);
      const end = new Date(filters.year + 1, 0, 1);
      where.date = { gte: start, lt: end };
    }

    return prisma.transaction.findMany({
      where,
      include: transactionInclude,
      orderBy: { date: "desc" },
    });
  }

  static async getById(id: string, userId?: string) {
    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: transactionInclude,
    });
    if (!transaction) return null;
    if (userId && transaction.userId && transaction.userId !== userId) return null;
    return transaction;
  }

  static async create(data: CreateTransactionData, userId?: string) {
    const effectiveUserId = await getEffectiveUserId(userId);
    let targetWalletId = data.walletId?.trim();

    if (targetWalletId) {
      const wallet = await prisma.wallet.findUnique({ where: { id: targetWalletId } });
      if (!wallet) throw new Error(`Không tìm thấy ví: ${targetWalletId}`);
    } else {
      let defaultWallet = await prisma.wallet.findFirst({
        where: effectiveUserId ? { userId: effectiveUserId, type: "CASH" } : { type: "CASH" },
      });
      if (!defaultWallet) {
        defaultWallet = await prisma.wallet.findFirst({
          where: effectiveUserId ? { userId: effectiveUserId } : {},
          orderBy: { createdAt: "asc" },
        });
      }
      if (!defaultWallet) {
        defaultWallet = await prisma.wallet.create({
          data: {
            name: "Ví cá nhân",
            type: "CASH",
            balance: 0,
            currency: "VND",
            color: "#15803D",
            userId: effectiveUserId,
          },
        });
      }
      targetWalletId = defaultWallet.id;
    }

    const transaction = await prisma.transaction.create({
      data: {
        amount: data.amount,
        type: data.type as TransactionType,
        description: data.description || null,
        date: data.date ? new Date(data.date) : new Date(),
        walletId: targetWalletId,
        toWalletId: data.toWalletId || null,
        categoryId: data.categoryId || null,
        userId: effectiveUserId,
      },
      include: transactionInclude,
    });

    // Update wallet balance
    if (data.type === "INCOME") {
      await prisma.wallet.update({ where: { id: targetWalletId }, data: { balance: { increment: data.amount } } });
    } else if (data.type === "EXPENSE") {
      await prisma.wallet.update({ where: { id: targetWalletId }, data: { balance: { decrement: data.amount } } });
    }

    return transaction;
  }

  static async transfer(data: CreateTransactionData, userId?: string) {
    if (!data.walletId || !data.toWalletId) throw new Error("Cần chọn ví nguồn và ví nhận");
    const effectiveUserId = await getEffectiveUserId(userId);

    const transferCategory =
      data.categoryId ||
      (await prisma.category.findFirst({ where: { type: "TRANSFER" }, select: { id: true } }))?.id ||
      null;

    const [transaction] = await prisma.$transaction([
      prisma.transaction.create({
        data: {
          amount: data.amount,
          type: "TRANSFER",
          description: data.description || "Chuyển tiền nội bộ",
          date: data.date ? new Date(data.date) : new Date(),
          walletId: data.walletId,
          toWalletId: data.toWalletId,
          categoryId: transferCategory,
          userId: effectiveUserId,
        },
      }),
      prisma.wallet.update({ where: { id: data.walletId }, data: { balance: { decrement: data.amount } } }),
      prisma.wallet.update({ where: { id: data.toWalletId }, data: { balance: { increment: data.amount } } }),
    ]);

    return prisma.transaction.findUnique({ where: { id: transaction.id }, include: transactionInclude });
  }

  static async delete(id: string) {
    const transaction = await prisma.transaction.findUnique({ where: { id } });
    if (!transaction) throw new Error(`Transaction not found: ${id}`);

    // Reverse balance changes
    if (transaction.type === "INCOME") {
      await prisma.wallet.update({ where: { id: transaction.walletId }, data: { balance: { decrement: transaction.amount } } });
    } else if (transaction.type === "EXPENSE") {
      await prisma.wallet.update({ where: { id: transaction.walletId }, data: { balance: { increment: transaction.amount } } });
    } else if (transaction.type === "TRANSFER" && transaction.toWalletId) {
      await prisma.wallet.update({ where: { id: transaction.walletId }, data: { balance: { increment: transaction.amount } } });
      await prisma.wallet.update({ where: { id: transaction.toWalletId }, data: { balance: { decrement: transaction.amount } } });
    }

    return prisma.transaction.delete({ where: { id } });
  }

  static async getMonthlyStats(month: number, year: number, userId?: string): Promise<MonthlyStats> {
    const effectiveUserId = await getEffectiveUserId(userId);
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);

    const where: Record<string, unknown> = {
      date: { gte: start, lt: end },
    };
    if (effectiveUserId) where.userId = effectiveUserId;

    const transactions = await prisma.transaction.findMany({
      where,
      select: { amount: true, type: true },
    });

    const totalIncome = transactions.filter((t) => t.type === "INCOME").reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions.filter((t) => t.type === "EXPENSE").reduce((s, t) => s + t.amount, 0);

    return {
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense,
      month,
      year,
      transactionCount: transactions.length,
    };
  }

  static async getByCategory(month: number, year: number, userId?: string): Promise<CategorySpending[]> {
    const effectiveUserId = await getEffectiveUserId(userId);
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);

    const where: Record<string, unknown> = {
      type: "EXPENSE",
      date: { gte: start, lt: end },
      categoryId: { not: null },
    };
    if (effectiveUserId) where.userId = effectiveUserId;

    const transactions = await prisma.transaction.findMany({
      where,
      include: { category: { select: { id: true, name: true, color: true, icon: true } } },
    });

    const grandTotal = transactions.reduce((sum, tx) => sum + tx.amount, 0);
    const map = new Map<string, CategorySpending>();
    for (const tx of transactions) {
      if (!tx.categoryId || !tx.category) continue;
      const existing = map.get(tx.categoryId);
      if (existing) {
        existing.total += tx.amount;
        existing.count += 1;
        existing.percentage = grandTotal > 0 ? Math.round((existing.total / grandTotal) * 10000) / 100 : 0;
      } else {
        map.set(tx.categoryId, {
          categoryId: tx.categoryId,
          categoryName: tx.category.name,
          categoryColor: tx.category.color,
          categoryIcon: tx.category.icon,
          total: tx.amount,
          count: 1,
          percentage: grandTotal > 0 ? Math.round((tx.amount / grandTotal) * 10000) / 100 : 0,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }
}
