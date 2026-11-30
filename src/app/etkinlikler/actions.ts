"use server";

import { revalidatePath } from "next/cache";
import { createEvent, deleteEvent, updateEvent } from "@/lib/db/events";
import { type FormState, fieldErrors, formValues } from "@/lib/form-state";
import { eventSchema } from "@/lib/validation/event";

export async function saveEventAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const parsed = eventSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Formda düzeltilmesi gereken alanlar var.",
      errors: fieldErrors(parsed.error),
      values,
    };
  }
  const id = values.id;
  try {
    if (id) await updateEvent(id, parsed.data);
    else await createEvent(parsed.data);
  } catch (error) {
    console.error("saveEventAction failed", error);
    return { ok: false, message: "Kaydedilemedi. Lütfen tekrar dene.", values };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: id ? "Etkinlik güncellendi." : "Etkinlik eklendi." };
}

export async function deleteEventAction(id: string): Promise<FormState> {
  if (!id) return { ok: false, message: "Geçersiz etkinlik." };
  try {
    await deleteEvent(id);
  } catch (error) {
    console.error("deleteEventAction failed", error);
    return { ok: false, message: "Silinemedi." };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Etkinlik silindi." };
}
