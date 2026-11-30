"use client";

import type { Application } from "@prisma/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { saveApplicationAction } from "@/app/basvurular/actions";
import { EnumSelect } from "@/components/enum-select";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toDateInputValue, toDateTimeInputValue } from "@/lib/dates";
import { initialFormState } from "@/lib/form-state";
import { APPLICATION_STATUS_OPTIONS, CHANNEL_OPTIONS, TRACK_OPTIONS } from "@/lib/labels";

function toFormValues(app?: Application): Record<string, string> {
  if (!app) return { track: "OTHER", channel: "COMPANY_SITE", status: "PLANNED" };
  const date = (d: Date | null) => (d ? toDateInputValue(d) : "");
  return {
    id: app.id,
    company: app.company,
    position: app.position,
    track: app.track,
    channel: app.channel,
    status: app.status,
    deadline: date(app.deadline),
    appliedAt: date(app.appliedAt),
    lastContactAt: date(app.lastContactAt),
    interviewAt: app.interviewAt ? toDateTimeInputValue(app.interviewAt) : "",
    nextStep: app.nextStep ?? "",
    documentVersion: app.documentVersion ?? "",
    hasReferral: app.hasReferral ? "on" : "",
    url: app.url ?? "",
    notes: app.notes ?? "",
  };
}

export function ApplicationForm({ application }: { application?: Application }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveApplicationAction, initialFormState);

  useEffect(() => {
    if (state.ok) {
      toast.success(state.message);
      router.push("/basvurular");
    } else if (state.message) {
      toast.error(state.message);
      document.querySelector<HTMLElement>("form [aria-invalid='true']")?.focus();
    }
  }, [state, router]);

  // React resets the form after an action; re-seed it with what the user submitted.
  const v = state.values ?? toFormValues(application);
  const e = state.errors ?? {};
  const err = (name: string) => ({
    "aria-invalid": e[name] ? true : undefined,
    "aria-describedby": e[name] ? `${name}-error` : undefined,
  });

  return (
    <form key={JSON.stringify(v)} action={formAction} className="grid gap-6" noValidate>
      {v.id && <input type="hidden" name="id" value={v.id} />}

      <section className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2 md:p-6">
        <h2 className="text-sm font-semibold text-muted-foreground sm:col-span-2">Temel bilgiler</h2>
        <FormField label="Şirket *" htmlFor="company" error={e.company}>
          <Input id="company" name="company" defaultValue={v.company} autoFocus {...err("company")} />
        </FormField>
        <FormField label="Pozisyon / Program *" htmlFor="position" error={e.position}>
          <Input id="position" name="position" defaultValue={v.position} {...err("position")} />
        </FormField>
        <FormField label="Durum" htmlFor="status" error={e.status}>
          <EnumSelect id="status" name="status" options={APPLICATION_STATUS_OPTIONS} defaultValue={v.status} invalid={Boolean(e.status)} />
        </FormField>
        <FormField label="Kulvar" htmlFor="track" error={e.track}>
          <EnumSelect id="track" name="track" options={TRACK_OPTIONS} defaultValue={v.track} invalid={Boolean(e.track)} />
        </FormField>
        <FormField label="Kanal" htmlFor="channel" error={e.channel}>
          <EnumSelect id="channel" name="channel" options={CHANNEL_OPTIONS} defaultValue={v.channel} invalid={Boolean(e.channel)} />
        </FormField>
        <div className="flex items-center gap-2 self-end pb-2">
          <Checkbox id="hasReferral" name="hasReferral" defaultChecked={v.hasReferral === "on"} />
          <Label htmlFor="hasReferral">Referansım var</Label>
        </div>
      </section>

      <section className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2 md:p-6">
        <h2 className="text-sm font-semibold text-muted-foreground sm:col-span-2">Tarihler</h2>
        <FormField label="Son başvuru tarihi" htmlFor="deadline" error={e.deadline}>
          <Input id="deadline" name="deadline" type="date" defaultValue={v.deadline} {...err("deadline")} />
        </FormField>
        <FormField
          label="Başvuru tarihi"
          htmlFor="appliedAt"
          error={e.appliedAt}
          hint="Boş bırakırsan durum 'Başvuruldu' olunca bugün yazılır."
        >
          <Input id="appliedAt" name="appliedAt" type="date" defaultValue={v.appliedAt} {...err("appliedAt")} />
        </FormField>
        <FormField label="Son haber" htmlFor="lastContactAt" error={e.lastContactAt}>
          <Input
            id="lastContactAt"
            name="lastContactAt"
            type="date"
            defaultValue={v.lastContactAt}
            {...err("lastContactAt")}
          />
        </FormField>
        <FormField label="Mülakat tarihi ve saati" htmlFor="interviewAt" error={e.interviewAt}>
          <Input
            id="interviewAt"
            name="interviewAt"
            type="datetime-local"
            defaultValue={v.interviewAt}
            {...err("interviewAt")}
          />
        </FormField>
      </section>

      <section className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2 md:p-6">
        <h2 className="text-sm font-semibold text-muted-foreground sm:col-span-2">Detaylar</h2>
        <FormField label="Sonraki adım" htmlFor="nextStep" error={e.nextStep}>
          <Input id="nextStep" name="nextStep" defaultValue={v.nextStep} placeholder="ör. İK'ya takip maili at" {...err("nextStep")} />
        </FormField>
        <FormField label="CV / ön yazı" htmlFor="documentVersion" error={e.documentVersion}>
          <Input id="documentVersion" name="documentVersion" defaultValue={v.documentVersion} placeholder="ör. CV_v3_cv" {...err("documentVersion")} />
        </FormField>
        <FormField label="Link" htmlFor="url" error={e.url} className="sm:col-span-2">
          <Input id="url" name="url" type="url" defaultValue={v.url} placeholder="https://" {...err("url")} />
        </FormField>
        <FormField label="Notlar" htmlFor="notes" error={e.notes} className="sm:col-span-2">
          <Textarea id="notes" name="notes" rows={4} defaultValue={v.notes} {...err("notes")} />
        </FormField>
      </section>

      <div className="flex justify-end gap-2">
        <Button variant="outline" asChild>
          <Link href="/basvurular">Vazgeç</Link>
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Kaydediliyor…" : "Kaydet"}
        </Button>
      </div>
    </form>
  );
}
