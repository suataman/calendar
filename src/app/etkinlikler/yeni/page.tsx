import { EventForm } from "@/components/events/event-form";
import { PageHeader } from "@/components/page-header";

export default function NewEventPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Yeni etkinlik" description="Yıldızlı alanlar zorunludur." />
      <EventForm />
    </div>
  );
}
