require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
(async () => {
  const bills = await p.transaction.findMany({
    include: { retailer: true },
    orderBy: { createdAt: "desc" },
  });
  const retailers = await p.retailer.findMany({
    where: { isDeleted: false },
    select: { id: true, name: true, phone: true },
  });
  const prices = await p.dailyPrice.findMany({
    orderBy: { date: "desc" },
    take: 10,
    include: { product: { select: { name: true } } },
  });
  console.log(JSON.stringify({ bills, retailers, prices }, null, 2));
  await p.$disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
