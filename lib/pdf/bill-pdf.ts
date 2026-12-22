import "regenerator-runtime/runtime";
import { readFile } from "fs/promises";
import path from "path";
import { PDFDocument, PDFFont, PDFPage, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { formatSaleQuantity, type BillItem } from "@/lib/billing";
import { formatCurrency, formatDate, paymentStatusLabel } from "@/lib/utils";

type PdfBill = {
  billNo: string;
  createdAt: Date;
  totalAmount: unknown;
  paidAmount: unknown;
  dueAmount: unknown;
  paymentStatus: string;
  note?: string | null;
  items: unknown;
  retailer: { name: string; phone: string };
};

type Fonts = {
  latin: PDFFont;
  latinBold: PDFFont;
  hindi: PDFFont;
  hindiBold: PDFFont;
};

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;
const MARGIN_X = 48;
const MARGIN_BOTTOM = 48;

function isDevanagari(char: string): boolean {
  const code = char.codePointAt(0) || 0;
  return code >= 0x0900 && code <= 0x097f;
}

function fontFor(char: string, fonts: Fonts, bold: boolean): PDFFont {
  if (isDevanagari(char)) return bold ? fonts.hindiBold : fonts.hindi;
  return bold ? fonts.latinBold : fonts.latin;
}

function splitRuns(text: string, fonts: Fonts, bold: boolean) {
  const runs: { text: string; font: PDFFont }[] = [];
  for (const char of text) {
    const font = fontFor(char, fonts, bold);
    const last = runs[runs.length - 1];
    if (last && last.font === font) {
      last.text += char;
    } else {
      runs.push({ text: char, font });
    }
  }
  return runs;
}

function measureText(
  text: string,
  size: number,
  fonts: Fonts,
  bold = false
): number {
  return splitRuns(text, fonts, bold).reduce(
    (width, run) => width + run.font.widthOfTextAtSize(run.text, size),
    0
  );
}

function wrapText(
  text: string,
  maxWidth: number,
  size: number,
  fonts: Fonts,
  bold = false
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];

  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (measureText(next, size, fonts, bold) <= maxWidth) {
      current = next;
      continue;
    }
    if (current) lines.push(current);
    if (measureText(word, size, fonts, bold) <= maxWidth) {
      current = word;
      continue;
    }
    let chunk = "";
    for (const char of word) {
      const trial = chunk + char;
      if (chunk && measureText(trial, size, fonts, bold) > maxWidth) {
        lines.push(chunk);
        chunk = char;
      } else {
        chunk = trial;
      }
    }
    current = chunk;
  }

  if (current) lines.push(current);
  return lines;
}

async function loadFonts(pdfDoc: PDFDocument): Promise<Fonts> {
  pdfDoc.registerFontkit(fontkit);
  const dir = path.join(process.cwd(), "lib", "fonts");
  const [latin, latinBold, hindi, hindiBold] = await Promise.all([
    readFile(path.join(dir, "NotoSans-Regular.ttf")),
    readFile(path.join(dir, "NotoSans-Bold.ttf")),
    readFile(path.join(dir, "NotoSansDevanagari-Regular.ttf")),
    readFile(path.join(dir, "NotoSansDevanagari-Bold.ttf")),
  ]);

  return {
    latin: await pdfDoc.embedFont(latin, { subset: true }),
    latinBold: await pdfDoc.embedFont(latinBold, { subset: true }),
    hindi: await pdfDoc.embedFont(hindi, { subset: true }),
    hindiBold: await pdfDoc.embedFont(hindiBold, { subset: true }),
  };
}

class PdfWriter {
  private y = PAGE_HEIGHT - 48;

  constructor(
    private pdfDoc: PDFDocument,
    private fonts: Fonts,
    private page: PDFPage
  ) {}

  private ensureSpace(needed: number) {
    if (this.y - needed >= MARGIN_BOTTOM) return;
    this.page = this.pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    this.y = PAGE_HEIGHT - 48;
  }

  draw(
    text: string,
    options: { size?: number; bold?: boolean; x?: number; color?: ReturnType<typeof rgb> } = {}
  ) {
    const size = options.size ?? 11;
    const bold = options.bold ?? false;
    const x = options.x ?? MARGIN_X;
    const maxWidth = PAGE_WIDTH - MARGIN_X - x;
    const lines = wrapText(String(text ?? ""), maxWidth, size, this.fonts, bold);

    for (const line of lines) {
      this.ensureSpace(size + 8);
      let cursor = x;
      for (const run of splitRuns(line, this.fonts, bold)) {
        this.page.drawText(run.text, {
          x: cursor,
          y: this.y,
          size,
          font: run.font,
          color: options.color ?? rgb(0.12, 0.12, 0.12),
        });
        cursor += run.font.widthOfTextAtSize(run.text, size);
      }
      this.y -= size + 8;
    }
  }

  gap(amount = 8) {
    this.y -= amount;
  }

  line() {
    this.ensureSpace(12);
    this.page.drawLine({
      start: { x: MARGIN_X, y: this.y },
      end: { x: PAGE_WIDTH - MARGIN_X, y: this.y },
      thickness: 0.8,
      color: rgb(0.75, 0.75, 0.75),
    });
    this.y -= 14;
  }
}

export async function buildBillPdf(
  bill: PdfBill,
  shopName: string
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const fonts = await loadFonts(pdfDoc);
  const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const writer = new PdfWriter(pdfDoc, fonts, page);

  writer.draw(shopName || "Mandi Wholesaler", { size: 16, bold: true });
  writer.draw(`Bill No: ${bill.billNo}`, { size: 12, bold: true });
  writer.draw(`Date: ${formatDate(bill.createdAt)}`);
  writer.draw(`Retailer: ${bill.retailer.name} (${bill.retailer.phone})`);
  writer.gap(4);
  writer.line();
  writer.draw("Items", { size: 12, bold: true });

  const items = (bill.items as BillItem[]) || [];
  items.forEach((item, index) => {
    const qty = formatSaleQuantity(item);
    writer.draw(`${index + 1}. ${item.productName}`, { bold: true });
    writer.draw(
      `${qty}  x  ${formatCurrency(item.price)} / ${item.unit}  =  ${formatCurrency(item.total)}`
    );
    writer.gap(2);
  });

  writer.line();
  writer.draw(`Total: ${formatCurrency(Number(bill.totalAmount))}`, {
    size: 12,
    bold: true,
  });
  writer.draw(`Paid: ${formatCurrency(Number(bill.paidAmount))}`);
  writer.draw(`Due: ${formatCurrency(Number(bill.dueAmount))}`, {
    size: 12,
    bold: true,
  });
  writer.draw(`Status: ${paymentStatusLabel(bill.paymentStatus)}`);

  if (bill.note) {
    writer.gap(4);
    writer.draw(`Note: ${bill.note}`);
  }

  return pdfDoc.save();
}
