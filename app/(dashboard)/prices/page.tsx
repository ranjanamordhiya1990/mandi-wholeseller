import { requireWholesalerId } from "@/lib/auth";
import {
  getProductPriceHistory,
  getTodayAndYesterdayPrices,
} from "@/lib/services/pricing";
import { PricesClient } from "@/components/prices/prices-client";
import { formatCurrency, formatDate } from "@/lib/utils";
import { labels } from "@/lib/i18n";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Props = {
  searchParams: { productId?: string };
};

export default async function PricesPage({ searchParams }: Props) {
  const wholesalerId = await requireWholesalerId();
  const rows = await getTodayAndYesterdayPrices(wholesalerId);

  let history: Awaited<ReturnType<typeof getProductPriceHistory>> = [];
  let historyProductName = "";
  if (searchParams.productId) {
    const product = rows.find((r) => r.id === searchParams.productId);
    if (product) {
      historyProductName = product.name;
      history = await getProductPriceHistory(
        wholesalerId,
        searchParams.productId
      );
    }
  }

  return (
    <div className="space-y-6">
      <PricesClient rows={rows} />

      {searchParams.productId && historyProductName && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {labels.priceHistory} — {historyProductName}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{labels.date}</TableHead>
                  <TableHead>{labels.price}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={2} className="text-slate-500">
                      {labels.noHistory}
                    </TableCell>
                  </TableRow>
                ) : (
                  history.map((h) => (
                    <TableRow key={h.id}>
                      <TableCell>{formatDate(h.date)}</TableCell>
                      <TableCell>{formatCurrency(Number(h.price))}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
