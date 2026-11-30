import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteEventAction } from "@/app/etkinlikler/actions";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { EventForm } from "@/components/events/event-form";
import { ListSkeleton } from "@/components/list-skeleton";
import { PageHeader } from "@/components/page-header";
import { getEvent } from "@/lib/db/events";

async function EditEvent({ params }: Pick<PageProps<"/etkinlikler/[id]/duzenle">, "params">) {
  const { id } = await params;
  const event = await getEvent(id);
  if (!event) notFound();

  return (
    <>
      <PageHeader
        title="Etkinliği düzenle"
        description={event.name}
        actions={
          <ConfirmDeleteButton
            title="Etkinliği sil"
            description="Bu etkinlik kalıcı olarak silinecek."
            onConfirm={deleteEventAction.bind(null, event.id)}
            redirectTo="/etkinlikler"
          />
        }
      />
      <EventForm event={event} />
    </>
  );
}

export default function EditEventPage({ params }: PageProps<"/etkinlikler/[id]/duzenle">) {
  return (
    <div className="mx-auto max-w-3xl">
      <Suspense fallback={<ListSkeleton rows={6} />}>
        <EditEvent params={params} />
      </Suspense>
    </div>
  );
}
