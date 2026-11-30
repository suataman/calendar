import { ExternalLink, Pencil } from "lucide-react";
import Link from "next/link";
import { deleteEventAction } from "@/app/etkinlikler/actions";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { EventStatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { EventListItem } from "@/lib/db/events";
import { formatDate } from "@/lib/dates";
import { EVENT_TYPE_LABELS } from "@/lib/labels";

const dash = <span className="text-muted-foreground">—</span>;

export function EventTable({ events }: { events: EventListItem[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Etkinlik</TableHead>
            <TableHead>Tarih</TableHead>
            <TableHead>Durum</TableHead>
            <TableHead className="hidden md:table-cell">Tür</TableHead>
            <TableHead className="hidden sm:table-cell">Son başvuru</TableHead>
            <TableHead className="hidden lg:table-cell">Yer</TableHead>
            <TableHead className="w-24 text-right">
              <span className="sr-only">İşlemler</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {events.map((event) => (
            <TableRow key={event.id}>
              <TableCell className="max-w-72">
                <div className="flex items-center gap-1.5 font-medium">
                  <span className="truncate">{event.name}</span>
                  {event.url && (
                    <a
                      href={event.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-foreground"
                      aria-label="Etkinlik sayfasını aç"
                    >
                      <ExternalLink className="size-3.5" />
                    </a>
                  )}
                </div>
              </TableCell>
              <TableCell className="tabular-nums">{formatDate(event.date)}</TableCell>
              <TableCell>
                <EventStatusBadge status={event.status} />
              </TableCell>
              <TableCell className="hidden md:table-cell">{EVENT_TYPE_LABELS[event.type]}</TableCell>
              <TableCell className="hidden tabular-nums sm:table-cell">
                {event.deadline ? formatDate(event.deadline) : dash}
              </TableCell>
              <TableCell className="hidden lg:table-cell">{event.location ?? dash}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="icon-sm" asChild>
                    <Link href={`/etkinlikler/${event.id}/duzenle`} aria-label={`${event.name} etkinliğini düzenle`}>
                      <Pencil className="size-4" />
                    </Link>
                  </Button>
                  <ConfirmDeleteButton
                    title="Etkinliği sil"
                    description={`${event.name} kalıcı olarak silinecek.`}
                    onConfirm={deleteEventAction.bind(null, event.id)}
                  />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
