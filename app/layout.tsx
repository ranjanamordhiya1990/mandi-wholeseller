import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "मंडी होलसेलर / Mandi Wholesaler",
  description:
    "सबजी मंडी होलसेल बिलिंग, कीमत और बकाया प्रबंधन / Sabji mandi wholesaler billing, prices, and dues management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hi">
      <body className="font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
