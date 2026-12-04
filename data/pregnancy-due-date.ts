import { addCalendarDays, calendarDaysBetween, parseCalendarDate } from "./calendar-date";

export const pregnancyMilestones = [
  [0, "Dating reference start"], [98, "Second trimester begins"], [196, "Third trimester begins"],
  [259, "Early term begins"], [273, "Full term begins"], [280, "Estimated due date"],
  [287, "Late term begins"], [294, "Postterm begins"],
] as const;

export type PregnancyDatingInput =
  | { method: "period"; event: string; cycle: number }
  | { method: "conception"; event: string }
  | { method: "ultrasound"; event: string; weeks: number; days: number }
  | { method: "clinical"; event: string };

function supportedDate(date: Date) {
  return Number.isFinite(date.getTime()) && date.getUTCFullYear() >= 1 && date.getUTCFullYear() <= 9999;
}

type PregnancyTimeline = {
  event: Date;
  reference: Date;
  due: Date;
  start: Date;
  offset: number;
  daysRemaining: number;
  gestationalDays: number;
  weeks: number;
  days: number;
  trimester: 1 | 2 | 3;
  milestones: { day: number; label: string; date: Date }[];
};

export function pregnancyDueDate(input: PregnancyDatingInput, referenceDate: string): PregnancyTimeline | { error: string } {
  const date = parseCalendarDate(input.event);
  const reference = parseCalendarDate(referenceDate);
  if (!date || !reference) return { error: "Enter valid calendar dates for this calculation." };
  if (input.method !== "clinical" && reference < date) {
    return { error: "The reference date must be on or after the recorded event." };
  }

  let offset: number;
  switch (input.method) {
    case "period":
      if (!Number.isInteger(input.cycle) || input.cycle < 20 || input.cycle > 44) {
        return { error: "Enter a regular cycle length of 20–44 whole days." };
      }
      offset = 280 + input.cycle - 28;
      break;
    case "conception":
      offset = 266;
      break;
    case "ultrasound": {
      if (!Number.isSafeInteger(input.weeks) || input.weeks < 0 ||
        !Number.isInteger(input.days) || input.days < 0 || input.days > 6) {
        return { error: "Enter the whole weeks and 0–6 extra days reported by your healthcare professional." };
      }
      offset = 280 - (input.weeks * 7 + input.days);
      break;
    }
    case "clinical":
      offset = 0;
      break;
    default:
      return { error: "Choose a supported pregnancy dating method." };
  }

  const due = addCalendarDays(date, offset);
  if (!supportedDate(due)) return { error: "The due date falls outside the supported calendar range." };
  const start = addCalendarDays(due, -280);
  const daysRemaining = calendarDaysBetween(reference, due);
  const gestationalDays = 280 - daysRemaining;
  if (!supportedDate(start) || !supportedDate(addCalendarDays(start, 294))) {
    return { error: "The pregnancy timeline falls outside the supported calendar range." };
  }
  if (gestationalDays < 0) {
    return { error: "The reference date falls before the calculated dating start. Check your dates." };
  }

  return {
    event: date, reference, due, start, offset, daysRemaining, gestationalDays,
    weeks: Math.floor(gestationalDays / 7), days: gestationalDays % 7,
    trimester: gestationalDays < 98 ? 1 : gestationalDays < 196 ? 2 : 3,
    milestones: pregnancyMilestones.map(([day, label]) => ({ day, label, date: addCalendarDays(start, day) })),
  };
}
