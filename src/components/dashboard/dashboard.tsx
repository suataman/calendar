import { BellRing, CalendarClock, CheckCircle2, Percent, Send } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { FollowUpBadge } from "@/components/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatDateTime, istanbulDayDiff } from "@/lib/dates";
import { CHANNEL_LABELS } from "@/lib/labels";
import type { ChannelRate, Rate, UpcomingItem, UpcomingKind } from "@/lib/stats";

export function formatRate(rate: number | null): string {
  return rate === null ? "—" : `%${Math.round(rate * 100)}`;
}

function StatCard({
  title,
  value,
  hint,
  icon: Icon,
}: {
  title: string;
  value: string;
  hint: string;
  icon: typeof Send;
}) {
  return (
    <Card className="gap-2 py-4">
      <CardHeader className="flex flex-row items-center justify-between px-4">
        <CardDescription>{title}</CardDescription>
        <Icon className="size-4 text-muted-foreground" aria-hidden />
      </CardHeader>
      <CardContent className="px-4">
        <p className="text-3xl font-semibold tabular-nums">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

export function StatCards({ overall, followUpCount }: { overall: Rate; followUpCount: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard title="Toplam başvuru" value={String(overall.total)} hint="Planlananlar hariç" icon={Send} />
      <StatCard title="Dönüş gelen" value={String(overall.responded)} hint="Test, mülakat, teklif veya red" icon={CheckCircle2} />
      <StatCard title="Dönüş oranı" value={formatRate(overall.rate)} hint="Dönüş gelen / toplam" icon={Percent} />
      <StatCard title="Takip bekleyen" value={String(followUpCount)} hint="14+ gündür ses yok" icon={BellRing} />
    </div>
  );
}

export function ChannelRates({ rates }: { rates: ChannelRate[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Kanal bazında dönüş oranı</CardTitle>
        <CardDescription>Hangi kanal gerçekten dönüş getiriyor?</CardDescription>
      </CardHeader>
      <CardContent>
        {rates.length === 0 ? (
          <p className="text-sm text-muted-foreground">Başvuru yaptıkça burada kanal karşılaştırması görünecek.</p>
        ) : (
          <ul className="grid gap-3">
            {rates.map((r) => (
              <li key={r.channel} className="grid gap-1">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium">{CHANNEL_LABELS[r.channel]}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {r.responded}/{r.total} · <span className="font-semibold text-foreground">{formatRate(r.rate)}</span>
                  </span>
                </div>
                <div
                  className="h-2 overflow-hidden rounded-full bg-muted"
                  role="meter"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round((r.rate ?? 0) * 100)}
                  aria-label={`${CHANNEL_LABELS[r.channel]} dönüş oranı`}
                >
                  <div className="h-full rounded-full bg-primary" style={{ width: `${(r.rate ?? 0) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

type FollowUpApp = { id: string; company: string; position: string; appliedAt: Date | null };

export function FollowUpList({ apps, now }: { apps: FollowUpApp[]; now: Date }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Takip zamanı gelenler</CardTitle>
        <CardDescription>Başvurunun üzerinden 14+ gün geçti ve henüz haber yok.</CardDescription>
      </CardHeader>
      <CardContent>
        {apps.length === 0 ? (
          <p className="text-sm text-muted-foreground">Şu an takip bekleyen başvuru yok. 🎉</p>
        ) : (
          <ul className="divide-y">
            {apps.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/basvurular/${a.id}/duzenle`}
                  className="-mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-2.5 hover:bg-accent"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{a.company}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {a.position} · {a.appliedAt && `${istanbulDayDiff(now, a.appliedAt)} gün önce başvuruldu`}
                    </p>
                  </div>
                  <FollowUpBadge />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export const UPCOMING_KIND_LABELS: Record<UpcomingKind, string> = {
  APPLICATION_DEADLINE: "Son başvuru",
  INTERVIEW: "Mülakat",
  EVENT: "Etkinlik",
  EVENT_DEADLINE: "Etkinlik son başvuru",
};

export const UPCOMING_KIND_CLASSES: Record<UpcomingKind, string> = {
  APPLICATION_DEADLINE: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  INTERVIEW: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  EVENT: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  EVENT_DEADLINE: "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
};

function daysLeftLabel(days: number): string {
  if (days === 0) return "Bugün";
  if (days === 1) return "Yarın";
  return `${days} gün kaldı`;
}

function itemHref(item: UpcomingItem): string {
  return item.kind === "EVENT" || item.kind === "EVENT_DEADLINE"
    ? `/etkinlikler/${item.id}/duzenle`
    : `/basvurular/${item.id}/duzenle`;
}

export function UpcomingList({ items }: { items: UpcomingItem[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Önümüzdeki 14 gün</CardTitle>
        <CardDescription>Son başvuru tarihleri, mülakatlar ve etkinlikler.</CardDescription>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <EmptyState icon={CalendarClock} title="Takvim boş" description="Önümüzdeki 14 günde tarih yok." />
        ) : (
          <ul className="divide-y">
            {items.map((item) => (
              <li key={`${item.kind}-${item.id}`}>
                <Link
                  href={itemHref(item)}
                  className="-mx-2 flex items-center gap-3 rounded-md px-2 py-2.5 hover:bg-accent"
                >
                  <div className="w-16 shrink-0 text-center">
                    <p className={item.daysLeft <= 2 ? "text-sm font-semibold text-destructive" : "text-sm font-semibold"}>
                      {daysLeftLabel(item.daysLeft)}
                    </p>
                    <p className="text-xs text-muted-foreground tabular-nums">{formatDate(item.date)}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{item.title}</p>
                    <span
                      className={`mt-0.5 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${UPCOMING_KIND_CLASSES[item.kind]}`}
                    >
                      {UPCOMING_KIND_LABELS[item.kind]}
                      {item.kind === "INTERVIEW" && ` · ${formatDateTime(item.date).slice(11)}`}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
