import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getBill } from "@/lib/services/billing";
import { formatCurrency, formatDate } from "@/lib/utils";

type BillItem = {
  productName: string;
  price: number;
  quantity: number;
  unit: string;
  total: number;
};

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.wholesalerId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let bill;
  try {
    bill = await getBill(session.user.wholesalerId, params.id);
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  let y = 800;
  const draw = (text: string, size = 11, useBold = false) => {
    page.drawText(text, {
      x: 50,
      y,
      size,
      font: useBold ? bold : font,
      color: rgb(0.1, 0.1, 0.1),
    });
    y -= size + 8;
  };

  draw(session.user.shopName || session.user.name || "Mandi Wholesaler", 16, true);
  draw(`Bill No: ${bill.billNo}`, 12, true);
  draw(`Date: ${formatDate(bill.createdAt)}`);
  draw(`Retailer: ${bill.retailer.name} (${bill.retailer.phone})`);
  y -= 8;
  draw("Items:", 12, true);

  const items = (bill.items as BillItem[]) || [];
  for (const item of items) {
    draw(
      `${item.productName} | ${item.quantity} ${item.unit} x ${formatCurrency(item.price)} = ${formatCurrency(item.total)}`
    );
  }

  y -= 8;
  draw(`Total: ${formatCurrency(Number(bill.totalAmount))}`, 12, true);
  draw(`Paid: ${formatCurrency(Number(bill.paidAmount))}`);
  draw(`Due: ${formatCurrency(Number(bill.dueAmount))}`, 12, true);
  draw(`Status: ${bill.paymentStatus}`);

  if (bill.note) {
    y -= 8;
    draw(`Note: ${bill.note}`);
  }

  const bytes = await pdfDoc.save();

  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="bill-${bill.billNo}.pdf"`,
    },
  });
}
