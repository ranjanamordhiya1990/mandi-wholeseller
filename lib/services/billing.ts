import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createLedgerEntry } from "@/lib/services/ledger";
import type { CreateBillInput } from "@/lib/validators";

function computePaymentStatus(
  totalAmount: number,
  paidAmount: number
): "paid" | "partial" | "unpaid" {
  if (paidAmount <= 0) return "unpaid";
  if (paidAmount >= totalAmount) return "paid";
  return "partial";
}

export async function createBill(
  wholesalerId: string,
  input: CreateBillInput
) {
  const retailer = await prisma.retailer.findFirst({
    where: {
      id: input.retailerId,
      wholesalerId,
      isDeleted: false,
    },
  });
  if (!retailer) {
    throw new Error("FORBIDDEN");
  }

  const totalAmount = input.items.reduce((sum, item) => sum + item.total, 0);
  const paidAmount = Math.min(input.paidAmount || 0, totalAmount);
  const dueAmount = totalAmount - paidAmount;
  const paymentStatus = computePaymentStatus(totalAmount, paidAmount);

  return prisma.$transaction(async (tx) => {
    const billNo = await generateBillNoInTx(tx, wholesalerId);

    const bill = await tx.transaction.create({
      data: {
        wholesalerId,
        retailerId: input.retailerId,
        billNo,
        totalAmount: new Prisma.Decimal(totalAmount),
        paidAmount: new Prisma.Decimal(paidAmount),
        dueAmount: new Prisma.Decimal(dueAmount),
        paymentStatus,
        items: input.items,
        note: input.note ?? null,
      },
    });

    await createLedgerEntry(tx, {
      wholesalerId,
      retailerId: input.retailerId,
      type: "debit",
      amount: totalAmount,
      referenceId: bill.id,
    });

    if (paidAmount > 0) {
      const payment = await tx.payment.create({
        data: {
          wholesalerId,
          retailerId: input.retailerId,
          transactionId: bill.id,
          amount: new Prisma.Decimal(paidAmount),
          mode: input.paymentMode || "cash",
        },
      });

      await createLedgerEntry(tx, {
        wholesalerId,
        retailerId: input.retailerId,
        type: "credit",
        amount: paidAmount,
        referenceId: payment.id,
      });
    }

    return bill;
  });
}

async function generateBillNoInTx(
  tx: Prisma.TransactionClient,
  wholesalerId: string
): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `${year}-`;

  const last = await tx.transaction.findFirst({
    where: {
      wholesalerId,
      billNo: { startsWith: prefix },
    },
    orderBy: { billNo: "desc" },
  });

  let next = 1;
  if (last?.billNo) {
    const parts = last.billNo.split("-");
    const num = parseInt(parts[1] || "0", 10);
    if (!Number.isNaN(num)) next = num + 1;
  }

  return `${year}-${String(next).padStart(4, "0")}`;
}

export async function getBill(wholesalerId: string, billId: string) {
  const bill = await prisma.transaction.findFirst({
    where: { id: billId, wholesalerId },
    include: { retailer: true },
  });
  if (!bill) throw new Error("FORBIDDEN");
  return bill;
}
