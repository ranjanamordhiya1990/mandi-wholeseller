import Link from "next/link";
import { notFound } from "next/navigation";
import { requireWholesalerId } from "@/lib/auth";
import { getRetailerProfile } from "@/lib/services/retailers";
import { formatCurrency, formatDate, paymentStatusLabel } from "@/lib/utils";
import { labels } from "@/lib/i18n";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Props = { params: { id: string } };

export default async function RetailerProfilePage({ params }: Props) {
  const wholesalerId = await requireWholesalerId();
  let profile;
  try {
    profile = await getRetailerProfile(wholesalerId, params.id);
  } catch {
    notFound();
  }

  const { retailer, bills, payments, currentDue } = profile;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{retailer.name}</h1>
          <p className="text-sm text-slate-500">
            {retailer.phone}
            {retailer.shopName ? ` · ${retailer.shopName}` : ""}
          </p>
          {retailer.address && (
            <p className="text-sm text-slate-500">{retailer.address}</p>
          )}
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href={`/bills/new?retailerId=${retailer.id}`}>
              {labels.newBill}
            </Link>
          </Button>
          <Button asChild>
            <Link href={`/payments?retailerId=${retailer.id}`}>
              {labels.receivePayment}
            </Link>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{labels.currentDue}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-amber-700">
            {formatCurrency(currentDue)}
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{labels.billHistory}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{labels.billNo}</TableHead>
                  <TableHead>{labels.date}</TableHead>
                  <TableHead>{labels.total}</TableHead>
                  <TableHead>{labels.status}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bills.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-slate-500">
                      {labels.noBills}
                    </TableCell>
                  </TableRow>
                ) : (
                  bills.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell>
                        <Link
                          href={`/bills/${b.id}`}
                          className="text-emerald-700 underline"
                        >
                          {b.billNo}
                        </Link>
                      </TableCell>
                      <TableCell>{formatDate(b.createdAt)}</TableCell>
                      <TableCell>
                        {formatCurrency(Number(b.totalAmount))}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            b.paymentStatus === "paid"
                              ? "success"
                              : b.paymentStatus === "partial"
                                ? "warning"
                                : "destructive"
                          }
                        >
                          {paymentStatusLabel(b.paymentStatus)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{labels.paymentHistory}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{labels.date}</TableHead>
                  <TableHead>{labels.amount}</TableHead>
                  <TableHead>{labels.mode}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-slate-500">
                      {labels.noPayments}
                    </TableCell>
                  </TableRow>
                ) : (
                  payments.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>{formatDate(p.createdAt)}</TableCell>
                      <TableCell>
                        {formatCurrency(Number(p.amount))}
                      </TableCell>
                      <TableCell className="uppercase">{p.mode}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
