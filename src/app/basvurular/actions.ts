"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  changeApplicationStatus,
  createApplication,
  deleteApplication,
  updateApplication,
} from "@/lib/db/applications";
import { type FormState, fieldErrors, formValues } from "@/lib/form-state";
import { applicationSchema, statusChangeSchema } from "@/lib/validation/application";

const LIST_PATH = "/basvurular";

function refreshAll() {
  // Dashboard and calendar derive from applications, so refresh every page.
  revalidatePath("/", "layout");
}

export async function saveApplicationAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const parsed = applicationSchema.safeParse(values);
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
    if (id) await updateApplication(id, parsed.data);
    else await createApplication(parsed.data);
  } catch (error) {
    console.error("saveApplicationAction failed", error);
    return { ok: false, message: "Kaydedilemedi. Lütfen tekrar dene.", values };
  }
  refreshAll();
  return { ok: true, message: id ? "Başvuru güncellendi." : "Başvuru eklendi." };
}

export async function changeStatusAction(input: { id: string; status: string }): Promise<FormState> {
  const parsed = statusChangeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Geçersiz durum." };
  try {
    await changeApplicationStatus(parsed.data.id, parsed.data.status, parsed.data.note);
  } catch (error) {
    console.error("changeStatusAction failed", error);
    return { ok: false, message: "Durum değiştirilemedi." };
  }
  refreshAll();
  return { ok: true, message: "Durum güncellendi." };
}

/**
 * `redirectToList` is used when deleting from the item's own edit page: redirecting
 * on the server avoids re-rendering that page for a record that no longer exists.
 */
export async function deleteApplicationAction(id: string, redirectToList = false): Promise<FormState> {
  if (!id) return { ok: false, message: "Geçersiz başvuru." };
  try {
    await deleteApplication(id);
  } catch (error) {
    console.error("deleteApplicationAction failed", error);
    return { ok: false, message: "Silinemedi." };
  }
  refreshAll();
  if (redirectToList === true) redirect(LIST_PATH);
  return { ok: true, message: "Başvuru silindi." };
}
