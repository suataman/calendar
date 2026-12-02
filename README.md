# İş Başvuru Takip — Job Application Tracker

> **TR:** Yeni mezun bir bilgisayar mühendisi olarak iş arama sürecimi takip etmek için yazdığım web uygulaması. Başvurular, etkinlikler, kanal bazında dönüş oranları, takip hatırlatmaları ve aylık takvim. Arayüz Türkçe, kod İngilizce.

A full-stack web app I built to run my own job search as a new computer engineering graduate. It tracks where and when I applied, which stage each application is in, the events I attend, and, most importantly, **which application channel actually gets responses**.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169e1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2d3748?logo=prisma)
![Tests](https://img.shields.io/badge/tests-99%20passing-brightgreen?logo=vitest&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

<!-- Screenshots: run the app with demo data (`npm run db:seed`) and save them as docs/screenshot-*.png -->

## Why

When you apply through LinkedIn, Kariyer.net, Youthall, Coderspace, company career pages and referrals all at once, it gets hard to tell what is working. A spreadsheet holds the data but can't answer *"which channel gets me interviews?"* or *"who should I follow up with today?"*. This app answers both.

## Features

- **Dashboard.** Total applications, responses and response rate. **Response rate per channel**, follow-ups that are due (applied 14+ days ago with no news yet), and every deadline, interview and event in the next 14 days.
- **Applications.** Table with filters (status, track, channel), search and sorting. Add, edit, and delete with a confirmation step.
- **One-click status change.** Every change is written to a status history (`StatusChange`), and the statistics are computed from it. An application that reached an interview and was later withdrawn still counts as "got a response".
- **Smart dates.** Moving an application to *Applied* fills in the application date. Hearing back (test, interview, offer, rejection) updates the last-contact date. Dates the user typed in are never overwritten.
- **Calendar.** Monthly grid of deadlines, interviews, events and follow-up days. On mobile it becomes an agenda list.
- **Events.** Hiring challenges, hackathons, bootcamps, meetups and career fairs, with their own status.
- Light and dark themes, a responsive layout, and accessible components (keyboard navigation, ARIA, focus on the first invalid field).

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Actions, Cache Components) + React 19 |
| Language | TypeScript in `strict` mode, no `any` |
| Database | PostgreSQL on [Neon](https://neon.tech) (serverless) + Prisma ORM |
| UI | Tailwind CSS v4 + shadcn/ui (Radix) + lucide icons |
| Validation | Zod, shared by forms and server actions, with Turkish error messages |
| Dates | date-fns + @date-fns/tz (`Europe/Istanbul`) |
| Tests | Vitest, run in UTC to catch timezone bugs |

## Architecture

```mermaid
flowchart LR
  UI["Pages & client components<br/>(src/app, src/components)"] -->|Server Actions + Zod| DB["Data access<br/>(src/lib/db)"]
  UI --> Rules["Pure business rules<br/>(stats, status-rules, calendar)"]
  DB --> Rules
  DB --> Prisma[(PostgreSQL / Neon)]
```

- **Business rules are pure functions** (`src/lib/stats.ts`, `status-rules.ts`, `calendar.ts`, `calendar-items.ts`). They take `now` as an argument and have unit tests, including edge cases around Istanbul midnight.
- **Components never call Prisma directly.** Reads go through `src/lib/db/`, and writes go through Server Actions that are validated with Zod.
- **Dates** are stored in UTC. Date-only fields are stored as the UTC instant of Istanbul midnight and shown as `dd.MM.yyyy`.
- **Labels.** Every Turkish label for an enum lives in `src/lib/labels.ts`, and the compiler checks that none is missing.

### Data model

```mermaid
erDiagram
  Application ||--o{ StatusChange : "history"
  Application }o--o{ Contact : "referrals"
  Event }o--o{ Contact : "met at"
  Application {
    string company
    string position
    Track track
    Channel channel
    ApplicationStatus status
    date deadline
    date appliedAt
    date lastContactAt
    datetime interviewAt
  }
  StatusChange {
    ApplicationStatus from
    ApplicationStatus to
    datetime changedAt
  }
  Event {
    string name
    EventType type
    datetime date
    EventStatus status
  }
  Contact {
    string name
    string company
    string role
  }
```

## Getting started

Requirements: Node.js 20+ and a free [Neon](https://neon.tech) project. Any PostgreSQL database also works.

```bash
git clone https://github.com/suataman/calendar.git
cd calendar
npm install
cp .env.example .env        # add your pooled URL as DATABASE_URL and your direct URL as DIRECT_URL
npm run db:migrate          # create the tables
npm run db:seed             # optional: demo data
npm run dev                 # http://localhost:3000
```

### Demo data

`npm run db:seed` fills the database with fictional companies and events: 10 applications spread across every channel and status, plus events, interviews and deadlines placed relative to today. This gives the dashboard and calendar something to show right away. The seed **only runs on an empty database**, so it never mixes with real records.

> Real data stays in your own database. It never enters the repository: `.env` and CSV exports are git-ignored.

## Deploy your own copy (Vercel)

The app has no user accounts. Instead, the whole site sits behind HTTP Basic Auth, and **you choose the username and password**. No credentials live in the code; each deployment reads them from its own environment variables.

1. Fork or clone this repo, then import it on [Vercel](https://vercel.com/new). The Hobby plan is enough.
2. Add these environment variables in the Vercel project settings:

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | Neon pooled connection string |
   | `DIRECT_URL` | Neon direct connection string |
   | `APP_USER` | login name you pick |
   | `APP_PASSWORD` | a long, unique password you pick |

3. Create the tables once from your machine with `npx prisma migrate deploy`, using the same database URLs.
4. Deploy. The browser asks for `APP_USER` / `APP_PASSWORD` on the first visit.

To **change the password**, edit `APP_PASSWORD` in Vercel (Settings → Environment Variables) and redeploy.

If `APP_USER` or `APP_PASSWORD` is missing in production, the site responds with `503` instead of opening without a password. Locally (`npm run dev`) the password is optional.

`vercel.json` pins serverless functions to `fra1` (Frankfurt) to sit next to a Neon `eu-central-1` database. Change it if your database lives elsewhere.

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

## Project structure

```
src/
  app/            routes: / (dashboard), /basvurular, /etkinlikler, /takvim + server actions
  components/     UI components (shadcn/ui primitives in components/ui)
  proxy.ts        Basic Auth in front of every page and server action
  lib/
    db/           data access (the only place Prisma is used)
    stats.ts      response rates, follow-up rules
    status-rules.ts  automatic date updates on status change
    calendar*.ts  month grid and calendar items
    labels.ts     Turkish labels for every enum
prisma/           schema, migrations, demo seed
```

## Roadmap

- [ ] CSV import/export, compatible with my existing spreadsheet
- [ ] Contacts page linked to applications and events
- [ ] Kanban board with drag and drop
- [ ] Status timeline for each application
- [ ] Reminders and follow-up message templates (TR/EN)
- [ ] Weekly report against goals (10–15 tailored applications and 3–5 referral requests per week)
- [ ] Live demo on Vercel

## License

[MIT](LICENSE) © Umut Şuataman
