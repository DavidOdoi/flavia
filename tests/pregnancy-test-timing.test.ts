import { describe, expect, it } from "vitest";
import { pregnancyTestTiming, type PregnancyTestingInput } from "../data/pregnancy-test-timing";

const fixtures: [PregnancyTestingInput, string][] = [
  [{ method: "period", event: "2026-12-01", cycle: 28 }, "2026-12-29"],
  [{ method: "period", event: "2026-12-01", cycle: 26 }, "2026-12-27"],
  [{ method: "period", event: "2026-12-01", cycle: 32 }, "2027-01-02"],
  [{ method: "ovulation", event: "2026-12-15", luteal: 14 }, "2026-12-29"],
  [{ method: "ovulation", event: "2026-12-15", luteal: 12 }, "2026-12-27"],
  [{ method: "intercourse", event: "2026-12-10" }, "2026-12-31"],
  [{ method: "intercourse", event: "2026-12-20" }, "2027-01-10"],
  [{ method: "intercourse", event: "2028-02-15" }, "2028-03-07"],
  [{ method: "expected", event: "2027-01-05" }, "2027-01-05"],
];

describe("pregnancy test timing", () => {
  it.each(fixtures)("calculates a reference using %o", (input, expected) => {
    const result = pregnancyTestTiming(input, "2028-03-01");
    if ("error" in result) throw new Error(result.error);
    expect(result.testing.toISOString().slice(0, 10)).toBe(expected);
  });

  it.each([
    ["2026-12-15", 14, 0],
    ["2026-12-25", 4, 10],
    ["2026-12-29", 0, 14],
    ["2027-01-01", -3, 17],
  ])("calculates relative timing for %s", (reference, daysUntilTesting, daysPastOvulation) => {
    expect(pregnancyTestTiming({ method: "ovulation", event: "2026-12-15", luteal: 14 }, reference))
      .toMatchObject({ daysUntilTesting, daysPastOvulation });
  });

  it("accepts a future expected period without inferring ovulation", () => {
    expect(pregnancyTestTiming({ method: "expected", event: "2027-01-05" }, "2026-12-29"))
      .toMatchObject({ daysUntilTesting: 7, daysPastOvulation: null });
    expect(pregnancyTestTiming({ method: "intercourse", event: "2026-12-15" }, "2026-12-29"))
      .toMatchObject({ daysUntilTesting: 7, daysPastOvulation: null });
  });

  it.each([
    { method: "expected", event: "2028-02-30" },
    { method: "intercourse", event: "2028-03-02" },
    { method: "period", event: "2028-02-15", cycle: 0 },
    { method: "period", event: "2028-02-15", cycle: 28.5 },
    { method: "period", event: "2028-02-15", cycle: 46 },
    { method: "ovulation", event: "2028-02-15", luteal: 0 },
    { method: "ovulation", event: "2028-02-15", luteal: 1.5 },
    { method: "ovulation", event: "2028-02-15", luteal: 100000000 },
    { method: "intercourse", event: "" },
  ] satisfies PregnancyTestingInput[])("rejects invalid inputs %o", (input) => {
    expect(pregnancyTestTiming(input, "2028-03-01")).toHaveProperty("error");
  });

  it("rejects invalid reference dates", () => {
    expect(pregnancyTestTiming({ method: "expected", event: "2027-01-05" }, "2026-12-32")).toHaveProperty("error");
  });
});
