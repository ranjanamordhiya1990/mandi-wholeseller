import { prisma } from "@/lib/prisma";

export async function getMonthlySalesReport(
  wholesalerId: string,
  month: number,
  year: number
) {
  const from = new Date(year, month - 1, 1);
  const to = new Date(year, month, 0, 23, 59, 59, 999);

  const bills = await prisma.transaction.findMany({
    where: {
      wholesalerId,
      createdAt: { gte: from, lte: to },
    },
    include: { retailer: true },
    orderBy: { createdAt: "asc" },
  });

  const summary = {
    totalSales: 0,
    totalPaid: 0,
    totalDue: 0,
    billCount: bills.length,
  };

  const rows = bills.map((b) => {
    const total = Number(b.totalAmount);
    const paid = Number(b.paidAmount);
    const due = Number(b.dueAmount);
    summary.totalSales += total;
    summary.totalPaid += paid;
    summary.totalDue += due;
    return {
      billNo: b.billNo,
      date: b.createdAt.toISOString(),
      retailer: b.retailer.name,
      total,
      paid,
      due,
      status: b.paymentStatus,
    };
  });

  return { summary, rows };
}

export async function getRetailerDuesReport(wholesalerId: string) {
  const retailers = await prisma.retailer.findMany({
    where: { wholesalerId, isDeleted: false },
    orderBy: { name: "asc" },
  });

  const rows = [];
  for (const retailer of retailers) {
    const last = await prisma.ledgerEntry.findFirst({
      where: { wholesalerId, retailerId: retailer.id },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });
    const due = last ? Number(last.balanceAfter) : 0;
    rows.push({
      name: retailer.name,
      phone: retailer.phone,
      shopName: retailer.shopName || "",
      due,
    });
  }

  return rows.sort((a, b) => b.due - a.due);
}
