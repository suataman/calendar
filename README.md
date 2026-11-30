# İş Başvuru Takip — Job Application Tracker

> Yeni mezun iş arama sürecini takip etmek için kişisel web uygulaması: başvurular, etkinlikler, kanal bazında dönüş oranları ve takip hatırlatmaları.

A personal web app for tracking a new graduate's job search: where and when I applied, which stage each application is in, events I attend, and — most importantly — **which application channel actually gets responses**. The UI is in Turkish; the code is in English.

<!-- Screenshot: add docs/screenshot-dashboard.png after seeding demo data -->
![Dashboard](docs/screenshot-dashboard.png)

## Features

- **Applications** — table with filters (status, track, channel), search and sorting; add, edit and delete with confirmation.
- **One-click status change** — every change is written to a status history (`StatusChange`) used by the statistics.
- **Smart dates** — moving to *Applied* fills the application date; hearing back (test, interview, offer, rejection) updates the last-contact date.
- **Dashboard** — total applications, responses, response rate, **response rate per channel**, follow-ups that are due (applied 14+ days ago with no news) and everything happening in the next 14 days.
- **Calendar** — monthly grid of deadlines, interviews, events and follow-up days; turns into an agenda list on mobile.
- **Events** — hiring challenges, hackathons, bootcamps, meetups and career fairs.
- Light / dark theme, responsive layout, accessible components.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Actions, Cache Components) + TypeScript (strict) |
| Database | PostgreSQL on [Neon](https://neon.tech) + Prisma ORM |
| UI | Tailwind CSS v4 + shadcn/ui (Radix) + lucide icons |
| Validation | Zod (Turkish error messages) |
| Dates | date-fns + @date-fns/tz (`Europe/Istanbul`) |
| Tests | Vitest (runs in UTC to catch timezone bugs) |

## Design notes

- **Business rules are pure functions** (`src/lib/stats.ts`, `status-rules.ts`, `calendar.ts`, `calendar-items.ts`) that take `now` as an argument and are covered by unit tests, including Istanbul-midnight boundary cases.
- **Data access lives in `src/lib/db/`**; components never call Prisma directly — mutations go through Server Actions validated by Zod.
- Dates are stored in UTC; date-only fields are stored as the UTC instant of Istanbul midnight and displayed as `dd.MM.yyyy`.
- All Turkish labels for enums live in one file (`src/lib/labels.ts`), checked by the compiler for completeness.

## Getting started

Requirements: Node.js 20+, a free Neon project.

```bash
npm install
cp .env.example .env        # paste your Neon pooled URL into DATABASE_URL and the direct URL into DIRECT_URL
npm run db:migrate          # create tables
npm run db:seed             # optional: demo data (only runs on an empty database)
npm run dev                 # http://localhost:3000
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm test` | Vitest unit tests |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types and run `tsc` |
| `npm run db:migrate` | Apply Prisma migrations (development) |
| `npm run db:seed` | Insert demo data into an empty database |
| `npm run db:studio` | Browse the database with Prisma Studio |

## Roadmap

- CSV import/export (compatible with my existing spreadsheet)
- Contacts page linked to applications and events
- Kanban board with drag and drop
- Per-application status timeline
- Reminders and follow-up message templates
- Weekly report against goals (10–15 tailored applications, 3–5 referral requests per week)
