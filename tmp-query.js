require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
(async () => {
  const bills = await p.transaction.findMany({
    take: 3,
    orderBy: { createdAt: "desc" },
    select: { id: true, billNo: true, items: true, totalAmount: true },
  });
  const products = await p.product.findMany({
    where: { isDeleted: false },
    select: { name: true, unit: true },
  });
  const wholesaler = await p.wholesaler.findFirst({
    select: { shopName: true, name: true },
  });
  console.log(
    JSON.stringify(
      {
        billCount: await p.transaction.count(),
        bills,
        products,
        wholesaler,
      },
      null,
      2
    )
  );
  await p.$disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
