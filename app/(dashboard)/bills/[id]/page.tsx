import { notFound } from "next/navigation";
import { requireWholesalerId, getSession } from "@/lib/auth";
import { getBill } from "@/lib/services/billing";
import { formatCurrency, formatDate, paymentStatusLabel } from "@/lib/utils";
import { labels, bi } from "@/lib/i18n";
import { BillActions } from "@/components/bills/bill-actions";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Props = { params: { id: string } };

type BillItem = {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  unit: string;
  total: number;
};

export default async function BillDetailPage({ params }: Props) {
  const wholesalerId = await requireWholesalerId();
  const session = await getSession();
  let bill;
  try {
    bill = await getBill(wholesalerId, params.id);
  } catch {
    notFound();
  }

  const items = (bill.items as BillItem[]) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">
            {bi(`बिल ${bill.billNo}`, `Bill ${bill.billNo}`)}
          </h1>
          <p className="text-sm text-slate-500">
            {bill.retailer.name} · {formatDate(bill.createdAt)}
          </p>
        </div>
        <BillActions
          billId={bill.id}
          billNo={bill.billNo}
          retailerName={bill.retailer.name}
          retailerPhone={bill.retailer.phone}
          totalAmount={Number(bill.totalAmount)}
          paidAmount={Number(bill.paidAmount)}
          dueAmount={Number(bill.dueAmount)}
          createdAt={bill.createdAt.toISOString()}
          shopName={session?.user?.shopName}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-500">{labels.total}</CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-bold">
            {formatCurrency(Number(bill.totalAmount))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-500">{labels.paid}</CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-bold">
            {formatCurrency(Number(bill.paidAmount))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-500">{labels.due}</CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-bold text-amber-700">
            {formatCurrency(Number(bill.dueAmount))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-500">{labels.status}</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge
              variant={
                bill.paymentStatus === "paid"
                  ? "success"
                  : bill.paymentStatus === "partial"
                    ? "warning"
                    : "destructive"
              }
            >
              {paymentStatusLabel(bill.paymentStatus)}
            </Badge>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{labels.items}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{labels.products}</TableHead>
                <TableHead>{labels.price}</TableHead>
                <TableHead>{labels.quantity}</TableHead>
                <TableHead>{labels.total}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, idx) => (
                <TableRow key={`${item.productId}-${idx}`}>
                  <TableCell>
                    {item.productName}
                    <span className="ml-1 text-xs text-slate-500">
                      ({item.unit})
                    </span>
                  </TableCell>
                  <TableCell>{formatCurrency(item.price)}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>{formatCurrency(item.total)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {bill.note && (
            <p className="mt-4 text-sm text-slate-600">
              {labels.noteLabel}: {bill.note}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
