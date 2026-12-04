"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { EstimateForm, type Calculation, type Field, type Values } from "@/components/estimate-form";
import { localCalendarDate } from "@/data/calendar-date";
import { pregnancyDueDate, type PregnancyDatingInput } from "@/data/pregnancy-due-date";

const methods: [string, string][] = [
  ["period", "Last menstrual period"], ["conception", "Estimated conception or ovulation"],
  ["ultrasound", "Gestational age from an ultrasound report"], ["clinical", "Clinician-established due date"],
];
const initial = { method: "period", period: "", conception: "", scan: "", clinical: "", cycle: "28", weeks: "", days: "0", reference: "" };
const dates = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const milestonesReference = "https://www.nichd.nih.gov/ncmhep/initiatives/know-your-terms/about";
const ordinal = ["", "First", "Second", "Third"];

function fields(values: Values): Field[] {
  const common: Field[] = [{ id: "method", label: "Dating method", options: methods }];
  switch (values.method) {
    case "period":
      common.push(
        { id: "period", label: "First day of your last period", type: "date", max: values.reference },
        { id: "cycle", label: "Regular cycle length (days)", min: 20, max: 44, step: 1 },
      );
      break;
    case "conception":
      common.push({ id: "conception", label: "Estimated conception or ovulation date", type: "date", max: values.reference });
      break;
    case "ultrasound":
      common.push(
        { id: "scan", label: "Ultrasound date", type: "date", max: values.reference },
        { id: "weeks", label: "Reported completed gestational weeks", min: 0, step: 1 },
        { id: "days", label: "Reported additional gestational days", min: 0, max: 6, step: 1 },
      );
      break;
    case "clinical":
      common.push({ id: "clinical", label: "Clinician-established due date", type: "date" });
      break;
  }
  return [...common, { id: "reference", label: "Reference date", type: "date" }];
}

function datingInput(values: Values): PregnancyDatingInput | null {
  switch (values.method) {
    case "period":
      return { method: "period", event: values.period, cycle: Number(values.cycle) };
    case "conception":
      return { method: "conception", event: values.conception };
    case "ultrasound":
      return { method: "ultrasound", event: values.scan, weeks: Number(values.weeks), days: Number(values.days) };
    case "clinical":
      return { method: "clinical", event: values.clinical };
    default:
      return null;
  }
}

function formatBreakdown(input: PregnancyDatingInput, offset: number, event: Date) {
  const date = dates.format(event);
  if (input.method === "period") return `${date} + 280 days + (${input.cycle} − 28) days`;
  if (input.method === "conception") return `${date} + 266 days`;
  if (input.method === "ultrasound") {
    return `${date} + (${offset} days) · 280 minus the reported ${input.weeks} weeks and ${input.days} days`;
  }
  return `Existing due date of ${date}`;
}

function calculate(values: Values): Calculation {
  const input = datingInput(values);
  if (!input) return { error: "Choose a supported dating method." };
  const result = pregnancyDueDate(input, values.reference);
  if ("error" in result) return result;
  const { daysRemaining } = result;
  const timing = daysRemaining === 0 ? "Estimated due date" : daysRemaining > 0
    ? `${daysRemaining} ${daysRemaining === 1 ? "day" : "days"} until the estimated date`
    : `${-daysRemaining} ${daysRemaining === -1 ? "day" : "days"} beyond the estimated date`;
  const rows: [string, string][] = [
    ["Gestational age at reference date", `${result.weeks}w ${result.days}d`],
    ["Reference date", dates.format(result.reference)],
    ["Due date timing", timing],
    ["Trimester", ordinal[result.trimester]],
    ["Dating method", methods.find(([method]) => method === input.method)![1]],
    ["Calculation", formatBreakdown(input, result.offset, result.event)],
    ["Calculated dating reference start", dates.format(result.start)],
  ];
  if (input.method === "period") rows.push(["Recorded first day of last period", dates.format(result.event)]);
  return {
    label: input.method === "clinical" ? "Clinician-established due date" : "Estimated due date",
    value: dates.format(result.due), rows,
    note: result.gestationalDays >= 294
      ? "This reference date is 42 weeks or more after the calculated dating start. Review the dates and follow your maternity care team’s guidance."
      : "This is an educational timeline. Follow the due date and maternity care plan established by your healthcare professional.",
  };
}

function Timeline({ values, ready }: { values: Values; ready: boolean }) {
  const input = datingInput(values);
  if (!ready || !input) return null;
  const result = pregnancyDueDate(input, values.reference);
  if ("error" in result) return null;
  return <section className="due-date-timeline" aria-label="Pregnancy timeline">
    <h3>Pregnancy timeline</h3>
    <ol className="due-date-trimesters">
      {["Weeks 0–13", "Weeks 14–27", "Week 28 onward"].map((label, index) => <li key={label} aria-current={index + 1 === result.trimester ? "step" : undefined}>
        <strong>{ordinal[index + 1]} trimester</strong><span>{label}</span>
      </li>)}
    </ol>
    <details>
      <summary>View all gestational milestones</summary>
      <dl className="result-breakdown">{result.milestones.map(({ day, label, date }) => <div key={day}>
        <dt>{label}<small>{Math.floor(day / 7)}w 0d</small></dt><dd>{dates.format(date)}</dd>
      </div>)}</dl>
    </details>
    <p className="formula">Reference milestones describe gestational timing.
      {" "}<a href={milestonesReference}>NICHD term pregnancy definitions</a></p>
  </section>;
}

export function Tool() {
  const [today, setToday] = useState("");
  useEffect(() => { setToday(localCalendarDate(new Date())); }, []);
  return <>
    {today ? <EstimateForm initial={{ ...initial, reference: today }} fields={fields} calculate={calculate}
      resultDetails={(values, ready) => <Timeline values={values} ready={ready} />}
      description="Use dates from your records. If your cycles are irregular or a fertility clinic has established your due date, use the clinician-established dating option when available.">
      {() => <p className="formula">Pregnancy dates stay in this browser session. See
        {" "}<a href="https://doi.org/10.1097/AOG.0000000000002046">ACOG’s pregnancy dating guidance</a> or
        the <Link href="/calculators/implantation-calculator">Implantation Calculator</Link> for information on earlier timing.</p>}
    </EstimateForm> : <p className="panel" role="status">Preparing the calculator…</p>}
    <p className="formula due-date-warning">For concerning symptoms during pregnancy, see the
      {" "}<a href="https://www.cdc.gov/hearher/maternal-warning-signs/index.html">CDC’s urgent maternal warning signs</a>.</p>
  </>;
}
