import { requireWholesalerId } from "@/lib/auth";
import { listRetailers } from "@/lib/services/retailers";
import { prisma } from "@/lib/prisma";
import { PaymentForm } from "@/components/payments/payment-form";

type Props = { searchParams: { retailerId?: string } };

export default async function PaymentsPage({ searchParams }: Props) {
  const wholesalerId = await requireWholesalerId();
  const [retailers, payments] = await Promise.all([
    listRetailers(wholesalerId),
    prisma.payment.findMany({
      where: { wholesalerId },
      include: { retailer: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  return (
    <PaymentForm
      retailers={retailers
        .filter((r) => r.isActive)
        .map((r) => ({ id: r.id, name: r.name, phone: r.phone }))}
      payments={payments.map((p) => ({
        id: p.id,
        amount: Number(p.amount),
        mode: p.mode,
        createdAt: p.createdAt.toISOString(),
        retailerName: p.retailer.name,
      }))}
      defaultRetailerId={searchParams.retailerId}
    />
  );
}
