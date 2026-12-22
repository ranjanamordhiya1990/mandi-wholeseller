const { PDFDocument, StandardFonts, rgb } = require("pdf-lib");

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

(async () => {
  console.log("formatted currency:", JSON.stringify(formatCurrency(1234.5)));
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const samples = [
    "Mandi Wholesaler",
    "शिव मंडी होलसेल",
    "टमाटर",
    formatCurrency(100),
    "भुगतान पूरा / Paid",
    "Rs. 100.00",
  ];
  for (const text of samples) {
    try {
      page.drawText(text, { x: 50, y: 800, size: 12, font, color: rgb(0, 0, 0) });
      console.log("OK:", JSON.stringify(text));
    } catch (e) {
      console.log("FAIL:", JSON.stringify(text), "-", e.message);
    }
  }
})();
