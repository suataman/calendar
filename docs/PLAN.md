# Sprint 1 Plan — İş Başvuru Takip

Plan written by Fable 5.2, approved by Umut on 2026-11-30. Spec: `CLAUDE.md`.

## Confirmed decisions

- Stack: Next.js App Router + TS strict, Prisma 6 + Neon PostgreSQL (`DATABASE_URL` pooled, `DIRECT_URL` direct), Tailwind + shadcn/ui, date-fns + `@date-fns/tz`, Zod, Vitest 3. Node 20.17 (hence Prisma 6 / Vitest 3 pins).
- Extra deps: `next-themes`, `sonner`, `lucide-react`, `tsx` (seed only). No form library — `useActionState` + Zod.
- Scope: MVP 1–5 + Calendar page (hand-written month grid). CSV import/export → sprint 2. Contact model in schema, no UI yet.
- `Application.interviewAt DateTime?` added so the calendar can show interviews.
- "Responded" = current status OR any past status (StatusChange history) in TEST/INTERVIEW/OFFER/REJECTED. PLANNED excluded from totals.
- Auto-fill: → APPLIED sets `appliedAt` = today if empty; → TEST/INTERVIEW/OFFER/REJECTED sets `lastContactAt` = today.
- Follow-up due: status APPLIED, ≥14 Istanbul calendar days since `appliedAt`, `lastContactAt` null.
- Upcoming (14 days): application deadline only while PLANNED; interviews; event date unless CANCELLED/MISSED; event deadline only while PLANNED.
- Reminders are visual only ("Takip zamanı geldi" badge).
- Routes: `/`, `/basvurular`, `/etkinlikler`, `/takvim` (`?ay=yyyy-MM`).
- UI: Turkish, sidebar (md+) / Sheet (mobile), light/dark, indigo primary, status badge colors: Mülakat blue, Teklif green, Red red, Test amber, Planlanıyor/Dönüş yok slate, Geri çekildi zinc.
- Time: Istanbul is fixed UTC+3. Date-only fields stored as the UTC instant of Istanbul midnight. Pure functions take `now` as a parameter. Vitest runs with `TZ=UTC`.
- Seed script with demo data (run only with approval). Live demo later on a separate Neon branch.
- Review: Sonnet agent after each major chunk. Long commands via Haiku runner.

## Tasks (one commit each)

1. Scaffold Next.js (in a temp dir, then move in). Scripts `typecheck`, `lint`.
2. Vitest config (`TZ=UTC`, `@` alias).
3. shadcn init + components (button, card, badge, table, dialog, alert-dialog, dropdown-menu, select, input, textarea, label, checkbox, sheet, separator, tooltip, skeleton, sonner), `next-themes`, indigo theme, `lang="tr"`.
4. Prisma schema + `src/lib/db/client.ts` + `.env.example`. No migration.
5. **GATE** — confirm with user, then `prisma migrate dev --name init`.
6. `labels.ts` (+ badge classes, option arrays, reverse lookup) + test.
7. TDD `dates.ts`.
8. TDD Zod schemas (`validation/{shared,application,event}.ts`).
9–12. TDD `stats.ts`: response rate → channel rates → follow-up → upcoming items.
13. TDD `calendar.ts` (Monday-first month grid).
14. App shell (sidebar, mobile sheet, theme toggle, toaster).
15. Application data access + server actions (transactions, StatusChange, auto-fill, revalidatePath).
16. Applications list (filters/sort in searchParams).
17. Application form (new/edit/delete with AlertDialog).
18. Quick status change (dropdown + useOptimistic).
19. Events (data, actions, list, form).
20. Dashboard.
21. Calendar page.
22. README + CLAUDE.md commands.
23. Seed script (ask before running).

## Key test cases

- Follow-up: appliedAt Istanbul 2026-11-16; now `2026-11-29T21:00:30Z` → true; now `2026-11-29T20:59:59Z` → false.
- Upcoming: today included (daysLeft 0), today+14 included, today+15 and yesterday excluded; Istanbul 23:30 deadline keeps its own day key.
- `parseDateInput('2026-12-01')` → `2026-11-30T21:00:00.000Z`; `formatDate` → `01.12.2026`.
- December 2026 grid starts 2026-11-30; weeks always length 7; not padded to 6 weeks.
- Response rate: empty → rate null; WITHDRAWN with past INTERVIEW counts as responded.
