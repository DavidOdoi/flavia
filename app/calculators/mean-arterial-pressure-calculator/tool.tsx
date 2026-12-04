"use client";

import Link from "next/link";
import { EstimateForm, format, type Calculation, type Field, type Values } from "@/components/estimate-form";
import { estimateMeanArterialPressure, isSeverePressureReading, maxPressureInput } from "@/data/mean-arterial-pressure";

const initial = { systolic: "120", diastolic: "80" };
const fields: Field[] = [
  { id: "systolic", label: "Systolic pressure (mmHg)", min: 0, max: maxPressureInput },
  { id: "diastolic", label: "Diastolic pressure (mmHg)", min: 0, max: maxPressureInput },
];
const pressure = (value: number) => `${format(value, 1)} mmHg`;
const ahaGuidance = "https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/when-to-call-911-for-high-blood-pressure";

function calculate(values: Values): Calculation {
  const systolic = Number(values.systolic);
  const diastolic = Number(values.diastolic);
  if (systolic <= 0 || diastolic <= 0) return { error: "Enter both blood pressures above zero." };
  const estimate = estimateMeanArterialPressure(systolic, diastolic);
  if (!estimate) return { error: "Enter systolic pressure greater than diastolic pressure within the calculator’s input limits." };
  return {
    label: "Estimated mean arterial pressure",
    value: pressure(estimate.mean),
    rows: [
      ["Pulse pressure", pressure(estimate.pulse)],
      ["Blood pressure entered", `${systolic}/${diastolic} mmHg`],
      ["MAP · (SBP + 2 × DBP) ÷ 3", `(${systolic} + 2 × ${diastolic}) ÷ 3 ≈ ${pressure(estimate.mean)}`],
      ["Pulse pressure · SBP − DBP", `${systolic} − ${diastolic} = ${pressure(estimate.pulse)}`],
    ],
    note: "This formula estimates average arterial pressure. Heart rate and the arterial pressure waveform can affect its accuracy.",
  };
}

function ResultDetails({ values, ready }: { values: Values; ready: boolean }) {
  const systolic = Number(values.systolic);
  const diastolic = Number(values.diastolic);
  const estimate = ready ? estimateMeanArterialPressure(systolic, diastolic) : null;

  return <>
    {isSeverePressureReading(systolic, diastolic) && <section className="pressure-guidance" aria-label="Severe blood pressure guidance">
      <h3>Very high blood pressure reading</h3>
      <p>If this reading accompanies chest pain, shortness of breath, sudden weakness, vision changes, or difficulty speaking, call <a href="tel:911">911</a> or your local emergency number now.</p>
      <p>If you have no concerning symptoms, repeat the blood pressure measurement after at least one minute and contact a healthcare professional immediately if it remains very high.</p>
    </section>}
    {estimate && <div className="pressure-chart">
      <div className="pressure-track" aria-hidden="true" />
      <ul aria-label="Mathematical relationship between the pressures">
        <li><span>Diastolic</span><strong>{pressure(diastolic)}</strong></li>
        <li><span>Estimated MAP</span><strong>{pressure(estimate.mean)}</strong></li>
        <li><span>Systolic</span><strong>{pressure(systolic)}</strong></li>
      </ul>
    </div>}
    <p className="formula">Emergency symptoms warrant immediate attention regardless of the calculated MAP.
      {" "}<a href={ahaGuidance}>American Heart Association emergency guidance</a></p>
  </>;
}

export function Tool() {
  return <EstimateForm initial={initial} fields={() => fields} calculate={calculate} resultDetails={(values, ready) => <ResultDetails values={values} ready={ready} />}
    description="The 120/80 mmHg reading is an example. Replace it with both numbers from the same measurement. The calculation accepts pressures above zero through 400 mmHg.">
    {() => <>
      <p className="formula">The <a href="https://www.ncbi.nlm.nih.gov/books/NBK538226/">MAP formula reference</a> describes how this estimate is calculated.</p>
      <p className="formula">For related measurements, see the <Link href="/calculators/heart-rate-zone-calculator">Heart Rate Zone Calculator</Link> and
        the <Link href="/calculators/vo2-max-calculator">VO2 Max Calculator</Link>.</p>
    </>}
  </EstimateForm>;
}
