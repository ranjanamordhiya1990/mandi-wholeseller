import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { toDateOnly } from "@/lib/utils";

export async function bulkUpsertPrices(
  wholesalerId: string,
  prices: { productId: string; price: number }[],
  date: Date = new Date()
) {
  const dateOnly = toDateOnly(date);

  const productIds = prices.map((p) => p.productId);
  const owned = await prisma.product.findMany({
    where: {
      id: { in: productIds },
      wholesalerId,
      isDeleted: false,
    },
    select: { id: true },
  });
  const ownedIds = new Set(owned.map((p) => p.id));
  if (ownedIds.size !== productIds.length) {
    throw new Error("FORBIDDEN");
  }

  await prisma.$transaction(
    prices.map((item) =>
      prisma.dailyPrice.upsert({
        where: {
          wholesalerId_productId_date: {
            wholesalerId,
            productId: item.productId,
            date: dateOnly,
          },
        },
        create: {
          wholesalerId,
          productId: item.productId,
          price: new Prisma.Decimal(item.price),
          date: dateOnly,
        },
        update: {
          price: new Prisma.Decimal(item.price),
        },
      })
    )
  );

  return { count: prices.length };
}

export async function getTodayAndYesterdayPrices(wholesalerId: string) {
  const today = toDateOnly(new Date());
  const yesterday = toDateOnly(new Date(Date.now() - 24 * 60 * 60 * 1000));

  const products = await prisma.product.findMany({
    where: { wholesalerId, isDeleted: false, isActive: true },
    orderBy: { name: "asc" },
    include: {
      prices: {
        where: { date: { in: [today, yesterday] } },
      },
    },
  });

  const todayKey = today.toISOString().slice(0, 10);
  const yesterdayKey = yesterday.toISOString().slice(0, 10);

  return products.map((product) => {
    const todayPrice = product.prices.find(
      (p) => p.date.toISOString().slice(0, 10) === todayKey
    );
    const yesterdayPrice = product.prices.find(
      (p) => p.date.toISOString().slice(0, 10) === yesterdayKey
    );
    return {
      id: product.id,
      name: product.name,
      unit: product.unit,
      todayPrice: todayPrice ? Number(todayPrice.price) : null,
      yesterdayPrice: yesterdayPrice ? Number(yesterdayPrice.price) : null,
    };
  });
}

export async function getProductPriceHistory(
  wholesalerId: string,
  productId: string,
  limit = 30
) {
  const product = await prisma.product.findFirst({
    where: { id: productId, wholesalerId, isDeleted: false },
  });
  if (!product) throw new Error("FORBIDDEN");

  return prisma.dailyPrice.findMany({
    where: { wholesalerId, productId },
    orderBy: { date: "desc" },
    take: limit,
  });
}
