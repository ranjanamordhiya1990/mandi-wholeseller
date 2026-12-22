import { labels } from "@/lib/i18n";

export type ActionResult<T = unknown> =
  | { success: true; data: T }
  | { success: false; error: string };

export function ok<T>(data: T): ActionResult<T> {
  return { success: true, data };
}

export function fail(error: string): ActionResult<never> {
  return { success: false, error };
}

export function mapError(error: unknown): ActionResult<never> {
  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return fail(labels.pleaseLoginAgain);
    }
    if (error.message === "FORBIDDEN") {
      return fail(labels.forbidden);
    }
    if (error.message.includes("Unique constraint")) {
      return fail(labels.alreadyExists);
    }
  }
  console.error(error);
  return fail(labels.somethingWrong);
}
