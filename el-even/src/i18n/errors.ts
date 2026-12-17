import type { AppError, ErrorCode } from "@/lib/errors";
import { fmt, type Formatters } from "./format";

/** Says an error in the reader's language. */
export function tError(errors: Record<ErrorCode, string>, error: AppError, f: Pick<Formatters, "money">): string {
  const params: Record<string, string | number> = { ...error.params };
  if (typeof params.amount === "number") params.amount = f.money(params.amount);
  if (error.cause) params.reason = tError(errors, error.cause, f);
  return fmt(errors[error.code], params);
}
