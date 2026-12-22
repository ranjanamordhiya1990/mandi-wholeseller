import Link from "next/link";
import {
  IndianRupee,
  FilePlus2,
  Wallet,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { requireWholesalerId } from "@/lib/auth";
import { getDashboardData } from "@/lib/services/dashboard";
import { formatCurrency } from "@/lib/utils";
import { labels } from "@/lib/i18n";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SalesChart } from "@/components/dashboard/sales-chart";

export default async function DashboardPage() {
  const wholesalerId = await requireWholesalerId();
  const data = await getDashboardData(wholesalerId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{labels.dashboard}</h1>
        <p className="text-sm text-slate-500">{labels.dashboardSubtitle}</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/prices">
            <IndianRupee className="mr-2 h-4 w-4" />
            {labels.updatePrices}
          </Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/bills/new">
            <FilePlus2 className="mr-2 h-4 w-4" />
            {labels.newBill}
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/payments">
            <Wallet className="mr-2 h-4 w-4" />
            {labels.receivePayment}
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{labels.todaySales}</CardDescription>
            <CardTitle className="text-2xl">
              {formatCurrency(data.todaySales.total)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            {labels.cash}: {formatCurrency(data.todaySales.cash)} ·{" "}
            {labels.credit}: {formatCurrency(data.todaySales.credit)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <AlertCircle className="h-3.5 w-3.5" />
              {labels.totalOutstanding}
            </CardDescription>
            <CardTitle className="text-2xl text-amber-700">
              {formatCurrency(data.totalOutstanding)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-600">
            {labels.allRetailersDue}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" />
              {labels.topProductsToday}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.topProducts.length === 0 ? (
              <p className="text-sm text-slate-500">{labels.noSalesToday}</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {data.topProducts.map((p) => (
                  <li key={p.name} className="flex justify-between">
                    <span>{p.name}</span>
                    <span className="font-medium">
                      {formatCurrency(p.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{labels.last7DaysSales}</CardTitle>
        </CardHeader>
        <CardContent>
          <SalesChart data={data.salesChart} />
        </CardContent>
      </Card>
    </div>
  );
}
