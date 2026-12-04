"use client";

import Link from "next/link";
import { EstimateForm, format, type Calculation, type Field, type Values } from "@/components/estimate-form";
import { cyclingActivities, cyclingGroups, cyclingSource, speedMatches, stationaryActivity, type CyclingGroup } from "@/data/cycling-activities";
import { cyclingEnergy, kilometersPerMile, rideMinutes, type CyclingSegment } from "@/data/cycling-energy";
import { kgToPounds, poundsToKg } from "@/data/resting-energy";

const maxSegments = 8;
const initial: Values = {
  group: "road", activity: "01030", age: "adult", weight: "70", weightKg: "70", weightUnit: "kg",
  mode: "time", hours: "1", minutes: "0", watts: "",
  distance: "20", speed: "20", distanceKm: "20", speedKm: "20", distanceUnit: "km", count: "2",
};
const activitiesByCode = new Map(cyclingActivities.map((activity) => [activity.code, activity]));
const activityOptions = (group?: string): [string, string][] => cyclingActivities
  .filter((activity) => !group || activity.group === group)
  .map(({ code, label, met, group: activityGroup }) =>
    [code, `${group ? "" : cyclingGroups[activityGroup] + " · "}${label} (${met} MET)`]);

function isIndoor(group: string) {
  return ["stationary", "spin", "virtual"].includes(group);
}

function fields(values: Values): Field[] {
  const methods: [string, string][] = [["time", "Recorded moving time"], ["segments", "Multiple activity segments"]];
  if (!isIndoor(values.group)) methods.splice(1, 0, ["distance", "Distance and average moving speed"]);
  const inputs: Field[] = [
    { id: "age", label: "Age group", options: [["adult", "Adults aged 19–59"], ["other", "Outside ages 19–59"]] },
    { id: "weight", label: "Body weight", min: 0, max: 2205 },
    { id: "weightUnit", label: "Weight unit", options: [["kg", "Kilograms"], ["lb", "Pounds"]] },
    { id: "mode", label: "Ride duration method", options: methods },
  ];
  if (values.mode === "segments") {
    return [...inputs, { id: "count", label: "Number of segments",
      options: Array.from({ length: maxSegments - 1 }, (_, index) => [String(index + 2), String(index + 2)]) },
    ...Array.from({ length: Number(values.count) }, (_, index): Field[] => [
      { id: `activity${index}`, label: `Segment ${index + 1} activity`, options: activityOptions() },
      { id: `time${index}`, label: `Segment ${index + 1} riding minutes`, min: 0, max: 1440 },
    ]).flat()];
  }

  const options = activityOptions(values.group);
  if (values.group === "stationary") options.unshift(["watts", "Enter recorded average power"]);
  inputs.push(
    { id: "group", label: "Cycling activity", options: Object.entries(cyclingGroups) },
    { id: "activity", label: "Recorded intensity", options },
  );
  if (values.activity === "watts") inputs.push({ id: "watts", label: "Recorded average power (watts)", min: 0, max: 3000 });
  if (values.mode === "distance") {
    const divisor = values.distanceUnit === "km" ? 1 : kilometersPerMile;
    return [...inputs,
      { id: "distanceUnit", label: "Distance and speed units", options: [["km", "Kilometers and km/h"], ["mi", "Miles and mph"]] },
      { id: "distance", label: `Distance (${values.distanceUnit})`, min: 0, max: 5000 / divisor },
      { id: "speed", label: `Average moving speed (${values.distanceUnit === "km" ? "km/h" : "mph"})`, min: 0, max: 300 / divisor },
    ];
  }
  return [...inputs, { id: "hours", label: "Riding time (hours)", min: 0, max: 24, step: 1 },
    { id: "minutes", label: "Riding time (extra minutes)", min: 0, max: 59, step: 1 }];
}

function change(values: Values, id: string, value: string) {
  const next = { ...values, [id]: value };
  if (id === "group") {
    next.activity = value === "road" ? "01030" : cyclingActivities.find(({ group }) => group === value)!.code;
    if (isIndoor(value) && next.mode === "distance") next.mode = "time";
  }
  if (id === "mode" && value === "segments") {
    next.activity0 ??= "01030";
    next.activity1 ??= "01009";
    next.time0 ??= "45";
    next.time1 ??= "15";
  }
  if (id === "count") {
    for (let index = 0; index < Number(value); index += 1) {
      next[`activity${index}`] ??= "01030";
      next[`time${index}`] ??= "0";
    }
  }
  if (id === "weight") next.weightKg = value && String(values.weightUnit === "kg" ? Number(value) : poundsToKg(Number(value)));
  if (id === "weightUnit") {
    const kg = Number(values.weightKg);
    next.weight = values.weightKg && String(Number((value === "kg" ? kg : kgToPounds(kg)).toPrecision(12)));
  }
  if (id === "distance" || id === "speed") {
    next[`${id}Km`] = value && String(Number(value) * (values.distanceUnit === "km" ? 1 : kilometersPerMile));
  }
  if (id === "distanceUnit") {
    for (const measurement of ["distance", "speed"]) {
      const canonical = values[`${measurement}Km`];
      next[measurement] = canonical && String(Number((Number(canonical) / (value === "km" ? 1 : kilometersPerMile)).toPrecision(12)));
    }
  }
  return next;
}

