import { Plus } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ChannelRates, FollowUpList, StatCards, UpcomingList } from "@/components/dashboard/dashboard";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { loadDashboardData } from "@/lib/db/dashboard";
import { computeChannelResponseRates, computeResponseRate, getFollowUpDue, getUpcomingItems } from "@/lib/stats";

async function Dashboard() {
  await connection(); // all numbers depend on "now"
  const now = new Date();
  const { applications, events } = await loadDashboardData(now);
  const followUps = getFollowUpDue(applications, now);

  return (
    <div className="grid gap-6">
      <StatCards overall={computeResponseRate(applications)} followUpCount={followUps.length} />
      <div className="grid gap-6 lg:grid-cols-2">
        <ChannelRates rates={computeChannelResponseRates(applications)} />
        <UpcomingList items={getUpcomingItems(applications, events, now)} />
      </div>
      <FollowUpList apps={followUps} now={now} />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-6" aria-busy="true" aria-label="Yükleniyor">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <PageHeader
        title="Panel"
        description="İş arama sürecinin genel görünümü."
        actions={
          <Button asChild>
            <Link href="/basvurular/yeni">
              <Plus className="size-4" /> Yeni başvuru
            </Link>
          </Button>
        }
      />
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard />
      </Suspense>
    </>
  );
}
