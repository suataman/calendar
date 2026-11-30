import { ApplicationStatus, Channel, Track } from "@prisma/client";
import { z } from "zod";
import {
  checkbox,
  enumField,
  optionalDate,
  optionalDateTime,
  optionalText,
  optionalUrl,
  requiredText,
} from "./shared";

const statusField = enumField(ApplicationStatus, "Geçerli bir durum seç");

export const applicationSchema = z.object({
  company: requiredText("Şirket adı zorunludur"),
  position: requiredText("Pozisyon / program adı zorunludur"),
  track: enumField(Track, "Geçerli bir kulvar seç"),
  channel: enumField(Channel, "Geçerli bir kanal seç"),
  status: statusField,
  deadline: optionalDate,
  appliedAt: optionalDate,
  lastContactAt: optionalDate,
  interviewAt: optionalDateTime,
  nextStep: optionalText(500),
  documentVersion: optionalText(200),
  hasReferral: checkbox,
  url: optionalUrl,
  notes: optionalText(),
});

export type ApplicationInput = z.infer<typeof applicationSchema>;

export const statusChangeSchema = z.object({
  id: z.string().min(1),
  status: statusField,
  note: optionalText(500),
});

export type StatusChangeInput = z.infer<typeof statusChangeSchema>;
