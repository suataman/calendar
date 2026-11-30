"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Option } from "@/lib/labels";

/** shadcn Select that also submits through FormData via the `name` prop. */
export function EnumSelect<T extends string>({
  id,
  name,
  options,
  defaultValue,
  invalid,
}: {
  id: string;
  name: string;
  options: Option<T>[];
  defaultValue?: string;
  invalid?: boolean;
}) {
  return (
    <Select name={name} defaultValue={defaultValue}>
      <SelectTrigger id={id} className="w-full" aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
