"use server";

import { labels } from "@/lib/i18n";

import { revalidatePath } from "next/cache";
import { requireWholesalerId } from "@/lib/auth";
import { bulkPriceSchema } from "@/lib/validators";
import { bulkUpsertPrices } from "@/lib/services/pricing";
import { fail, mapError, ok, type ActionResult } from "@/lib/actions/helpers";

export async function savePricesAction(raw: unknown): Promise<ActionResult> {
  try {
    const wholesalerId = await requireWholesalerId();
    const parsed = bulkPriceSchema.safeParse(raw);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || labels.invalidData);
    }
    const date = parsed.data.date
      ? new Date(parsed.data.date)
      : new Date();
    const result = await bulkUpsertPrices(
      wholesalerId,
      parsed.data.prices,
      date
    );
    revalidatePath("/prices");
    revalidatePath("/dashboard");
    return ok(result);
  } catch (e) {
    return mapError(e);
  }
}