type Ride = {
  kg: number;
  result: ReturnType<typeof cyclingEnergy>;
  rows: [string, string][];
  referenceMet: number | null;
  notes: string[];
};

function readRide(values: Values): Ride | { error: string } {
  if (values.age !== "adult") return { error: "These Compendium cycling estimates are intended for adults aged 19–59." };
  const kg = Number(values.weightKg);
  if (!Number.isFinite(kg) || kg <= 0 || kg > 1000) return { error: "Enter a body weight greater than zero and within 1,000 kg (2,204.62 lb)." };

  const notes: string[] = [];
  const rows: [string, string][] = [];
  const segments: CyclingSegment[] = [];
  if (values.mode === "segments") {
    const count = Number(values.count);
    if (!Number.isInteger(count) || count < 2 || count > maxSegments) return { error: "Choose between two and eight segments." };
    for (let index = 0; index < count; index += 1) {
      const activity = activitiesByCode.get(values[`activity${index}`]);
      const time = values[`time${index}`];
      if (!activity || time === "" || !Number.isFinite(Number(time)) || Number(time) < 0 || Number(time) > 1440) {
        return { error: `Choose a supported activity and enter valid riding minutes for segment ${index + 1}.` };
      }
      const minutes = Number(time);
      const { active } = cyclingEnergy(kg, [{ minutes, met: activity.met }]);
      segments.push({ minutes, met: activity.met });
      rows.push([`Segment ${index + 1} · ${activity.code}`, `${activity.label} · ${format(minutes, 1)} min · ${activity.met} MET · ${format(active)} active kcal`]);
    }
  } else {
    const powerLookup = values.group === "stationary" && values.activity === "watts";
    if (powerLookup && (!values.watts || !Number.isFinite(Number(values.watts)) || Number(values.watts) < 0 || Number(values.watts) > 3000)) {
      return { error: "Enter a valid recorded average power in watts." };
    }
    const activity = powerLookup ? stationaryActivity(Number(values.watts)) ?? activitiesByCode.get("01200") :
      activitiesByCode.get(values.activity);
    if (!activity || activity.group !== values.group) return { error: "Choose a supported cycling activity." };
    if (powerLookup && activity.code === "01200") {
      notes.push("The recorded power falls outside the published wattage bands. This result uses the general stationary cycling estimate (6.8 MET).");
    }

    let minutes: number;
    if (values.mode === "distance") {
      const distanceKm = Number(values.distanceKm);
      const speedKm = Number(values.speedKm);
      if (isIndoor(values.group) || !values.distanceKm || !Number.isFinite(distanceKm) || distanceKm < 0 || distanceKm > 5000 ||
        !Number.isFinite(speedKm) || speedKm <= 0 || speedKm > 300) {
        return { error: "Enter an outdoor distance from 0 to 5,000 km and a speed greater than 0 and up to 300 km/h, or their imperial equivalents." };
      }
      minutes = rideMinutes(distanceKm, speedKm);
      const metric = values.distanceUnit === "km";
      const divisor = metric ? 1 : kilometersPerMile;
      rows.push(["Distance", `${format(distanceKm / divisor, 2)} ${values.distanceUnit}`],
        ["Average moving speed", `${format(speedKm / divisor, 2)} ${metric ? "km/h" : "mph"}`]);
      if (!speedMatches(activity, speedKm / kilometersPerMile)) {
        notes.push("Your recorded speed falls outside the selected activity’s published range. Check the activity or speed. The estimate uses your selected MET.");
      }
    } else {
      const hours = Number(values.hours);
      const extraMinutes = Number(values.minutes);
      if (!values.hours || !values.minutes || !Number.isInteger(hours) || hours < 0 || hours > 24 ||
        !Number.isInteger(extraMinutes) || extraMinutes < 0 || extraMinutes > 59) {
        return { error: "Enter whole hours from 0 to 24 and extra minutes from 0 to 59." };
      }
      minutes = hours * 60 + extraMinutes;
    }
    rows.push(["Cycling category", cyclingGroups[values.group as CyclingGroup]], ["Recorded intensity", activity.label],
      ["Published activity", `${activity.met} MET · code ${activity.code}`]);
    segments.push({ minutes, met: activity.met });
  }

  const result = cyclingEnergy(kg, segments);
  if (!Number.isFinite(result.total) || result.minutes < 0 || result.minutes > 1440) {
    return { error: "Enter a riding time between zero and 24 hours. For segmented rides, enter each non-overlapping riding segment once." };
  }
  const referenceMet = segments.length === 1 ? segments[0].met :
    result.minutes > 0 ? segments.reduce((sum, segment) => sum + segment.met * segment.minutes, 0) / result.minutes : null;
  return { kg, result, rows, referenceMet, notes };
}

