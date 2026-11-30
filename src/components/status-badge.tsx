import type { ApplicationStatus, EventStatus } from "@prisma/client";
import {
  APPLICATION_STATUS_BADGE_CLASSES,
  APPLICATION_STATUS_LABELS,
  EVENT_STATUS_BADGE_CLASSES,
  EVENT_STATUS_LABELS,
} from "@/lib/labels";
import { cn } from "@/lib/utils";

const base = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap";

export function StatusBadge({ status, className }: { status: ApplicationStatus; className?: string }) {
  return (
    <span className={cn(base, APPLICATION_STATUS_BADGE_CLASSES[status], className)}>
      {APPLICATION_STATUS_LABELS[status]}
    </span>
  );
}

export function EventStatusBadge({ status, className }: { status: EventStatus; className?: string }) {
  return (
    <span className={cn(base, EVENT_STATUS_BADGE_CLASSES[status], className)}>{EVENT_STATUS_LABELS[status]}</span>
  );
}

export function FollowUpBadge() {
  return (
    <span className={cn(base, "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300")}>
      Takip zamanı geldi
    </span>
  );
}
