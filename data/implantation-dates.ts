import { addCalendarDays } from "./calendar-date";

export { addCalendarDays, parseCalendarDate } from "./calendar-date";

export function implantationDates(start: Date, cycleLength?: number) {
  const ovulation = cycleLength === undefined ? start : addCalendarDays(start, cycleLength - 15);
  return {
    ovulation,
    nextPeriod: cycleLength === undefined ? null : addCalendarDays(start, cycleLength),
    broader: [addCalendarDays(ovulation, 6), addCalendarDays(ovulation, 12)] as const,
    common: [addCalendarDays(ovulation, 8), addCalendarDays(ovulation, 10)] as const,
  };
}
