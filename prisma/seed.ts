import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("Admin@123", 12);

  const wholesaler = await prisma.wholesaler.upsert({
    where: { phone: "9999999999" },
    update: {},
    create: {
      name: "Demo Wholesaler",
      phone: "9999999999",
      password,
      shopName: "शिव मंडी होलसेल",
      address: "सबजी मंडी, दिल्ली",
    },
  });

  const products = [
    { name: "टमाटर", unit: "kg" },
    { name: "आलू", unit: "kg" },
    { name: "प्याज", unit: "kg" },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: {
        wholesalerId_name: {
          wholesalerId: wholesaler.id,
          name: product.name,
        },
      },
      update: {},
      create: {
        wholesalerId: wholesaler.id,
        name: product.name,
        unit: product.unit,
        isActive: true,
      },
    });
  }

  console.log("Seed complete:");
  console.log("  Phone: 9999999999");
  console.log("  Password: Admin@123");
  console.log(`  Wholesaler ID: ${wholesaler.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
