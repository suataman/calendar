import { EventStatus, EventType } from "@prisma/client";
import { z } from "zod";
import { enumField, optionalDate, optionalText, optionalUrl, requiredDate, requiredText } from "./shared";

export const eventSchema = z.object({
  name: requiredText("Etkinlik adı zorunludur"),
  type: enumField(EventType, "Geçerli bir etkinlik türü seç"),
  date: requiredDate("Etkinlik tarihi zorunludur"),
  deadline: optionalDate,
  location: optionalText(200),
  status: enumField(EventStatus, "Geçerli bir durum seç"),
  url: optionalUrl,
  notes: optionalText(),
});

export type EventInput = z.infer<typeof eventSchema>;
