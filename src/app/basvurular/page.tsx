import { Briefcase, Plus } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ApplicationFilters } from "@/components/applications/application-filters";
import { ApplicationTable } from "@/components/applications/application-table";
import { EmptyState } from "@/components/empty-state";
import { ListSkeleton } from "@/components/list-skeleton";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { listApplications } from "@/lib/db/applications";
import { parseApplicationFilters } from "@/lib/filters";

function AddButton() {
  return (
    <Button asChild>
      <Link href="/basvurular/yeni">
        <Plus className="size-4" /> Yeni başvuru
      </Link>
    </Button>
  );
}

async function ApplicationList({ searchParams }: Pick<PageProps<"/basvurular">, "searchParams">) {
  await connection(); // "now" below must be per request
  const filters = parseApplicationFilters(await searchParams);
  const applications = await listApplications(filters);
  const filtered = Boolean(filters.status || filters.track || filters.channel || filters.q);

  if (applications.length === 0) {
    return filtered ? (
      <EmptyState icon={Briefcase} title="Sonuç yok" description="Bu filtrelere uyan başvuru bulunamadı." />
    ) : (
      <EmptyState
        icon={Briefcase}
        title="Henüz başvuru yok"
        description="İlk başvurunu ekleyerek takibe başla."
        action={<AddButton />}
      />
    );
  }

  return (
    <>
      <p className="mb-2 text-sm text-muted-foreground">
        {applications.length} başvuru{filtered && " (filtreli)"}
      </p>
      <ApplicationTable applications={applications} now={new Date()} />
    </>
  );
}

export default function ApplicationsPage({ searchParams }: PageProps<"/basvurular">) {
  return (
    <>
      <PageHeader title="Başvurular" description="Tüm başvurularını filtrele, sırala ve güncelle." actions={<AddButton />} />
      <Suspense>
        <ApplicationFilters />
      </Suspense>
      <Suspense fallback={<ListSkeleton />}>
        <ApplicationList searchParams={searchParams} />
      </Suspense>
    </>
  );
}
