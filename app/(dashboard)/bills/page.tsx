import Link from "next/link";
import { Plus } from "lucide-react";
import { requireWholesalerId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, paymentStatusLabel } from "@/lib/utils";
import { labels } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function BillsPage() {
  const wholesalerId = await requireWholesalerId();
  const bills = await prisma.transaction.findMany({
    where: { wholesalerId },
    include: { retailer: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{labels.bills}</h1>
          <p className="text-sm text-slate-500">{labels.allTransactions}</p>
        </div>
        <Button asChild>
          <Link href="/bills/new">
            <Plus className="mr-2 h-4 w-4" />
            {labels.newBill}
          </Link>
        </Button>
      </div>

      <div className="rounded-lg border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{labels.billNo}</TableHead>
              <TableHead>{labels.retailer}</TableHead>
              <TableHead>{labels.date}</TableHead>
              <TableHead>{labels.total}</TableHead>
              <TableHead>{labels.due}</TableHead>
              <TableHead>{labels.status}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bills.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-slate-500">
                  {labels.noBills}
                </TableCell>
              </TableRow>
            ) : (
              bills.map((b) => (
                <TableRow key={b.id}>
                  <TableCell>
                    <Link
                      href={`/bills/${b.id}`}
                      className="font-medium text-emerald-700 underline"
                    >
                      {b.billNo}
                    </Link>
                  </TableCell>
                  <TableCell>{b.retailer.name}</TableCell>
                  <TableCell>{formatDate(b.createdAt)}</TableCell>
                  <TableCell>
                    {formatCurrency(Number(b.totalAmount))}
                  </TableCell>
                  <TableCell>
                    {formatCurrency(Number(b.dueAmount))}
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
      </div>
    </div>
  );
}
