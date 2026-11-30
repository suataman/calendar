import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { CalendarLegend, MonthAgenda, MonthGrid } from "@/components/calendar/month-calendar";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  buildMonthGrid,
  groupByDay,
  monthLabel,
  monthRange,
  parseMonthParam,
  shiftMonth,
  toMonthParam,
} from "@/lib/calendar";
import { buildCalendarItems } from "@/lib/calendar-items";
import { loadCalendarData } from "@/lib/db/calendar";

async function Calendar({ searchParams }: Pick<PageProps<"/takvim">, "searchParams">) {
  await connection(); // "today" must be per request
  const now = new Date();
  const { ay } = await searchParams;
  const month = parseMonthParam(typeof ay === "string" ? ay : undefined, now);
  const { start, end } = monthRange(month);
  const { applications, events } = await loadCalendarData(start, end);
  const items = buildCalendarItems(applications, events, now).filter((i) => i.date >= start && i.date < end);
  const weeks = buildMonthGrid(month, now);
  const itemsByDay = groupByDay(items);
  const href = (delta: number) => `/takvim?ay=${toMonthParam(shiftMonth(month, delta))}`;

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">{monthLabel(month)}</h2>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm" asChild>
            <Link href={href(-1)} aria-label="Önceki ay">
              <ChevronLeft className="size-4" />
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/takvim">Bugün</Link>
          </Button>
          <Button variant="outline" size="icon-sm" asChild>
            <Link href={href(1)} aria-label="Sonraki ay">
              <ChevronRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
      <MonthGrid weeks={weeks} itemsByDay={itemsByDay} />
      <MonthAgenda weeks={weeks} itemsByDay={itemsByDay} />
      <CalendarLegend />
    </>
  );
}

export default function CalendarPage({ searchParams }: PageProps<"/takvim">) {
  return (
    <>
      <PageHeader title="Takvim" description="Son başvuru tarihleri, etkinlikler, mülakatlar ve takip günleri." />
      <Suspense fallback={<Skeleton className="h-[36rem] w-full" />}>
        <Calendar searchParams={searchParams} />
      </Suspense>
    </>
  );
}
