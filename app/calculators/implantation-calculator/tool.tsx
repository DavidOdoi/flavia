"use client";

import { downloadFile } from "@/components/calculator-download";
import { EstimateForm, type Field, type Values } from "@/components/estimate-form";
import { addCalendarDays, implantationDates, parseCalendarDate } from "@/data/implantation-dates";

const initial = { method: "ovulation", ovulation: "", period: "", cycle: "28", predictability: "predictable" };
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

function fields(values: Values): Field[] {
  const method: Field = { id: "method", label: "Date estimate based on", options: [
    ["ovulation", "Ovulation date"], ["cycle", "Last menstrual period"],
  ] };
  if (values.method === "ovulation") return [method, { id: "ovulation", label: "Known or estimated ovulation date", type: "date" }];
  const predictability: Field = { id: "predictability", label: "Are your cycles generally predictable?", options: [
    ["predictable", "Yes"], ["unpredictable", "No or unsure"],
  ] };
  return values.predictability === "unpredictable" ? [method, predictability] : [
    method, predictability, { id: "period", label: "First day of last menstrual period", type: "date" },
    { id: "cycle", label: "Average cycle length (days)", min: 21, max: 45, step: 1 },
  ];
}

function getDates(values: Values) {
  const cycle = values.method === "cycle";
  if (cycle && (values.predictability !== "predictable" || !/^\d+$/.test(values.cycle) ||
    Number(values.cycle) < 21 || Number(values.cycle) > 45)) return null;
  const start = parseCalendarDate(cycle ? values.period : values.ovulation);
  return start ? implantationDates(start, cycle ? Number(values.cycle) : undefined) : null;
}

function calculate(values: Values) {
  if (values.method === "cycle" && values.predictability === "unpredictable") {
    return { error: "Calendar estimates are less useful when cycles vary. Choose the ovulation date method if you have an ovulation estimate." };
  }
  const dates = getDates(values);
  if (!dates) return { error: "Enter a valid calendar date and check the cycle length if you selected the period method." };
  const range = (window: readonly [Date, Date]) => `${dateFormat.format(window[0])} – ${dateFormat.format(window[1])}`;
  const rows: [string, string][] = [
    ["Commonly observed timing · 8–10 days past ovulation", range(dates.common)],
    [dates.nextPeriod ? "Calendar-estimated ovulation" : "Ovulation date entered", dateFormat.format(dates.ovulation)],
  ];
  if (dates.nextPeriod) rows.push(["Average cycle length", `${values.cycle} days`], ["Assumed luteal phase", "14 days"],
    ["Estimated next period", dateFormat.format(dates.nextPeriod)]);
  if (dates.ovulation > new Date()) rows.push(["Date context", "Future planning estimate"]);
  return { label: "Estimated implantation window", value: range(dates.broader), rows,
    note: "This window applies only if conception occurred. A pregnancy test gives information about pregnancy. Testing early can produce a false negative." };
}

function downloadCalendar(window: readonly [Date, Date]) {
  const date = (value: Date) => value.toISOString().slice(0, 10).replaceAll("-", "");
  downloadFile("implantation-estimate.ics", [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Flavia Wellness//Implantation Calculator//EN", "BEGIN:VEVENT",
    `UID:${crypto.randomUUID()}@wellnessbyflavia.com`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, "")}`,
    `DTSTART;VALUE=DATE:${date(window[0])}`, `DTEND;VALUE=DATE:${date(addCalendarDays(window[1], 1))}`,
    "SUMMARY:Estimated implantation window", "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n"), "text/calendar;charset=utf-8");
}

export function Tool() {
  return <>
    <EstimateForm initial={initial} fields={fields} calculate={calculate} csv={false}
      description="Enter a date to see the estimated 6–12 day window after ovulation. Inputs stay in this browser session.">
      {(values) => {
        const dates = getDates(values);
        return dates && <details className="estimate-actions"><summary>View days past ovulation</summary>
          <ol start={6}>{Array.from({ length: 7 }, (_, index) => index + 6).map((day) =>
            <li key={day}>{dateFormat.format(addCalendarDays(dates.ovulation, day))}
              {day >= 8 && day <= 10 ? " · commonly observed timing" : ""}</li>)}</ol>
          <button type="button" className="button button-outline" onClick={() => downloadCalendar(dates.broader)}>Download calendar window</button>
        </details>;
      }}
    </EstimateForm>
    <p className="formula">If you could be pregnant and have severe abdominal pain, fainting, or heavy bleeding, seek urgent medical care.</p>
  </>;
}
