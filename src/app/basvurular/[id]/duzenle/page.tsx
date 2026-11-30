import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteApplicationAction } from "@/app/basvurular/actions";
import { ApplicationForm } from "@/components/applications/application-form";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { ListSkeleton } from "@/components/list-skeleton";
import { PageHeader } from "@/components/page-header";
import { getApplication } from "@/lib/db/applications";

async function EditApplication({ params }: Pick<PageProps<"/basvurular/[id]/duzenle">, "params">) {
  const { id } = await params;
  const application = await getApplication(id);
  if (!application) notFound();

  return (
    <>
      <PageHeader
        title="Başvuruyu düzenle"
        description={`${application.company} — ${application.position}`}
        actions={
          <ConfirmDeleteButton
            title="Başvuruyu sil"
            description="Bu başvuru ve durum geçmişi kalıcı olarak silinecek."
            onConfirm={deleteApplicationAction.bind(null, application.id)}
            redirectTo="/basvurular"
          />
        }
      />
      <ApplicationForm application={application} />
    </>
  );
}

export default function EditApplicationPage({ params }: PageProps<"/basvurular/[id]/duzenle">) {
  return (
    <div className="mx-auto max-w-3xl">
      <Suspense fallback={<ListSkeleton rows={6} />}>
        <EditApplication params={params} />
      </Suspense>
    </div>
  );
}
