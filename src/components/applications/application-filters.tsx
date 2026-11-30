"use client";

import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { APPLICATION_STATUS_OPTIONS, CHANNEL_OPTIONS, type Option, TRACK_OPTIONS } from "@/lib/labels";

const ALL = "ALL"; // Radix Select cannot use "" as an item value.

const SORT_OPTIONS: Option<string>[] = [
  { value: "createdAt:desc", label: "En yeni eklenen" },
  { value: "deadline:asc", label: "Son başvuru (yakın → uzak)" },
  { value: "deadline:desc", label: "Son başvuru (uzak → yakın)" },
  { value: "appliedAt:desc", label: "Başvuru tarihi (yeni → eski)" },
  { value: "appliedAt:asc", label: "Başvuru tarihi (eski → yeni)" },
];

function FilterSelect({
  label,
  value,
  options,
  onChange,
  allLabel,
}: {
  label: string;
  value: string;
  options: Option<string>[];
  onChange: (value: string) => void;
  allLabel?: string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="w-full sm:w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {allLabel && <SelectItem value={ALL}>{allLabel}</SelectItem>}
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function ApplicationFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  function update(changes: Record<string, string | undefined>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (!value || value === ALL) next.delete(key);
      else next.set(key, value);
    }
    const query = next.toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  }

  const sort = `${params.get("sirala") ?? "createdAt"}:${params.get("yon") ?? "desc"}`;
  const hasFilters = ["durum", "kulvar", "kanal", "q"].some((k) => params.has(k));

  return (
    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center" aria-busy={pending}>
      <form
        className="relative w-full sm:w-64"
        onSubmit={(e) => {
          e.preventDefault();
          update({ q: String(new FormData(e.currentTarget).get("q") ?? "").trim() });
        }}
      >
        <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          key={params.get("q") ?? ""}
          name="q"
          type="search"
          placeholder="Şirket veya pozisyon ara…"
          defaultValue={params.get("q") ?? ""}
          className="pl-8"
          aria-label="Ara"
        />
      </form>
      <FilterSelect
        label="Durum"
        value={params.get("durum") ?? ALL}
        options={APPLICATION_STATUS_OPTIONS}
        allLabel="Tüm durumlar"
        onChange={(v) => update({ durum: v })}
      />
      <FilterSelect
        label="Kulvar"
        value={params.get("kulvar") ?? ALL}
        options={TRACK_OPTIONS}
        allLabel="Tüm kulvarlar"
        onChange={(v) => update({ kulvar: v })}
      />
      <FilterSelect
        label="Kanal"
        value={params.get("kanal") ?? ALL}
        options={CHANNEL_OPTIONS}
        allLabel="Tüm kanallar"
        onChange={(v) => update({ kanal: v })}
      />
      <FilterSelect
        label="Sıralama"
        value={sort}
        options={SORT_OPTIONS}
        onChange={(v) => {
          const [sirala, yon] = v.split(":");
          update({ sirala: sirala === "createdAt" ? undefined : sirala, yon: yon === "desc" && sirala === "createdAt" ? undefined : yon });
        }}
      />
      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={() => update({ durum: undefined, kulvar: undefined, kanal: undefined, q: undefined })}>
          <X className="size-4" /> Filtreleri temizle
        </Button>
      )}
    </div>
  );
}
