"use server";

import { labels } from "@/lib/i18n";

import { revalidatePath } from "next/cache";
import { requireWholesalerId } from "@/lib/auth";
import { productSchema } from "@/lib/validators";
import {
  createProduct,
  softDeleteProduct,
  updateProduct,
} from "@/lib/services/products";
import { fail, mapError, ok, type ActionResult } from "@/lib/actions/helpers";

export async function createProductAction(
  raw: unknown
): Promise<ActionResult> {
  try {
    const wholesalerId = await requireWholesalerId();
    const parsed = productSchema.safeParse(raw);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || labels.invalidData);
    }
    const product = await createProduct(wholesalerId, parsed.data);
    revalidatePath("/products");
    revalidatePath("/prices");
    return ok(product);
  } catch (e) {
    return mapError(e);
  }
}

export async function updateProductAction(
  id: string,
  raw: unknown
): Promise<ActionResult> {
  try {
    const wholesalerId = await requireWholesalerId();
    const parsed = productSchema.partial().safeParse(raw);
    if (!parsed.success) {
      return fail(parsed.error.errors[0]?.message || labels.invalidData);
    }
    const product = await updateProduct(wholesalerId, id, parsed.data);
    revalidatePath("/products");
    revalidatePath("/prices");
    return ok(product);
  } catch (e) {
    return mapError(e);
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  try {
    const wholesalerId = await requireWholesalerId();
    await softDeleteProduct(wholesalerId, id);
    revalidatePath("/products");
    revalidatePath("/prices");
    return ok({ id });
  } catch (e) {
    return mapError(e);
  }
}
