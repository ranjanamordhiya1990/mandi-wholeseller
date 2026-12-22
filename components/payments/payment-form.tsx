"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { recordPaymentAction } from "@/lib/actions/payments";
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

type RetailerOption = { id: string; name: string; phone: string };
type PaymentRow = {
  id: string;
  amount: number;
  mode: string;
  createdAt: string;
  retailerName: string;
};

type Props = {
  retailers: RetailerOption[];
  payments: PaymentRow[];
  defaultRetailerId?: string;
};

export function PaymentForm({
  retailers,
  payments,
  defaultRetailerId,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [retailerId, setRetailerId] = useState(defaultRetailerId || "");
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState<"cash" | "upi" | "bank">("cash");

  const onSubmit = () => {
    if (!retailerId) {
      toast.error(labels.selectRetailer);
      return;
    }
    const value = parseFloat(amount);
    if (!value || value <= 0) {
      toast.error(labels.enterValidAmount);
      return;
    }

    startTransition(async () => {
      const result = await recordPaymentAction({
        retailerId,
        amount: value,
        mode,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(labels.paymentSaved);
      setAmount("");
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{labels.receivePayment}</h1>
        <p className="text-sm text-slate-500">{labels.paymentsSubtitle}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{labels.newPayment}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label>{labels.retailer}</Label>
            <Select value={retailerId} onValueChange={setRetailerId}>
              <SelectTrigger>
                <SelectValue placeholder={labels.selectRetailer} />
              </SelectTrigger>
              <SelectContent>
                {retailers.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.name} ({r.phone})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>{labels.amountInr}</Label>
            <Input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>{labels.mode}</Label>
            <Select
              value={mode}
              onValueChange={(v) => setMode(v as "cash" | "upi" | "bank")}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cash">{labels.cash}</SelectItem>
                <SelectItem value="upi">{labels.modeUpi}</SelectItem>
                <SelectItem value="bank">{labels.modeBank}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Button onClick={onSubmit} disabled={pending}>
              {pending ? labels.saving : labels.savePayment}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{labels.recentPayments}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{labels.date}</TableHead>
                <TableHead>{labels.retailer}</TableHead>
                <TableHead>{labels.amount}</TableHead>
                <TableHead>{labels.mode}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-slate-500">
                    {labels.noPayments}
                  </TableCell>
                </TableRow>
              ) : (
                payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{formatDate(p.createdAt)}</TableCell>
                    <TableCell>{p.retailerName}</TableCell>
                    <TableCell>{formatCurrency(p.amount)}</TableCell>
                    <TableCell className="uppercase">{p.mode}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
