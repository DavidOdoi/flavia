"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { EstimateForm, type Calculation, type Field, type Values } from "@/components/estimate-form";
import { localCalendarDate } from "@/data/calendar-date";
import { pregnancyTestTiming, type PregnancyTestingInput } from "@/data/pregnancy-test-timing";

const methods: [string, string][] = [
  ["period", "First day of last period"], ["expected", "Expected next period"],
  ["ovulation", "Estimated ovulation"], ["intercourse", "Unknown cycle timing (intercourse date)"],
];
const eventLabels = {
  period: "First day of your last period",
  expected: "Expected next period date",
  ovulation: "Estimated ovulation date",
  intercourse: "Most recent unprotected intercourse date",
};
const initial = { method: "period", period: "", expected: "", ovulation: "", intercourse: "", cycle: "28", luteal: "14", reference: "" };
const dates = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const nhsGuidance = "https://www.nhs.uk/pregnancy/trying-for-a-baby/doing-a-pregnancy-test/";
const fdaGuidance = "https://www.fda.gov/medical-devices/home-use-tests/pregnancy";
const urgentGuidance = "https://www.nhs.uk/conditions/ectopic-pregnancy/symptoms/";

function fields(values: Values): Field[] {
  const method = values.method as keyof typeof eventLabels;
  const result: Field[] = [
    { id: "method", label: "Timing method", options: methods },
    { id: method, label: eventLabels[method], type: "date", max: method === "expected" ? undefined : values.reference },
  ];
  if (method === "period") result.push({ id: "cycle", label: "Usual cycle length (days)", min: 21, max: 45, step: 1 });
  if (method === "ovulation") result.push({ id: "luteal", label: "Estimated luteal phase (days)", min: 1, step: 1 });
  return [...result, { id: "reference", label: "Reference date", type: "date" }];
}

function timingInput(values: Values): PregnancyTestingInput | null {
  switch (values.method) {
    case "period": return { method: "period", event: values.period, cycle: Number(values.cycle) };
    case "expected": return { method: "expected", event: values.expected };
    case "ovulation": return { method: "ovulation", event: values.ovulation, luteal: Number(values.luteal) };
    case "intercourse": return { method: "intercourse", event: values.intercourse };
    default: return null;
  }
}

function timingAssumption(input: PregnancyTestingInput) {
  switch (input.method) {
    case "period": return `Last period date + ${input.cycle} cycle days`;
    case "expected": return "Testing reference uses the expected period date you entered";
    case "ovulation": return `Estimated ovulation + ${input.luteal} assumed luteal-phase days`;
    case "intercourse": return "Most recent unprotected intercourse + 21 days";
  }
}

function calculate(values: Values): Calculation {
  const input = timingInput(values);
  if (!input) return { error: "Choose a supported testing reference method." };
  const result = pregnancyTestTiming(input, values.reference);
  if ("error" in result) return result;
  const remaining = result.daysUntilTesting;
  const distance = Math.abs(remaining);
  const days = `${distance} ${distance === 1 ? "day" : "days"}`;
  const timing = remaining === 0 ? "Reference date reached" : remaining > 0
    ? `${days} until testing reference` : `${days} past testing reference`;
  const rows: [string, string][] = [
    ["Timing method", methods.find(([method]) => method === input.method)![1]],
    ["Reference date", dates.format(result.reference)],
    ["Timing relative to reference", timing],
    ["Calculation", timingAssumption(input)],
  ];
  if (input.method !== "intercourse") rows.push([
    input.method === "expected" ? "Expected period entered" : "Estimated next period", dates.format(result.testing),
  ]);
  if (result.daysPastOvulation !== null) rows.push(["Days past estimated ovulation", `${result.daysPastOvulation} DPO`]);
  return {
    label: "Estimated testing reference date", value: dates.format(result.testing), rows,
    note: remaining > 0
      ? "Follow the instructions for your specific test. A negative result from an early test may need to be repeated after several days."
      : "You’ve reached the calculated testing reference. Home test results can vary. If a test is negative and your period still hasn't arrived, repeat it after several days or contact a healthcare professional.",
  };
}

function Timeline({ values, ready }: { values: Values; ready: boolean }) {
  const input = timingInput(values);
  if (!input || !ready) return null;
  const result = pregnancyTestTiming(input, values.reference);
  if ("error" in result) return null;

  const items = [
    ...(input.method === "expected" ? [] : [{ label: eventLabels[input.method], date: result.event }]),
    { label: "Reference date", date: result.reference },
    { label: "Testing reference", date: result.testing },
  ].sort((a, b) => a.date.getTime() - b.date.getTime());
  return <section className="testing-timeline" aria-label="Testing timeline">
    <h3>Testing timeline</h3>
    <ol>{items.map(({ label, date }) => <li key={label}>
      <span>{dates.format(date)}</span><strong>{label}</strong>
    </li>)}</ol>
  </section>;
}

export function Tool() {
  const [today, setToday] = useState("");
  useEffect(() => { setToday(localCalendarDate(new Date())); }, []);

  return <>
    {today ? <EstimateForm initial={{ ...initial, reference: today }} fields={fields} calculate={calculate} csv={false}
      resultDetails={(values, ready) => <Timeline values={values} ready={ready} />}
      description="Choose the information you have. Use the intercourse method if you’re unsure when your period is due. Recorded events must be on or before the reference date.">
      {(values) => <>
        {values.method === "ovulation" && <p className="formula">The 14-day luteal phase is an editable example assumption. Timing can vary.</p>}
        <details className="testing-explanation">
          <summary>How the dates are calculated</summary>
          <p className="formula">Cycle length or the estimated luteal phase helps estimate the day your period might start.
            When period timing is unknown, the NHS uses 21 days after the most recent unprotected intercourse.
            {values.method === "ovulation" && " The estimated ovulation date counts as zero days past ovulation."}</p>
          <p className="formula"><a href={nhsGuidance}>NHS pregnancy testing guidance</a> · <a href={fdaGuidance}>FDA home pregnancy test information</a></p>
        </details>
        <p className="formula">Dates stay in this browser session. See the <Link href="/calculators/implantation-calculator">Implantation Calculator</Link> for information on earlier timing.</p>
      </>}
    </EstimateForm> : <p className="panel" role="status">Preparing the calculator…</p>}
    <aside className="panel testing-guidance" aria-labelledby="testing-guidance">
      <h2 id="testing-guidance">When to seek care</h2>
      <p>Seek urgent medical care if you could be pregnant and experience severe abdominal pain, unusual bleeding, shoulder-tip pain, or fainting. Get help regardless of the testing timeline.
        {" "}<a href={urgentGuidance}>NHS ectopic pregnancy symptom guidance</a></p>
      <p>If pregnancy prevention is a concern after recent unprotected intercourse, contact a pharmacist or healthcare professional promptly. If you’re receiving fertility treatment, follow your clinic’s testing schedule.</p>
    </aside>
  </>;
}
