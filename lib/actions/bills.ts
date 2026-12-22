"use server";

import { labels } from "@/lib/i18n";

import { revalidatePath } from "next/cache";
import { requireWholesalerId } from "@/lib/auth";
import { createBillSchema } from "@/lib/validators";
import { createBill } from "@/lib/services/billing";
import { fail, mapError, ok, type ActionResult } from "@/lib/actions/helpers";

export async function createBillAction(raw: unknown): Promise<ActionResult> {
  try {
    const wholesalerId = await requireWholesalerId();
    const parsed = createBillSchema.safeParse(raw);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || labels.invalidData);
    }

    const items = parsed.data.items.map((item) => ({
      ...item,
      total: Number((item.price * item.quantity).toFixed(2)),
    }));

    const bill = await createBill(wholesalerId, {
      ...parsed.data,
      items,
    });

    revalidatePath("/bills");
    revalidatePath("/dashboard");
    revalidatePath("/ledger");
    revalidatePath(`/retailers/${parsed.data.retailerId}`);
    return ok({ id: bill.id, billNo: bill.billNo });
  } catch (e) {
    return mapError(e);
  }
}
