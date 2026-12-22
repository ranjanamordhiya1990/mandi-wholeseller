import { prisma } from "@/lib/prisma";
import type { RetailerInput } from "@/lib/validators";

export async function listRetailers(wholesalerId: string) {
  return prisma.retailer.findMany({
    where: { wholesalerId, isDeleted: false },
    orderBy: { name: "asc" },
  });
}

export async function createRetailer(
  wholesalerId: string,
  data: RetailerInput
) {
  return prisma.retailer.create({
    data: {
      wholesalerId,
      name: data.name.trim(),
      phone: data.phone.trim(),
      shopName: data.shopName || null,
      address: data.address || null,
      isActive: data.isActive ?? true,
    },
  });
}

export async function updateRetailer(
  wholesalerId: string,
  id: string,
  data: Partial<RetailerInput>
) {
  const existing = await prisma.retailer.findFirst({
    where: { id, wholesalerId, isDeleted: false },
  });
  if (!existing) throw new Error("FORBIDDEN");

  return prisma.retailer.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name.trim() } : {}),
      ...(data.phone !== undefined ? { phone: data.phone.trim() } : {}),
      ...(data.shopName !== undefined ? { shopName: data.shopName || null } : {}),
      ...(data.address !== undefined ? { address: data.address || null } : {}),
      ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
    },
  });
}

export async function softDeleteRetailer(wholesalerId: string, id: string) {
  const existing = await prisma.retailer.findFirst({
    where: { id, wholesalerId, isDeleted: false },
  });
  if (!existing) throw new Error("FORBIDDEN");

  return prisma.retailer.update({
    where: { id },
    data: { isDeleted: true, isActive: false },
  });
}

export async function getRetailerProfile(wholesalerId: string, id: string) {
  const retailer = await prisma.retailer.findFirst({
    where: { id, wholesalerId, isDeleted: false },
  });
  if (!retailer) throw new Error("FORBIDDEN");

  const [bills, payments, lastLedger] = await Promise.all([
    prisma.transaction.findMany({
      where: { wholesalerId, retailerId: id },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.payment.findMany({
      where: { wholesalerId, retailerId: id },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.ledgerEntry.findFirst({
      where: { wholesalerId, retailerId: id },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    }),
  ]);

  return {
    retailer,
    bills,
    payments,
    currentDue: lastLedger ? Number(lastLedger.balanceAfter) : 0,
  };
}
