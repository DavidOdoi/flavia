import { describe, expect, it } from "vitest";
import { cooperVo2, decimalWalkMinutes, heartRateVo2, rockportVo2 } from "../data/vo2-max";

describe("VO2 max equations", () => {
  it("uses the measured heart rate ratio", () => expect(heartRateVo2(60, 180)).toBeCloseTo(45.9));
  it("uses the full recorded Cooper distance in meters", () => expect(cooperVo2(2400)).toBeCloseTo(42.37));
  it("includes Rockport seconds and applies the research coefficient", () => {
    const time = decimalWalkMinutes(14, 30);
    expect(time).toBe(14.5);
    const female = rockportVo2(154, 35, false, time, 140);
    const male = rockportVo2(154, 35, true, time, 140);
    expect(female).toBeCloseTo(38.19);
    expect(male - female).toBeCloseTo(6.315);
  });
});
