"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createEvent, deleteEvent, updateEvent } from "@/lib/db/events";
import { type FormState, fieldErrors, formValues } from "@/lib/form-state";
import { eventSchema } from "@/lib/validation/event";

const LIST_PATH = "/etkinlikler";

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

/**
 * `redirectToList` is used when deleting from the item's own edit page: redirecting
 * on the server avoids re-rendering that page for a record that no longer exists.
 */
export async function deleteEventAction(id: string, redirectToList = false): Promise<FormState> {
  if (!id) return { ok: false, message: "Geçersiz etkinlik." };
  try {
    await deleteEvent(id);
  } catch (error) {
    console.error("deleteEventAction failed", error);
    return { ok: false, message: "Silinemedi." };
  }
  revalidatePath("/", "layout");
  if (redirectToList === true) redirect(LIST_PATH);
  return { ok: true, message: "Etkinlik silindi." };
}
