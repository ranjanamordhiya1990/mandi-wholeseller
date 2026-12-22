import "dotenv/config";
import { writeFileSync } from "fs";
import { PrismaClient } from "@prisma/client";
import { buildBillPdf } from "./lib/pdf/bill-pdf";

const prisma = new PrismaClient();

async function main() {
  const bill = await prisma.transaction.findFirst({
    include: { retailer: true },
    orderBy: { createdAt: "desc" },
  });
  if (!bill) throw new Error("no bill");
  const wholesaler = await prisma.wholesaler.findFirst();
  const bytes = await buildBillPdf(
    bill,
    wholesaler?.shopName || wholesaler?.name || "Mandi Wholesaler"
  );
  writeFileSync("tmp-bill.pdf", bytes);
  console.log("wrote tmp-bill.pdf", bytes.length, "bytes", bill.billNo);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
