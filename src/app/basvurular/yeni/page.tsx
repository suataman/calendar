import { ApplicationForm } from "@/components/applications/application-form";
import { PageHeader } from "@/components/page-header";

export default function NewApplicationPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Yeni başvuru" description="Yıldızlı alanlar zorunludur." />
      <ApplicationForm />
    </div>
  );
}
