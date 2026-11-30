import { ExternalLink, Pencil, Users } from "lucide-react";
import Link from "next/link";
import { deleteApplicationAction } from "@/app/basvurular/actions";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { FollowUpBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ApplicationListItem } from "@/lib/db/applications";
import { formatDate } from "@/lib/dates";
import { CHANNEL_LABELS, TRACK_LABELS } from "@/lib/labels";
import { isFollowUpDue } from "@/lib/stats";
import { StatusSelect } from "./status-select";

const dash = <span className="text-muted-foreground">—</span>;

export function ApplicationTable({ applications, now }: { applications: ApplicationListItem[]; now: Date }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Şirket / Pozisyon</TableHead>
            <TableHead>Durum</TableHead>
            <TableHead className="hidden lg:table-cell">Kulvar</TableHead>
            <TableHead className="hidden md:table-cell">Kanal</TableHead>
            <TableHead className="hidden sm:table-cell">Son başvuru</TableHead>
            <TableHead className="hidden sm:table-cell">Başvuru</TableHead>
            <TableHead className="w-24 text-right">
              <span className="sr-only">İşlemler</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {applications.map((app) => (
            <TableRow key={app.id}>
              <TableCell className="max-w-72">
                <div className="flex items-center gap-1.5 font-medium">
                  <span className="truncate">{app.company}</span>
                  {app.hasReferral && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Users className="size-3.5 shrink-0 text-primary" aria-label="Referanslı" />
                      </TooltipTrigger>
                      <TooltipContent>Referanslı başvuru</TooltipContent>
                    </Tooltip>
                  )}
                  {app.url && (
                    <a
                      href={app.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-foreground"
                      aria-label="İlanı aç"
                    >
                      <ExternalLink className="size-3.5" />
                    </a>
                  )}
                </div>
                <div className="truncate text-xs text-muted-foreground">{app.position}</div>
                {isFollowUpDue(app, now) && <FollowUpBadge />}
              </TableCell>
              <TableCell>
                <StatusSelect id={app.id} status={app.status} />
              </TableCell>
              <TableCell className="hidden lg:table-cell">{TRACK_LABELS[app.track]}</TableCell>
              <TableCell className="hidden md:table-cell">{CHANNEL_LABELS[app.channel]}</TableCell>
              <TableCell className="hidden tabular-nums sm:table-cell">
                {app.deadline ? formatDate(app.deadline) : dash}
              </TableCell>
              <TableCell className="hidden tabular-nums sm:table-cell">
                {app.appliedAt ? formatDate(app.appliedAt) : dash}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="icon-sm" asChild>
                    <Link href={`/basvurular/${app.id}/duzenle`} aria-label={`${app.company} başvurusunu düzenle`}>
                      <Pencil className="size-4" />
                    </Link>
                  </Button>
                  <ConfirmDeleteButton
                    title="Başvuruyu sil"
                    description={`${app.company} — ${app.position} başvurusu ve durum geçmişi kalıcı olarak silinecek.`}
                    onConfirm={deleteApplicationAction.bind(null, app.id)}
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
