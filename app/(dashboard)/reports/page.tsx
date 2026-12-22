import { requireWholesalerId } from "@/lib/auth";
import {
  getMonthlySalesReport,
  getRetailerDuesReport,
} from "@/lib/services/reports";
import { ReportsClient } from "@/components/reports/reports-client";

type Props = {
  searchParams: { month?: string; year?: string };
};

export default async function ReportsPage({ searchParams }: Props) {
  const wholesalerId = await requireWholesalerId();
  const now = new Date();
  const month = Number(searchParams.month) || now.getMonth() + 1;
  const year = Number(searchParams.year) || now.getFullYear();

  const [sales, dues] = await Promise.all([
    getMonthlySalesReport(wholesalerId, month, year),
    getRetailerDuesReport(wholesalerId),
  ]);

  return (
    <ReportsClient
      month={month}
      year={year}
      salesSummary={sales.summary}
      salesRows={sales.rows}
      duesRows={dues}
    />
  );
}
