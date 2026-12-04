import { addCalendarDays, calendarDaysBetween, parseCalendarDate } from "./calendar-date";

export type PregnancyTestingInput =
  | { method: "period"; event: string; cycle: number }
  | { method: "expected"; event: string }
  | { method: "ovulation"; event: string; luteal: number }
  | { method: "intercourse"; event: string };

type PregnancyTestingDates = {
  event: Date;
  reference: Date;
  testing: Date;
  daysUntilTesting: number;
  daysPastOvulation: number | null;
};

export function pregnancyTestTiming(input: PregnancyTestingInput, referenceDate: string): PregnancyTestingDates | { error: string } {
  const event = parseCalendarDate(input.event);
  const reference = parseCalendarDate(referenceDate);
  if (!event || !reference) return { error: "Enter valid calendar dates to calculate a testing reference." };
  if (input.method !== "expected" && event > reference) {
    return { error: "The reference date must be on or after the recorded period, ovulation, or intercourse date." };
  }

  let offset: number;
  switch (input.method) {
    case "period":
      if (!Number.isInteger(input.cycle) || input.cycle < 21 || input.cycle > 45) {
        return { error: "Enter a usual cycle length of 21–45 whole days or choose another method." };
      }
      offset = input.cycle;
      break;
    case "expected":
      offset = 0;
      break;
    case "ovulation":
      if (!Number.isSafeInteger(input.luteal) || input.luteal <= 0) {
        return { error: "Enter an estimated luteal phase of at least one whole day." };
      }
      offset = input.luteal;
      break;
    case "intercourse":
      offset = 21;
      break;
    default:
      return { error: "Choose a supported testing reference method." };
  }

  const testing = addCalendarDays(event, offset);
  if (!Number.isFinite(testing.getTime()) || testing.getUTCFullYear() > 9999) {
    return { error: "The testing reference falls outside the supported calendar range." };
  }

  return {
    event, reference, testing, daysUntilTesting: calendarDaysBetween(reference, testing),
    daysPastOvulation: input.method === "ovulation" ? calendarDaysBetween(event, reference) : null,
  };
}
