"use client";

import type { Event } from "@prisma/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { saveEventAction } from "@/app/etkinlikler/actions";
import { EnumSelect } from "@/components/enum-select";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toDateInputValue } from "@/lib/dates";
import { initialFormState } from "@/lib/form-state";
import { EVENT_STATUS_OPTIONS, EVENT_TYPE_OPTIONS } from "@/lib/labels";

function toFormValues(event?: Event): Record<string, string> {
  if (!event) return { type: "HACKATHON", status: "PLANNED" };
  return {
    id: event.id,
    name: event.name,
    type: event.type,
    status: event.status,
    date: toDateInputValue(event.date),
    deadline: event.deadline ? toDateInputValue(event.deadline) : "",
    location: event.location ?? "",
    url: event.url ?? "",
    notes: event.notes ?? "",
  };
}

export function EventForm({ event }: { event?: Event }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveEventAction, initialFormState);

  useEffect(() => {
    if (state.ok) {
      toast.success(state.message);
      router.push("/etkinlikler");
    } else if (state.message) {
      toast.error(state.message);
      document.querySelector<HTMLElement>("form [aria-invalid='true']")?.focus();
    }
  }, [state, router]);

  // React resets the form after an action; re-seed it with what the user submitted.
  const v = state.values ?? toFormValues(event);
  const e = state.errors ?? {};
  const err = (name: string) => ({
    "aria-invalid": e[name] ? true : undefined,
    "aria-describedby": e[name] ? `${name}-error` : undefined,
  });

  return (
    <form key={JSON.stringify(v)} action={formAction} className="grid gap-6" noValidate>
      {v.id && <input type="hidden" name="id" value={v.id} />}
      <section className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2 md:p-6">
        <FormField label="Etkinlik adı *" htmlFor="name" error={e.name} className="sm:col-span-2">
          <Input id="name" name="name" defaultValue={v.name} autoFocus {...err("name")} />
        </FormField>
        <FormField label="Tür" htmlFor="type" error={e.type}>
          <EnumSelect id="type" name="type" options={EVENT_TYPE_OPTIONS} defaultValue={v.type} invalid={Boolean(e.type)} />
        </FormField>
        <FormField label="Durum" htmlFor="status" error={e.status}>
          <EnumSelect id="status" name="status" options={EVENT_STATUS_OPTIONS} defaultValue={v.status} invalid={Boolean(e.status)} />
        </FormField>
        <FormField label="Etkinlik tarihi *" htmlFor="date" error={e.date}>
          <Input id="date" name="date" type="date" defaultValue={v.date} {...err("date")} />
        </FormField>
        <FormField label="Son başvuru tarihi" htmlFor="deadline" error={e.deadline}>
          <Input id="deadline" name="deadline" type="date" defaultValue={v.deadline} {...err("deadline")} />
        </FormField>
        <FormField label="Yer" htmlFor="location" error={e.location}>
          <Input id="location" name="location" defaultValue={v.location} placeholder="ör. İstanbul / Online" {...err("location")} />
        </FormField>
        <FormField label="Link" htmlFor="url" error={e.url}>
          <Input id="url" name="url" type="url" defaultValue={v.url} placeholder="https://" {...err("url")} />
        </FormField>
        <FormField label="Notlar" htmlFor="notes" error={e.notes} className="sm:col-span-2">
          <Textarea id="notes" name="notes" rows={4} defaultValue={v.notes} placeholder="Kimlerle tanıştın, ne öğrendin?" {...err("notes")} />
        </FormField>
      </section>
      <div className="flex justify-end gap-2">
        <Button variant="outline" asChild>
          <Link href="/etkinlikler">Vazgeç</Link>
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Kaydediliyor…" : "Kaydet"}
        </Button>
      </div>
    </form>
  );
}