function calculate(values: Values): Calculation {
  const ride = readRide(values);
  if ("error" in ride) return ride;
  const { result, rows, referenceMet, notes } = ride;
  const hourly = referenceMet === null ? undefined : cyclingEnergy(ride.kg, [{ minutes: 60, met: referenceMet }]);
  if (hourly) rows.push(["Estimated calories per hour", `${format(hourly.active)} active · ${format(hourly.total)} total kcal`]);
  return {
    label: "Estimated active calories", value: `${format(result.active)} kcal`,
    rows: [
      ["Total calories", `${format(result.total)} kcal`], ["Standardized resting component", `${format(result.resting)} kcal`],
      ["Riding time", `${format(result.minutes, 1)} min`], ...rows,
    ],
    note: [...notes, "Educational estimate for adults aged 19–59. The resting component is standardized. Rounded components may differ slightly from the rounded total."].join(" "),
  };
}

function ReferenceTables({ values }: { values: Values }) {
  const ride = readRide(values);
  if ("error" in ride || ride.referenceMet === null) return null;
  const met = ride.referenceMet;
  return <details className="estimate-actions">
    <summary>Show duration and body weight examples</summary>
    <p className="formula">Illustrative estimates using {values.mode === "segments" ? "the time-weighted activity mix" : "your selected activity"} ({format(met, 1)} MET).</p>
    <div className="calculator-table" tabIndex={0} role="region" aria-label="Energy by riding duration">
      <table><thead><tr><th scope="col">Duration</th><th scope="col">Active kcal</th><th scope="col">Total kcal</th></tr></thead>
        <tbody>{[15, 30, 45, 60, 90, 120].map((minutes) => {
          const result = cyclingEnergy(ride.kg, [{ minutes, met }]);
          return <tr key={minutes}><th scope="row">{minutes} min</th><td>{format(result.active)}</td><td>{format(result.total)}</td></tr>;
        })}</tbody>
      </table>
    </div>
    <div className="calculator-table" tabIndex={0} role="region" aria-label="Energy by body weight">
      <table><caption>Estimates for {format(ride.result.minutes, 1)} riding minutes</caption>
        <thead><tr><th scope="col">Weight</th><th scope="col">Active kcal</th><th scope="col">Total kcal</th></tr></thead>
        <tbody>{[50, 60, 70, 80, 90, 100].map((kg) => {
          const result = cyclingEnergy(kg, [{ minutes: ride.result.minutes, met }]);
          return <tr key={kg}><th scope="row">{kg} kg</th><td>{format(result.active)}</td><td>{format(result.total)}</td></tr>;
        })}</tbody>
      </table>
    </div>
  </details>;
}

export function Tool() {
  return <EstimateForm initial={initial} fields={fields} calculate={calculate} change={change}
    description="Replace the example values with your recorded ride. For multiple segments, enter each distinct riding period once and leave out stops.">
    {(values) => <>
      <details className="estimate-actions">
        <summary>How the estimate is calculated</summary>
        <p className="formula">One MET of resting energy equals 3.5 × weight in kg ÷ 200 × riding minutes.
          Multiply by the activity MET for total calories or by (MET − 1) for active calories.
          Activity values come from the <a href={cyclingSource.url}>{cyclingSource.title}</a>.</p>
        <p className="formula">Estimate walking energy with the <Link href="/calculators/steps-to-calories-calculator">Steps to Calories Calculator</Link> or
          explore aerobic fitness with the <Link href="/calculators/vo2-max-calculator">VO2 Max Calculator</Link> and
          the <Link href="/calculators/heart-rate-zone-calculator">Heart Rate Zone Calculator</Link>.
          For daily energy at rest, see the <Link href="/calculators/basal-metabolic-rate-calculator">Basal Metabolic Rate Calculator</Link>.</p>
      </details>
      <ReferenceTables values={values} />
    </>}
  </EstimateForm>;
}
