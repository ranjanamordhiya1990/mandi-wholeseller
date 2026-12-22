"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { savePricesAction } from "@/lib/actions/prices";
import { formatCurrency } from "@/lib/utils";
import { labels } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type PriceRow = {
  id: string;
  name: string;
  unit: string;
  todayPrice: number | null;
  yesterdayPrice: number | null;
};

export function PricesClient({ rows }: { rows: PriceRow[] }) {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(
      rows.map((r) => [
        r.id,
        r.todayPrice !== null ? String(r.todayPrice) : "",
      ])
    )
  );
  const [pending, startTransition] = useTransition();

  const onSave = () => {
    const prices = rows
      .map((r) => ({
        productId: r.id,
        price: parseFloat(values[r.id] || "0"),
      }))
      .filter((p) => !Number.isNaN(p.price) && values[p.productId] !== "");

    if (prices.length === 0) {
      toast.error(labels.enterAtLeastOnePrice);
      return;
    }

    startTransition(async () => {
      const result = await savePricesAction({ prices });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(labels.pricesSaved);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{labels.prices}</h1>
          <p className="text-sm text-slate-500">{labels.pricesSubtitle}</p>
        </div>
        <Button onClick={onSave} disabled={pending}>
          {pending ? labels.saving : labels.saveAll}
        </Button>
      </div>

      <div className="rounded-lg border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{labels.products}</TableHead>
              <TableHead>{labels.unit}</TableHead>
              <TableHead>{labels.yesterdayPrice}</TableHead>
              <TableHead>{labels.todayPriceInr}</TableHead>
              <TableHead>{labels.history}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-slate-500">
                  {labels.addProductsFirst}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell>{row.unit}</TableCell>
                  <TableCell>
                    {row.yesterdayPrice !== null
                      ? formatCurrency(row.yesterdayPrice)
                      : labels.none}
                  </TableCell>
                  <TableCell className="max-w-[160px]">
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={values[row.id] ?? ""}
                      onChange={(e) =>
                        setValues((prev) => ({
                          ...prev,
                          [row.id]: e.target.value,
                        }))
                      }
                      placeholder="0.00"
                    />
                  </TableCell>
                  <TableCell>
                    <Button asChild variant="link" className="px-0">
                      <Link href={`/prices?productId=${row.id}`}>
                        {labels.view}
                      </Link>
                    </Button>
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
