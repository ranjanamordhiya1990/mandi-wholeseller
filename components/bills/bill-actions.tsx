"use client";

import { useState } from "react";
import { Download, MessageCircle } from "lucide-react";
import { toast } from "sonner";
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
  const [downloading, setDownloading] = useState(false);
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

  const downloadPdf = async () => {
    setDownloading(true);
    try {
      const res = await fetch(`/api/bills/${billId}/pdf`);
      if (!res.ok) {
        toast.error(labels.pdfFailed);
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `bill-${billNo}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      toast.error(labels.pdfFailed);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        variant="outline"
        onClick={downloadPdf}
        disabled={downloading}
      >
        <Download className="mr-2 h-4 w-4" />
        {downloading ? labels.downloadingPdf : labels.downloadPdf}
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
