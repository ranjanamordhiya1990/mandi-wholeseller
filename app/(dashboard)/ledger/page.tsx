import { Suspense } from "react";
import { requireWholesalerId } from "@/lib/auth";
import { listRetailers } from "@/lib/services/retailers";
import { prisma } from "@/lib/prisma";
import { endOfDay, startOfDay } from "@/lib/utils";
import { LedgerClient } from "@/components/ledger/ledger-client";

type Props = {
  searchParams: { retailerId?: string; from?: string; to?: string };
};

export default async function LedgerPage({ searchParams }: Props) {
  const wholesalerId = await requireWholesalerId();
  const retailers = await listRetailers(wholesalerId);

  const where: {
    wholesalerId: string;
    retailerId?: string;
    createdAt?: { gte?: Date; lte?: Date };
  } = { wholesalerId };

  if (searchParams.retailerId) {
    where.retailerId = searchParams.retailerId;
  }
  if (searchParams.from || searchParams.to) {
    where.createdAt = {};
    if (searchParams.from) {
      where.createdAt.gte = startOfDay(new Date(searchParams.from));
    }
    if (searchParams.to) {
      where.createdAt.lte = endOfDay(new Date(searchParams.to));
    }
  }

  const entries = await prisma.ledgerEntry.findMany({
    where,
    include: { retailer: true },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 200,
  });

  return (
    <Suspense fallback={<div>लोड हो रहा है... / Loading...</div>}>
      <LedgerClient
        retailers={retailers.map((r) => ({ id: r.id, name: r.name }))}
        entries={entries.map((e) => ({
          id: e.id,
          type: e.type,
          amount: Number(e.amount),
          balanceAfter: Number(e.balanceAfter),
          createdAt: e.createdAt.toISOString(),
          retailerName: e.retailer.name,
          referenceId: e.referenceId,
        }))}
        filters={{
          retailerId: searchParams.retailerId,
          from: searchParams.from,
          to: searchParams.to,
        }}
      />
    </Suspense>
  );
}
