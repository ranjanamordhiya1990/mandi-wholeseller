"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { formatCurrency, formatDate } from "@/lib/utils";
import { labels } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type RetailerOption = { id: string; name: string };
type Entry = {
  id: string;
  type: string;
  amount: number;
  balanceAfter: number;
  createdAt: string;
  retailerName: string;
  referenceId: string | null;
};

type Props = {
  retailers: RetailerOption[];
  entries: Entry[];
  filters: { retailerId?: string; from?: string; to?: string };
};

export function LedgerClient({ retailers, entries, filters }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const applyFilters = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (!v || v === "all") params.delete(k);
      else params.set(k, v);
    });
    router.push(`/ledger?${params.toString()}`);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">{labels.ledger}</h1>
        <p className="text-sm text-slate-500">{labels.ledgerSubtitle}</p>
      </div>

      <div className="grid gap-3 rounded-lg border bg-white p-4 md:grid-cols-4">
        <div className="space-y-2">
          <Label>{labels.retailer}</Label>
          <Select
            value={filters.retailerId || "all"}
            onValueChange={(v) => applyFilters({ retailerId: v })}
          >
            <SelectTrigger>
              <SelectValue placeholder={labels.all} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{labels.all}</SelectItem>
              {retailers.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>{labels.from}</Label>
          <Input
            type="date"
            defaultValue={filters.from || ""}
            onChange={(e) => applyFilters({ from: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>{labels.to}</Label>
          <Input
            type="date"
            defaultValue={filters.to || ""}
            onChange={(e) => applyFilters({ to: e.target.value })}
          />
        </div>
        <div className="flex items-end">
          <Button
            variant="outline"
            onClick={() => router.push("/ledger")}
            className="w-full"
          >
            {labels.clearFilters}
          </Button>
        </div>
      </div>

      <div className="rounded-lg border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{labels.date}</TableHead>
              <TableHead>{labels.retailer}</TableHead>
              <TableHead>{labels.type}</TableHead>
              <TableHead>{labels.amount}</TableHead>
              <TableHead>{labels.balanceAfter}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-slate-500">
                  {labels.noEntries}
                </TableCell>
              </TableRow>
            ) : (
              entries.map((e) => (
                <TableRow key={e.id}>
                  <TableCell>{formatDate(e.createdAt)}</TableCell>
                  <TableCell>{e.retailerName}</TableCell>
                  <TableCell>
                    <span
                      className={
                        e.type === "debit"
                          ? "font-medium text-red-700"
                          : "font-medium text-emerald-700"
                      }
                    >
                      {e.type === "debit"
                        ? labels.debitBill
                        : labels.creditPayment}
                    </span>
                  </TableCell>
                  <TableCell>{formatCurrency(e.amount)}</TableCell>
                  <TableCell className="font-semibold">
                    {formatCurrency(e.balanceAfter)}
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
