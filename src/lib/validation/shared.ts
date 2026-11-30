import { z } from "zod";
import { parseDateInput, parseDateTimeInput } from "@/lib/dates";

/** Form fields arrive as strings; blank means "not provided". */
function emptyToUndefined(value: unknown): unknown {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

export function requiredText(message: string, max = 200) {
  return z.preprocess(
    (v) => emptyToUndefined(v) ?? "",
    z.string().min(1, message).max(max, `En fazla ${max} karakter olabilir`),
  );
}

export function optionalText(max = 2000) {
  return z.preprocess(
    emptyToUndefined,
    z.string().max(max, `En fazla ${max} karakter olabilir`).optional(),
  );
}

export const optionalUrl = z.preprocess(
  emptyToUndefined,
  z.url({ protocol: /^https?$/, error: "Geçerli bir bağlantı gir (https://...)" }).optional(),
);

function dateFrom(parse: (value: string) => Date | null, message: string) {
  return z.string().transform((value, ctx) => {
    const date = parse(value);
    if (!date) {
      ctx.addIssue({ code: "custom", message });
      return z.NEVER;
    }
    return date;
  });
}

export const optionalDate = z.preprocess(
  emptyToUndefined,
  dateFrom(parseDateInput, "Geçerli bir tarih gir").optional(),
);

export function requiredDate(message: string) {
  return z.preprocess(
    (v) => emptyToUndefined(v) ?? "",
    z.string().min(1, message).pipe(dateFrom(parseDateInput, "Geçerli bir tarih gir")),
  );
}

export const optionalDateTime = z.preprocess(
  emptyToUndefined,
  dateFrom(parseDateTimeInput, "Geçerli bir tarih ve saat gir").optional(),
);

/** HTML checkboxes send "on" when checked and nothing when unchecked. */
export const checkbox = z.preprocess(
  (v) => v === true || v === "on" || v === "true",
  z.boolean(),
);

export function enumField<T extends Record<string, string>>(values: T, message: string) {
  return z.enum(values, { error: message });
}
