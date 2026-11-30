import { PartyPopper, Plus } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { EventTable } from "@/components/events/event-table";
import { ListSkeleton } from "@/components/list-skeleton";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { istanbulDayDiff } from "@/lib/dates";
import { listEvents } from "@/lib/db/events";

function AddButton() {
  return (
    <Button asChild>
      <Link href="/etkinlikler/yeni">
        <Plus className="size-4" /> Yeni etkinlik
      </Link>
    </Button>
  );
}

async function EventList() {
  await connection(); // splitting by "today" must happen per request
  const events = await listEvents();
  if (events.length === 0) {
    return (
      <EmptyState
        icon={PartyPopper}
        title="Henüz etkinlik yok"
        description="Hackathon, bootcamp veya kariyer fuarı ekle."
        action={<AddButton />}
      />
    );
  }

  const now = new Date();
  const upcoming = events.filter((e) => istanbulDayDiff(e.date, now) >= 0);
  const past = events.filter((e) => istanbulDayDiff(e.date, now) < 0).reverse();

  return (
    <div className="grid gap-8">
      <section>
        <h2 className="mb-3 text-lg font-semibold">Yaklaşan ({upcoming.length})</h2>
        {upcoming.length > 0 ? (
          <EventTable events={upcoming} />
        ) : (
          <p className="text-sm text-muted-foreground">Yaklaşan etkinlik yok.</p>
        )}
      </section>
      {past.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Geçmiş ({past.length})</h2>
          <EventTable events={past} />
        </section>
      )}
    </div>
  );
}

export default function EventsPage() {
  return (
    <>
      <PageHeader title="Etkinlikler" description="Hackathon, bootcamp, meetup ve fuarlar." actions={<AddButton />} />
      <Suspense fallback={<ListSkeleton />}>
        <EventList />
      </Suspense>
    </>
  );
}
