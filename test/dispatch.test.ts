import { describe, expect, it } from "vitest";
import { nextDispatchDate } from "../src/lib/dispatch";

const XMAS = [
  "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28",
  "2026-12-31", "2027-01-01", "2027-01-02",
];

describe("nextDispatchDate (Part 2)", () => {
  it("same day when approved on a weekday morning (winter, GMT)", () => {
    expect(nextDispatchDate(new Date("2027-01-11T09:00:00Z"))).toBe("2027-01-11");
  });
  it("next day when approved in the afternoon", () => {
    expect(nextDispatchDate(new Date("2027-01-11T12:30:00Z"))).toBe("2027-01-12");
  });
  it("Friday afternoon goes out on Monday", () => {
    expect(nextDispatchDate(new Date("2027-01-15T13:00:00Z"))).toBe("2027-01-18");
  });
  it("weekend approvals go out on Monday", () => {
    expect(nextDispatchDate(new Date("2027-01-16T09:00:00Z"))).toBe("2027-01-18");
  });
  it("skips closure dates", () => {
    expect(nextDispatchDate(new Date("2026-12-22T13:00:00Z"), XMAS)).toBe("2026-12-29");
  });

  it.each([
    ["2027-01-11T11:59:59.999Z", "2027-01-11"], // Just before noon GMT
    ["2027-01-11T12:00:00.000Z", "2027-01-12"], // Noon GMT
    ["2027-07-12T10:59:59.999Z", "2027-07-12"], // Just before noon BST
    ["2027-07-12T11:00:00.000Z", "2027-07-13"], // Noon BST
  ])("applies the UK midday cutoff to %s", (approvedAt, expected) => {
    expect(nextDispatchDate(new Date(approvedAt))).toBe(expected);
  });

  it("treats 23:00 UTC in summer as midnight on the next UK date", () => {
    expect(nextDispatchDate(new Date("2027-07-12T23:00:00Z"))).toBe("2027-07-13");
  });

  it("skips a closed morning, New Year's Day and the following weekend", () => {
    expect(nextDispatchDate(new Date("2026-12-31T09:00:00Z"), XMAS)).toBe("2027-01-04");
  });

  it("observes the change from BST to GMT over the October weekend", () => {
    expect(nextDispatchDate(new Date("2027-10-29T11:00:00Z"))).toBe("2027-11-01");
    expect(nextDispatchDate(new Date("2027-11-01T11:00:00Z"))).toBe("2027-11-01");
  });

  it("skips a Monday closure after the clocks go forward", () => {
    const approved = new Date("2027-03-27T23:30:00Z");
    expect(nextDispatchDate(approved, ["2027-03-29"])).toBe("2027-03-30");
  });
});
