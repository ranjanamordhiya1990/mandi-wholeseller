export type SaleMode = "unit" | "box";

export type BillItem = {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  unit: string;
  total: number;
  saleMode?: SaleMode | string;
  boxCount?: number | null;
  qtyPerBox?: number | null;
};

export function roundQty(value: number): number {
  return Number((Number(value) || 0).toFixed(3));
}

export function roundMoney(value: number): number {
  return Number((Number(value) || 0).toFixed(2));
}

export function isBoxSale(item: {
  saleMode?: string | null;
  boxCount?: number | null;
  qtyPerBox?: number | null;
}): boolean {
  return (
    item.saleMode === "box" &&
    Number(item.boxCount) > 0 &&
    Number(item.qtyPerBox) > 0
  );
}

export function computeLineQuantity(item: {
  saleMode?: string | null;
  quantity?: number | null;
  boxCount?: number | null;
  qtyPerBox?: number | null;
}): number {
  if (item.saleMode === "box") {
    return roundQty(Number(item.boxCount || 0) * Number(item.qtyPerBox || 0));
  }
  return roundQty(Number(item.quantity || 0));
}

export function computeLineTotal(price: number, quantity: number): number {
  return roundMoney(Number(price || 0) * Number(quantity || 0));
}

export function formatSaleQuantity(item: BillItem): string {
  const unit = item.unit || "";
  if (isBoxSale(item)) {
    const boxes = Number(item.boxCount);
    const perBox = Number(item.qtyPerBox);
    const totalQty = computeLineQuantity(item);
    return `${boxes} box × ${perBox} ${unit} = ${totalQty} ${unit}`;
  }
  return `${item.quantity} ${unit}`.trim();
}

export function normalizeBillItem<T extends BillItem>(item: T): T {
  const saleMode: SaleMode = item.saleMode === "box" ? "box" : "unit";
  const boxCount = saleMode === "box" ? Number(item.boxCount) : null;
  const qtyPerBox = saleMode === "box" ? Number(item.qtyPerBox) : null;
  const quantity = computeLineQuantity({
    saleMode,
    quantity: item.quantity,
    boxCount,
    qtyPerBox,
  });
  const total = computeLineTotal(item.price, quantity);

  return {
    ...item,
    saleMode,
    boxCount,
    qtyPerBox,
    quantity,
    total,
  };
}
