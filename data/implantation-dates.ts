export function parseCalendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
}

export function addCalendarDays(date: Date, days: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

export function implantationDates(start: Date, cycleLength?: number) {
  const ovulation = cycleLength === undefined ? start : addCalendarDays(start, cycleLength - 15);
  return {
    ovulation,
    nextPeriod: cycleLength === undefined ? null : addCalendarDays(start, cycleLength),
    broader: [addCalendarDays(ovulation, 6), addCalendarDays(ovulation, 12)] as const,
    common: [addCalendarDays(ovulation, 8), addCalendarDays(ovulation, 10)] as const,
  };
}
