"use client";

import type { ApplicationStatus } from "@prisma/client";
import { ChevronDown } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { changeStatusAction } from "@/app/basvurular/actions";
import { StatusBadge } from "@/components/status-badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { APPLICATION_STATUS_LABELS, APPLICATION_STATUS_OPTIONS } from "@/lib/labels";

export function StatusSelect({ id, status }: { id: string; status: ApplicationStatus }) {
  const [optimistic, setOptimistic] = useOptimistic(status);
  const [pending, startTransition] = useTransition();

  function change(next: string) {
    const nextStatus = next as ApplicationStatus;
    if (nextStatus === optimistic) return;
    startTransition(async () => {
      setOptimistic(nextStatus);
      const result = await changeStatusAction({ id, status: nextStatus });
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="inline-flex items-center gap-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
        aria-label={`Durum: ${APPLICATION_STATUS_LABELS[optimistic]}. Değiştir`}
        disabled={pending}
      >
        <StatusBadge status={optimistic} />
        <ChevronDown className="size-3 text-muted-foreground" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>Durumu değiştir</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={optimistic} onValueChange={change}>
          {APPLICATION_STATUS_OPTIONS.map((o) => (
            <DropdownMenuRadioItem key={o.value} value={o.value}>
              {o.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
