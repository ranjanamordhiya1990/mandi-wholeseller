import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type TxClient = Prisma.TransactionClient;

export async function getPreviousBalance(
  tx: TxClient,
  wholesalerId: string,
  retailerId: string
): Promise<Prisma.Decimal> {
  const last = await tx.ledgerEntry.findFirst({
    where: { wholesalerId, retailerId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  return last?.balanceAfter ?? new Prisma.Decimal(0);
}

export async function createLedgerEntry(
  tx: TxClient,
  params: {
    wholesalerId: string;
    retailerId: string;
    type: "debit" | "credit";
    amount: Prisma.Decimal | number;
    referenceId?: string | null;
  }
) {
  const amount = new Prisma.Decimal(params.amount);
  const previous = await getPreviousBalance(
    tx,
    params.wholesalerId,
    params.retailerId
  );
  const balanceAfter =
    params.type === "debit" ? previous.add(amount) : previous.sub(amount);

  return tx.ledgerEntry.create({
    data: {
      wholesalerId: params.wholesalerId,
      retailerId: params.retailerId,
      type: params.type,
      amount,
      balanceAfter,
      referenceId: params.referenceId ?? null,
    },
  });
}

export async function getRetailerDue(
  wholesalerId: string,
  retailerId: string
): Promise<number> {
  const last = await prisma.ledgerEntry.findFirst({
    where: { wholesalerId, retailerId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  return last ? Number(last.balanceAfter) : 0;
}
