require("dotenv").config();
const { PrismaClient } = require("@prisma/client");

async function tryUrl(label, url) {
  if (!url) {
    console.log(label, "missing");
    return false;
  }
  const p = new PrismaClient({ datasources: { db: { url } } });
  try {
    const r = await p.$queryRawUnsafe("select 1 as ok");
    console.log(label, "ok", r);
    const bills = await p.transaction.count();
    const products = await p.product.findMany({
      where: { isDeleted: false },
      select: { name: true, unit: true },
    });
    console.log("bills", bills, "products", products);
    await p.$disconnect();
    return true;
  } catch (e) {
    console.log(label, "fail", e.message.split("\n")[0]);
    await p.$disconnect();
    return false;
  }
}

(async () => {
  const a = await tryUrl("direct", process.env.DATABASE_URL);
  const b = await tryUrl("pooled", process.env.DATABASE_URL_POOLED);
  if (!a && !b) process.exit(1);
})();
