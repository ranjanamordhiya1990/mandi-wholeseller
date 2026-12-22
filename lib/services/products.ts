import { prisma } from "@/lib/prisma";
import type { ProductInput } from "@/lib/validators";

export async function listProducts(wholesalerId: string) {
  return prisma.product.findMany({
    where: { wholesalerId, isDeleted: false },
    orderBy: { name: "asc" },
  });
}

export async function createProduct(wholesalerId: string, data: ProductInput) {
  return prisma.product.create({
    data: {
      wholesalerId,
      name: data.name.trim(),
      unit: data.unit,
      isActive: data.isActive ?? true,
    },
  });
}

export async function updateProduct(
  wholesalerId: string,
  id: string,
  data: Partial<ProductInput>
) {
  const existing = await prisma.product.findFirst({
    where: { id, wholesalerId, isDeleted: false },
  });
  if (!existing) throw new Error("FORBIDDEN");

  return prisma.product.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name.trim() } : {}),
      ...(data.unit !== undefined ? { unit: data.unit } : {}),
      ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
    },
  });
}

export async function softDeleteProduct(wholesalerId: string, id: string) {
  const existing = await prisma.product.findFirst({
    where: { id, wholesalerId, isDeleted: false },
  });
  if (!existing) throw new Error("FORBIDDEN");

  return prisma.product.update({
    where: { id },
    data: { isDeleted: true, isActive: false },
  });
}
