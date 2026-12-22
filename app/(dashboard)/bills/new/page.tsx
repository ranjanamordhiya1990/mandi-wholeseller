import { requireWholesalerId } from "@/lib/auth";
import { listRetailers } from "@/lib/services/retailers";
import { getTodayAndYesterdayPrices } from "@/lib/services/pricing";
import { NewBillForm } from "@/components/bills/new-bill-form";

type Props = { searchParams: { retailerId?: string } };

export default async function NewBillPage({ searchParams }: Props) {
  const wholesalerId = await requireWholesalerId();
  const [retailers, products] = await Promise.all([
    listRetailers(wholesalerId),
    getTodayAndYesterdayPrices(wholesalerId),
  ]);

  return (
    <NewBillForm
      retailers={retailers
        .filter((r) => r.isActive)
        .map((r) => ({ id: r.id, name: r.name, phone: r.phone }))}
      products={products.map((p) => ({
        id: p.id,
        name: p.name,
        unit: p.unit,
        todayPrice: p.todayPrice,
      }))}
      defaultRetailerId={searchParams.retailerId}
    />
  );
}
