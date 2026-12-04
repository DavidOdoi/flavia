import { describe, expect, it } from "vitest";
import { implantationDates, parseCalendarDate } from "../data/implantation-dates";

describe("implantation dates", () => {
  it("uses the period start as cycle day one", () => {
    const result = implantationDates(parseCalendarDate("2026-12-01")!, 28);
    expect(result.ovulation.toISOString().slice(0, 10)).toBe("2026-12-14");
    expect(result.nextPeriod?.toISOString().slice(0, 10)).toBe("2026-12-29");
  });

  it("spans a leap day and rejects impossible dates", () => {
    const { broader, common } = implantationDates(parseCalendarDate("2024-02-22")!);
    expect(broader.map((date) => date.toISOString().slice(0, 10))).toEqual(["2024-02-28", "2024-03-05"]);
    expect(common.map((date) => date.toISOString().slice(0, 10))).toEqual(["2024-03-01", "2024-03-03"]);
    expect(parseCalendarDate("2026-02-29")).toBeNull();
  });
});
