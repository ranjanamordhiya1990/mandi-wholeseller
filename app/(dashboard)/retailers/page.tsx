import { requireWholesalerId } from "@/lib/auth";
import { listRetailers } from "@/lib/services/retailers";
import { RetailersClient } from "@/components/retailers/retailers-client";

export default async function RetailersPage() {
  const wholesalerId = await requireWholesalerId();
  const retailers = await listRetailers(wholesalerId);

  return (
    <RetailersClient
      retailers={retailers.map((r) => ({
        id: r.id,
        name: r.name,
        phone: r.phone,
        shopName: r.shopName,
        address: r.address,
        isActive: r.isActive,
      }))}
    />
  );
}
