"use client";

import { Download, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { labels } from "@/lib/i18n";

type BillActionsProps = {
  billId: string;
  billNo: string;
  retailerName: string;
  retailerPhone: string;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  createdAt: string;
  shopName?: string | null;
};

export function BillActions({
  billId,
  billNo,
  retailerName,
  retailerPhone,
  totalAmount,
  paidAmount,
  dueAmount,
  createdAt,
  shopName,
}: BillActionsProps) {
  const message = encodeURIComponent(
    [
      shopName ? `*${shopName}*` : `*${labels.appName}*`,
      `${labels.billNo}: ${billNo}`,
      `${labels.date}: ${formatDate(createdAt)}`,
      `${labels.retailer}: ${retailerName}`,
      `${labels.total}: ${formatCurrency(totalAmount)}`,
      `${labels.paid}: ${formatCurrency(paidAmount)}`,
      `${labels.due}: ${formatCurrency(dueAmount)}`,
      "",
      labels.thanks,
    ].join("\n")
  );

  const phone = retailerPhone.replace(/\D/g, "");
  const waUrl = `https://wa.me/91${phone.slice(-10)}?text=${message}`;

  return (
    <div className="flex flex-wrap gap-2">
      <Button asChild variant="outline">
        <a href={`/api/bills/${billId}/pdf`} target="_blank" rel="noreferrer">
          <Download className="mr-2 h-4 w-4" />
          {labels.downloadPdf}
        </a>
      </Button>
      <Button asChild>
        <a href={waUrl} target="_blank" rel="noreferrer">
          <MessageCircle className="mr-2 h-4 w-4" />
          {labels.shareWhatsapp}
        </a>
      </Button>
    </div>
  );
}
