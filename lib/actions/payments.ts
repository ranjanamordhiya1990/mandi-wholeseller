"use server";

import { labels } from "@/lib/i18n";

import { revalidatePath } from "next/cache";
import { requireWholesalerId } from "@/lib/auth";
import { paymentSchema } from "@/lib/validators";
import { recordPayment } from "@/lib/services/payments";
import { fail, mapError, ok, type ActionResult } from "@/lib/actions/helpers";

export async function recordPaymentAction(
  raw: unknown
): Promise<ActionResult> {
  try {
    const wholesalerId = await requireWholesalerId();
    const parsed = paymentSchema.safeParse(raw);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || labels.invalidData);
    }
    const payment = await recordPayment(wholesalerId, parsed.data);
    revalidatePath("/payments");
    revalidatePath("/ledger");
    revalidatePath("/dashboard");
    revalidatePath("/bills");
    revalidatePath(`/retailers/${parsed.data.retailerId}`);
    return ok(payment);
  } catch (e) {
    return mapError(e);
  }
}
