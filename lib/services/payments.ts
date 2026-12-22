import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createLedgerEntry } from "@/lib/services/ledger";
import type { PaymentInput } from "@/lib/validators";

export async function recordPayment(
  wholesalerId: string,
  input: PaymentInput
) {
  const retailer = await prisma.retailer.findFirst({
    where: {
      id: input.retailerId,
      wholesalerId,
      isDeleted: false,
    },
  });
  if (!retailer) throw new Error("FORBIDDEN");

  if (input.transactionId) {
    const bill = await prisma.transaction.findFirst({
      where: {
        id: input.transactionId,
        wholesalerId,
        retailerId: input.retailerId,
      },
    });
    if (!bill) throw new Error("FORBIDDEN");
  }

  return prisma.$transaction(async (tx) => {
    const payment = await tx.payment.create({
      data: {
        wholesalerId,
        retailerId: input.retailerId,
        transactionId: input.transactionId ?? null,
        amount: new Prisma.Decimal(input.amount),
        mode: input.mode,
      },
    });

    await createLedgerEntry(tx, {
      wholesalerId,
      retailerId: input.retailerId,
      type: "credit",
      amount: input.amount,
      referenceId: payment.id,
    });

    if (input.transactionId) {
      const bill = await tx.transaction.findFirst({
        where: { id: input.transactionId, wholesalerId },
      });
      if (bill) {
        const newPaid = Number(bill.paidAmount) + input.amount;
        const total = Number(bill.totalAmount);
        const cappedPaid = Math.min(newPaid, total);
        const dueAmount = Math.max(total - cappedPaid, 0);
        let paymentStatus: "paid" | "partial" | "unpaid" = "unpaid";
        if (cappedPaid <= 0) paymentStatus = "unpaid";
        else if (cappedPaid >= total) paymentStatus = "paid";
        else paymentStatus = "partial";

        await tx.transaction.update({
          where: { id: bill.id },
          data: {
            paidAmount: new Prisma.Decimal(cappedPaid),
            dueAmount: new Prisma.Decimal(dueAmount),
            paymentStatus,
          },
        });
      }
    }

    return payment;
  });
}
