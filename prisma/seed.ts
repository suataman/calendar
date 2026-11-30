// Demo data for screenshots and the live demo. Inserts only into an empty
// database so it can never mix with real data.
import { type ApplicationStatus, type Channel, PrismaClient, type Track } from "@prisma/client";
import { parseDateInput, toDayKey } from "../src/lib/dates";

const prisma = new PrismaClient();

const DAY_MS = 24 * 60 * 60 * 1000;
const today = parseDateInput(toDayKey(new Date()))!;
const daysFromToday = (n: number) => new Date(today.getTime() + n * DAY_MS);
const at = (n: number, hour: number) => new Date(daysFromToday(n).getTime() + hour * 60 * 60 * 1000);

type SeedApp = {
  company: string;
  position: string;
  track: Track;
  channel: Channel;
  history: ApplicationStatus[];
  appliedDaysAgo?: number;
  deadlineIn?: number;
  interviewIn?: number;
  lastContactDaysAgo?: number;
  hasReferral?: boolean;
  nextStep?: string;
};

const apps: SeedApp[] = [
  { company: "Kuzey Savunma", position: "Bilgisayarlı Görü Stajyeri", track: "CV_UAV", channel: "COMPANY_SITE", history: ["PLANNED", "APPLIED", "INTERVIEW"], appliedDaysAgo: 18, interviewIn: 3, lastContactDaysAgo: 4, nextStep: "Teknik mülakata hazırlan" },
  { company: "Mavi Veri", position: "Junior Data Scientist", track: "DATA_SCIENCE_ML", channel: "LINKEDIN", history: ["PLANNED", "APPLIED"], appliedDaysAgo: 20, nextStep: "İK'ya takip maili at" },
  { company: "Atlas Yazılım", position: "Frontend Developer", track: "WEB", channel: "KARIYER_NET", history: ["PLANNED", "APPLIED", "NO_RESPONSE"], appliedDaysAgo: 40 },
  { company: "Pusula Teknoloji", position: "Yeni Mezun Programı", track: "OTHER", channel: "YOUTHALL", history: ["PLANNED", "APPLIED", "TEST"], appliedDaysAgo: 12, lastContactDaysAgo: 2, nextStep: "Online testi tamamla" },
  { company: "Delta AI", position: "ML Engineer Intern", track: "DATA_SCIENCE_ML", channel: "REFERRAL", history: ["PLANNED", "APPLIED", "INTERVIEW", "OFFER"], appliedDaysAgo: 35, lastContactDaysAgo: 1, hasReferral: true, nextStep: "Teklifi değerlendir" },
  { company: "Gök Robotik", position: "İHA Yazılım Mühendisi", track: "CV_UAV", channel: "CODERSPACE", history: ["PLANNED", "APPLIED", "REJECTED"], appliedDaysAgo: 30, lastContactDaysAgo: 10 },
  { company: "Pixel Oyun Stüdyosu", position: "Unity Developer", track: "GAME", channel: "TECHCAREER", history: ["PLANNED"], deadlineIn: 5, nextStep: "Portfolyoyu güncelle" },
  { company: "Kıyı Bilişim", position: "IT Destek Uzmanı", track: "IT_SUPPORT", channel: "LINKEDIN", history: ["PLANNED", "APPLIED"], appliedDaysAgo: 16 },
  { company: "Orion Web", position: "Full Stack Developer", track: "WEB", channel: "DIRECT_CONTACT", history: ["PLANNED"], deadlineIn: 11 },
  { company: "Nova Analitik", position: "Veri Analisti", track: "DATA_SCIENCE_ML", channel: "LINKEDIN", history: ["PLANNED", "APPLIED", "INTERVIEW", "WITHDRAWN"], appliedDaysAgo: 25, lastContactDaysAgo: 8 },
];

async function main() {
  const existing = await prisma.application.count();
  if (existing > 0) {
    console.log(`Database already has ${existing} applications; seed skipped.`);
    return;
  }

  for (const app of apps) {
    const status = app.history.at(-1)!;
    const applied = app.appliedDaysAgo === undefined ? undefined : daysFromToday(-app.appliedDaysAgo);
    await prisma.application.create({
      data: {
        company: app.company,
        position: app.position,
        track: app.track,
        channel: app.channel,
        status,
        hasReferral: app.hasReferral ?? false,
        nextStep: app.nextStep,
        appliedAt: applied,
        deadline: app.deadlineIn === undefined ? undefined : daysFromToday(app.deadlineIn),
        interviewAt: app.interviewIn === undefined ? undefined : at(app.interviewIn, 10),
        lastContactAt: app.lastContactDaysAgo === undefined ? undefined : daysFromToday(-app.lastContactDaysAgo),
        statusChanges: {
          create: app.history.map((to, i) => ({
            from: i === 0 ? null : app.history[i - 1],
            to,
            changedAt: new Date((applied ?? today).getTime() + i * DAY_MS),
          })),
        },
      },
    });
  }

  await prisma.event.createMany({
    data: [
      { name: "Teknoloji Kariyer Fuarı", type: "FAIR", status: "PLANNED", date: daysFromToday(6), location: "İstanbul" },
      { name: "AI Hackathon", type: "HACKATHON", status: "APPLIED", date: daysFromToday(13), deadline: daysFromToday(4), location: "Online" },
      { name: "Veri Bilimi Bootcamp", type: "BOOTCAMP", status: "PLANNED", date: daysFromToday(24), deadline: daysFromToday(9), location: "Ankara" },
      { name: "Frontend Meetup", type: "MEETUP", status: "ATTENDED", date: daysFromToday(-7), location: "İstanbul", notes: "İki şirketten mühendislerle tanıştım." },
    ],
  });

  console.log(`Seeded ${apps.length} applications and 4 events.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
