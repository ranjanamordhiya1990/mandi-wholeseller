"use client";

import { useMemo, useState } from "react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { labels } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

type SalesRow = {
  billNo: string;
  date: string;
  retailer: string;
  total: number;
  paid: number;
  due: number;
  status: string;
};

type DueRow = {
  name: string;
  phone: string;
  shopName: string;
  due: number;
};

type Props = {
  month: number;
  year: number;
  salesSummary: {
    totalSales: number;
    totalPaid: number;
    totalDue: number;
    billCount: number;
  };
  salesRows: SalesRow[];
  duesRows: DueRow[];
};

function downloadCsv(filename: string, headers: string[], rows: string[][]) {
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(",")]
    .concat(rows.map((r) => r.map(escape).join(",")))
    .join("\n");
  const blob = new Blob(["\ufeff" + csv], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ReportsClient({
  month,
  year,
  salesSummary,
  salesRows,
  duesRows,
}: Props) {
  const [selectedMonth, setSelectedMonth] = useState(String(month));
  const [selectedYear, setSelectedYear] = useState(String(year));

  const years = useMemo(() => {
    const y = new Date().getFullYear();
    return [y, y - 1, y - 2];
  }, []);

  const applyMonth = () => {
    window.location.href = `/reports?month=${selectedMonth}&year=${selectedYear}`;
  };

  const exportSales = () => {
    downloadCsv(
      `monthly-sales-${year}-${String(month).padStart(2, "0")}.csv`,
      ["Bill No", "Date", "Retailer", "Total", "Paid", "Due", "Status"],
      salesRows.map((r) => [
        r.billNo,
        formatDate(r.date),
        r.retailer,
        String(r.total),
        String(r.paid),
        String(r.due),
        r.status,
      ])
    );
  };

  const exportDues = () => {
    downloadCsv(
      `retailer-dues.csv`,
      ["Name", "Phone", "Shop", "Due"],
      duesRows.map((r) => [r.name, r.phone, r.shopName, String(r.due)])
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{labels.reports}</h1>
        <p className="text-sm text-slate-500">{labels.reportsSubtitle}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{labels.monthlySalesReport}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-2">
              <Label>{labels.month}</Label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => {
                    const hi = new Date(2000, i, 1).toLocaleString("hi-IN", {
                      month: "long",
                    });
                    const en = new Date(2000, i, 1).toLocaleString("en-IN", {
                      month: "long",
                    });
                    return (
                      <SelectItem key={i + 1} value={String(i + 1)}>
                        {hi} / {en}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{labels.year}</Label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((y) => (
                    <SelectItem key={y} value={String(y)}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={applyMonth}>{labels.show}</Button>
            <Button variant="outline" onClick={exportSales}>
              {labels.exportCsv}
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-md bg-emerald-50 p-3">
              <p className="text-xs text-slate-500">{labels.totalSales}</p>
              <p className="font-bold">
                {formatCurrency(salesSummary.totalSales)}
              </p>
            </div>
            <div className="rounded-md bg-emerald-50 p-3">
              <p className="text-xs text-slate-500">{labels.paid}</p>
              <p className="font-bold">
                {formatCurrency(salesSummary.totalPaid)}
              </p>
            </div>
            <div className="rounded-md bg-amber-50 p-3">
              <p className="text-xs text-slate-500">{labels.due}</p>
              <p className="font-bold">
                {formatCurrency(salesSummary.totalDue)}
              </p>
            </div>
            <div className="rounded-md bg-slate-50 p-3">
              <p className="text-xs text-slate-500">{labels.billCount}</p>
              <p className="font-bold">{salesSummary.billCount}</p>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{labels.billNo}</TableHead>
                <TableHead>{labels.date}</TableHead>
                <TableHead>{labels.retailer}</TableHead>
                <TableHead>{labels.total}</TableHead>
                <TableHead>{labels.due}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salesRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-slate-500">
                    {labels.noSalesThisMonth}
                  </TableCell>
                </TableRow>
              ) : (
                salesRows.map((r) => (
                  <TableRow key={r.billNo}>
                    <TableCell>{r.billNo}</TableCell>
                    <TableCell>{formatDate(r.date)}</TableCell>
                    <TableCell>{r.retailer}</TableCell>
                    <TableCell>{formatCurrency(r.total)}</TableCell>
                    <TableCell>{formatCurrency(r.due)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">{labels.retailerDuesReport}</CardTitle>
          <Button variant="outline" onClick={exportDues}>
            {labels.exportCsv}
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{labels.name}</TableHead>
                <TableHead>{labels.phone}</TableHead>
                <TableHead>{labels.shop}</TableHead>
                <TableHead>{labels.due}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {duesRows.map((r) => (
                <TableRow key={r.phone + r.name}>
                  <TableCell>{r.name}</TableCell>
                  <TableCell>{r.phone}</TableCell>
                  <TableCell>{r.shopName || labels.none}</TableCell>
                  <TableCell className="font-semibold text-amber-700">
                    {formatCurrency(r.due)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
