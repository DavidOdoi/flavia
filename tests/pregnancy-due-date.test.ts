import { describe, expect, it } from "vitest";
import { pregnancyDueDate, type PregnancyDatingInput } from "../data/pregnancy-due-date";

const iso = (date: Date) => date.toISOString().slice(0, 10);
const fixtures: [PregnancyDatingInput, string][] = [
  [{ method: "period", event: "2026-12-01", cycle: 28 }, "2027-09-07"],
  [{ method: "period", event: "2026-12-01", cycle: 26 }, "2027-09-05"],
  [{ method: "period", event: "2026-12-01", cycle: 30 }, "2027-09-09"],
  [{ method: "period", event: "2026-12-01", cycle: 32 }, "2027-09-11"],
  [{ method: "conception", event: "2026-12-15" }, "2027-09-07"],
  [{ method: "ultrasound", event: "2027-01-26", weeks: 8, days: 0 }, "2027-09-07"],
  [{ method: "ultrasound", event: "2027-01-29", weeks: 8, days: 3 }, "2027-09-07"],
  [{ method: "period", event: "2028-02-29", cycle: 28 }, "2028-12-05"],
  [{ method: "clinical", event: "2027-09-07" }, "2027-09-07"],
];

describe("pregnancy due date", () => {
  it.each(fixtures)("calculates the due date for %o", (input, expected) => {
    const result = pregnancyDueDate(input, "2028-03-01");
    if ("error" in result) throw new Error(result.error);
    expect(iso(result.due)).toBe(expected);
  });

  it.each([
    ["2026-12-01", 0, 0, 1], ["2026-12-15", 2, 0, 1], ["2027-01-26", 8, 0, 1],
    ["2027-03-02", 13, 0, 1], ["2027-03-08", 13, 6, 1], ["2027-03-09", 14, 0, 2],
    ["2027-06-15", 28, 0, 3], ["2027-08-17", 37, 0, 3], ["2027-08-31", 39, 0, 3],
    ["2027-09-07", 40, 0, 3], ["2027-09-10", 40, 3, 3], ["2027-09-14", 41, 0, 3], ["2027-09-21", 42, 0, 3],
  ])("derives the gestational age on %s", (reference, weeks, days, trimester) => {
    expect(pregnancyDueDate({ method: "clinical", event: "2027-09-07" }, reference))
      .toMatchObject({ weeks, days, trimester });
  });

  it("keeps the supplied period separate from an adjusted start", () => {
    const result = pregnancyDueDate({ method: "period", event: "2026-12-01", cycle: 30 }, "2026-12-05");
    if ("error" in result) throw new Error(result.error);
    expect(iso(result.event)).toBe("2026-12-01");
    expect(iso(result.start)).toBe("2026-12-03");
    expect(result.gestationalDays).toBe(2);
  });

  it("maps term milestones to independent dates", () => {
    const result = pregnancyDueDate({ method: "clinical", event: "2027-09-07" }, "2027-09-10");
    if ("error" in result) throw new Error(result.error);
    expect(result.daysRemaining).toBe(-3);
    expect(result.milestones.map(({ date }) => iso(date))).toEqual([
      "2026-12-01", "2027-03-09", "2027-06-15", "2027-08-17", "2027-08-31", "2027-09-07", "2027-09-14", "2027-09-21",
    ]);
  });

  it.each<[PregnancyDatingInput, string]>([
    [{ method: "period", event: "2028-02-30", cycle: 28 }, "2028-03-01"],
    [{ method: "period", event: "2026-12-01", cycle: 0 }, "2026-12-15"],
    [{ method: "period", event: "2026-12-01", cycle: 30 }, "2026-12-01"],
    [{ method: "conception", event: "2026-12-15" }, "2026-12-14"],
    [{ method: "ultrasound", event: "2027-01-26", weeks: 8, days: 7 }, "2027-01-27"],
    [{ method: "ultrasound", event: "2027-01-26", weeks: 8, days: 0 }, "2027-01-25"],
    [{ method: "clinical", event: "" }, "2027-01-25"],
  ])("rejects invalid dates and measurements %o", (input, reference) => {
    expect(pregnancyDueDate(input, reference)).toHaveProperty("error");
  });
});
