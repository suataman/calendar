import Link from "next/link";
import type { CalendarItem } from "@/lib/calendar-items";
import { type CalendarDay, WEEKDAY_NAMES } from "@/lib/calendar";
import { formatDate } from "@/lib/dates";
import { DATE_KIND_CLASSES, DATE_KIND_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

function Chip({ item }: { item: CalendarItem }) {
  return (
    <Link
      href={item.href}
      title={`${DATE_KIND_LABELS[item.kind]}: ${item.title}`}
      className={cn(
        "block truncate rounded px-1.5 py-0.5 text-xs font-medium hover:opacity-80",
        DATE_KIND_CLASSES[item.kind],
      )}
    >
      {item.title}
    </Link>
  );
}

const MAX_CHIPS = 3;

export function MonthGrid({ weeks, itemsByDay }: { weeks: CalendarDay[][]; itemsByDay: Map<string, CalendarItem[]> }) {
  return (
    <div className="hidden overflow-hidden rounded-lg border md:block">
      <div className="grid grid-cols-7 border-b bg-muted/50 text-center text-xs font-medium text-muted-foreground">
        {WEEKDAY_NAMES.map((d) => (
          <div key={d} className="py-2">
            {d}
          </div>
        ))}
      </div>
      {weeks.map((week) => (
        <div key={week[0].dayKey} className="grid grid-cols-7 border-b last:border-b-0">
          {week.map((day) => {
            const items = itemsByDay.get(day.dayKey) ?? [];
            return (
              <div
                key={day.dayKey}
                className={cn(
                  "flex min-h-28 flex-col gap-1 border-r p-1.5 last:border-r-0",
                  !day.inMonth && "bg-muted/30 text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex size-6 items-center justify-center self-end rounded-full text-xs tabular-nums",
                    day.isToday && "bg-primary font-semibold text-primary-foreground",
                  )}
                  aria-current={day.isToday ? "date" : undefined}
                >
                  {day.day}
                </span>
                {items.slice(0, MAX_CHIPS).map((item) => (
                  <Chip key={`${item.kind}-${item.id}`} item={item} />
                ))}
                {items.length > MAX_CHIPS && (
                  <details className="text-xs">
                    <summary className="cursor-pointer px-1.5 text-muted-foreground hover:text-foreground">
                      +{items.length - MAX_CHIPS} daha
                    </summary>
                    <div className="mt-1 flex flex-col gap-1">
                      {items.slice(MAX_CHIPS).map((item) => (
                        <Chip key={`${item.kind}-${item.id}`} item={item} />
                      ))}
                    </div>
                  </details>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** Small screens get a day-by-day agenda instead of a cramped grid. */
export function MonthAgenda({ weeks, itemsByDay }: { weeks: CalendarDay[][]; itemsByDay: Map<string, CalendarItem[]> }) {
  const days = weeks.flat().filter((d) => d.inMonth && itemsByDay.has(d.dayKey));
  if (days.length === 0) {
    return <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground md:hidden">Bu ay kayıtlı tarih yok.</p>;
  }
  return (
    <ol className="grid gap-3 md:hidden">
      {days.map((day) => {
        const items = itemsByDay.get(day.dayKey)!;
        return (
          <li key={day.dayKey} className="rounded-lg border p-3">
            <p className={cn("mb-2 text-sm font-semibold", day.isToday && "text-primary")}>
              {formatDate(items[0].date)} {day.isToday && "· Bugün"}
            </p>
            <ul className="grid gap-1.5">
              {items.map((item) => (
                <li key={`${item.kind}-${item.id}`}>
                  <Link href={item.href} className="flex items-center gap-2 text-sm">
                    <span className={cn("shrink-0 rounded px-1.5 py-0.5 text-xs font-medium", DATE_KIND_CLASSES[item.kind])}>
                      {DATE_KIND_LABELS[item.kind]}
                    </span>
                    <span className="truncate">{item.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}

export function CalendarLegend() {
  return (
    <ul className="mt-4 flex flex-wrap gap-2 text-xs" aria-label="Renk açıklamaları">
      {(Object.keys(DATE_KIND_LABELS) as (keyof typeof DATE_KIND_LABELS)[]).map((kind) => (
        <li key={kind} className={cn("rounded px-2 py-0.5 font-medium", DATE_KIND_CLASSES[kind])}>
          {DATE_KIND_LABELS[kind]}
        </li>
      ))}
    </ul>
  );
}
