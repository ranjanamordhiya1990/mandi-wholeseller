import { prisma } from "@/lib/prisma";
import { endOfDay, startOfDay } from "@/lib/utils";

export async function getDashboardData(wholesalerId: string) {
  const todayStart = startOfDay();
  const todayEnd = endOfDay();

  const todayBills = await prisma.transaction.findMany({
    where: {
      wholesalerId,
      createdAt: { gte: todayStart, lte: todayEnd },
    },
  });

  let cashSales = 0;
  let creditSales = 0;
  for (const bill of todayBills) {
    cashSales += Number(bill.paidAmount);
    creditSales += Number(bill.dueAmount);
  }

  const lastEntries = await prisma.ledgerEntry.findMany({
    where: { wholesalerId },
    orderBy: [{ retailerId: "asc" }, { createdAt: "desc" }, { id: "desc" }],
    distinct: ["retailerId"],
  });
  const totalOutstanding = lastEntries.reduce(
    (sum, e) => sum + Math.max(Number(e.balanceAfter), 0),
    0
  );

  const productTotals = new Map<
    string,
    { name: string; quantity: number; amount: number }
  >();
  for (const bill of todayBills) {
    const items = bill.items as Array<{
      productId: string;
      productName: string;
      quantity: number;
      total: number;
    }>;
    for (const item of items || []) {
      const existing = productTotals.get(item.productId) || {
        name: item.productName,
        quantity: 0,
        amount: 0,
      };
      existing.quantity += Number(item.quantity);
      existing.amount += Number(item.total);
      productTotals.set(item.productId, existing);
    }
  }
  const topProducts = Array.from(productTotals.values())
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  const days: { date: string; label: string; total: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const from = startOfDay(d);
    const to = endOfDay(d);
    const bills = await prisma.transaction.findMany({
      where: {
        wholesalerId,
        createdAt: { gte: from, lte: to },
      },
      select: { totalAmount: true },
    });
    const total = bills.reduce((s, b) => s + Number(b.totalAmount), 0);
    days.push({
      date: from.toISOString(),
      label: `${String(from.getDate()).padStart(2, "0")}/${String(
        from.getMonth() + 1
      ).padStart(2, "0")}`,
      total,
    });
  }

  return {
    todaySales: {
      cash: cashSales,
      credit: creditSales,
      total: cashSales + creditSales,
    },
    totalOutstanding,
    topProducts,
    salesChart: days,
  };
}
