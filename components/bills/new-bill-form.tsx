"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { createBillAction } from "@/lib/actions/bills";
import { formatCurrency } from "@/lib/utils";
import { bi, labels } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

type RetailerOption = { id: string; name: string; phone: string };
type ProductOption = {
  id: string;
  name: string;
  unit: string;
  todayPrice: number | null;
};

type LineItem = {
  key: string;
  productId: string;
  productName: string;
  unit: string;
  price: number;
  quantity: number;
};

type Props = {
  retailers: RetailerOption[];
  products: ProductOption[];
  defaultRetailerId?: string;
};

export function NewBillForm({
  retailers,
  products,
  defaultRetailerId,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [retailerId, setRetailerId] = useState(defaultRetailerId || "");
  const [items, setItems] = useState<LineItem[]>([]);
  const [paidAmount, setPaidAmount] = useState("0");
  const [paymentMode, setPaymentMode] = useState<"cash" | "upi" | "bank">(
    "cash"
  );
  const [note, setNote] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");

  const grandTotal = useMemo(
    () => items.reduce((s, i) => s + i.price * i.quantity, 0),
    [items]
  );

  const addProduct = () => {
    const product = products.find((p) => p.id === selectedProductId);
    if (!product) {
      toast.error(labels.selectProduct);
      return;
    }
    if (product.todayPrice === null) {
      toast.error(labels.priceNotSetToast);
      return;
    }
    setItems((prev) => [
      ...prev,
      {
        key: `${product.id}-${Date.now()}`,
        productId: product.id,
        productName: product.name,
        unit: product.unit,
        price: product.todayPrice!,
        quantity: 1,
      },
    ]);
    setSelectedProductId("");
  };

  const updateItem = (
    key: string,
    field: "quantity" | "price",
    value: number
  ) => {
    setItems((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, [field]: value } : item
      )
    );
  };

  const removeItem = (key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  };

  const setFullCash = () => setPaidAmount(String(grandTotal));
  const setFullCredit = () => setPaidAmount("0");

  const onSubmit = () => {
    if (!retailerId) {
      toast.error(labels.selectRetailer);
      return;
    }
    if (items.length === 0) {
      toast.error(labels.addAtLeastOneItem);
      return;
    }

    startTransition(async () => {
      const result = await createBillAction({
        retailerId,
        paidAmount: parseFloat(paidAmount || "0"),
        paymentMode,
        note: note || null,
        items: items.map((i) => ({
          productId: i.productId,
          productName: i.productName,
          price: i.price,
          quantity: i.quantity,
          unit: i.unit,
          total: Number((i.price * i.quantity).toFixed(2)),
        })),
      });

      if (!result.success) {
        toast.error(result.error);
        return;
      }
      const billNo = (result.data as { billNo: string }).billNo;
      toast.success(bi(`बिल ${billNo} बन गया`, `Bill ${billNo} created`));
      router.push(`/bills/${(result.data as { id: string }).id}`);
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{labels.newBill}</h1>
        <p className="text-sm text-slate-500">{labels.newBillSubtitle}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{labels.retailer}</CardTitle>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{labels.items}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Select
              value={selectedProductId}
              onValueChange={setSelectedProductId}
            >
              <SelectTrigger className="sm:flex-1">
                <SelectValue placeholder={labels.selectProduct} />
              </SelectTrigger>
              <SelectContent>
                {products.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}{" "}
                    {p.todayPrice !== null
                      ? `(₹${p.todayPrice}/${p.unit})`
                      : labels.noPriceSet}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="button" onClick={addProduct}>
              <Plus className="mr-2 h-4 w-4" />
              {labels.add}
            </Button>
          </div>

          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.key}
                className="grid gap-2 rounded-md border p-3 sm:grid-cols-5"
              >
                <div className="sm:col-span-2">
                  <p className="font-medium">{item.productName}</p>
                  <p className="text-xs text-slate-500">{item.unit}</p>
                </div>
                <div>
                  <Label className="text-xs">{labels.price}</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.price}
                    onChange={(e) =>
                      updateItem(item.key, "price", parseFloat(e.target.value) || 0)
                    }
                  />
                </div>
                <div>
                  <Label className="text-xs">{labels.quantity}</Label>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(
                        item.key,
                        "quantity",
                        parseFloat(e.target.value) || 0
                      )
                    }
                  />
                </div>
                <div className="flex items-end justify-between gap-2">
                  <p className="font-semibold">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeItem(item.key)}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{labels.payment}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xl font-bold">
            {labels.total}: {formatCurrency(grandTotal)}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={setFullCash}>
              {labels.fullCash}
            </Button>
            <Button type="button" variant="outline" onClick={setFullCredit}>
              {labels.fullCredit}
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>{labels.paidAmount}</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
              />
              <p className="text-sm text-slate-500">
                {labels.due}:{" "}
                {formatCurrency(
                  Math.max(grandTotal - (parseFloat(paidAmount) || 0), 0)
                )}
              </p>
            </div>
            <div className="space-y-2">
              <Label>{labels.paymentMode}</Label>
              <Select
                value={paymentMode}
                onValueChange={(v) =>
                  setPaymentMode(v as "cash" | "upi" | "bank")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">{labels.modeCash}</SelectItem>
                  <SelectItem value="upi">{labels.modeUpi}</SelectItem>
                  <SelectItem value="bank">{labels.modeBank}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>{labels.note}</Label>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <Button onClick={onSubmit} disabled={pending} className="w-full sm:w-auto">
            {pending ? labels.creatingBill : labels.createBill}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
