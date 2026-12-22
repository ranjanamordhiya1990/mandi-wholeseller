import { requireWholesalerId } from "@/lib/auth";
import { listProducts } from "@/lib/services/products";
import { ProductsClient } from "@/components/products/products-client";

export default async function ProductsPage() {
  const wholesalerId = await requireWholesalerId();
  const products = await listProducts(wholesalerId);

  return (
    <ProductsClient
      products={products.map((p) => ({
        id: p.id,
        name: p.name,
        unit: p.unit,
        isActive: p.isActive,
      }))}
    />
  );
}
