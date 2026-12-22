"use server";

import { labels } from "@/lib/i18n";

import { revalidatePath } from "next/cache";
import { requireWholesalerId } from "@/lib/auth";
import { retailerSchema } from "@/lib/validators";
import {
  createRetailer,
  softDeleteRetailer,
  updateRetailer,
} from "@/lib/services/retailers";
import { fail, mapError, ok, type ActionResult } from "@/lib/actions/helpers";

export async function createRetailerAction(
  raw: unknown
): Promise<ActionResult> {
  try {
    const wholesalerId = await requireWholesalerId();
    const parsed = retailerSchema.safeParse(raw);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || labels.invalidData);
    }
    const retailer = await createRetailer(wholesalerId, parsed.data);
    revalidatePath("/retailers");
    return ok(retailer);
  } catch (e) {
    return mapError(e);
  }
}

export async function updateRetailerAction(
  id: string,
  raw: unknown
): Promise<ActionResult> {
  try {
    const wholesalerId = await requireWholesalerId();
    const parsed = retailerSchema.partial().safeParse(raw);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || labels.invalidData);
    }
    const retailer = await updateRetailer(wholesalerId, id, parsed.data);
    revalidatePath("/retailers");
    revalidatePath(`/retailers/${id}`);
    return ok(retailer);
  } catch (e) {
    return mapError(e);
  }
}

export async function deleteRetailerAction(id: string): Promise<ActionResult> {
  try {
    const wholesalerId = await requireWholesalerId();
    await softDeleteRetailer(wholesalerId, id);
    revalidatePath("/retailers");
    return ok({ id });
  } catch (e) {
    return mapError(e);
  }
}
