import { describe, expect, it } from "vitest";
import { getCountdown } from "./countdown";

describe("getCountdown", () => {
  it("breaks the remaining time into calendar-style units", () => {
    const target = new Date("2027-01-10T10:30:00+05:30");
    const now = new Date(target.getTime() - (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000);

    expect(getCountdown(target, now)).toEqual({
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5,
      isComplete: false,
    });
  });

  it("never shows negative values after the ceremony", () => {
    const target = new Date("2027-01-10T10:30:00+05:30");
    const now = new Date("2027-01-11T10:30:00+05:30");

    expect(getCountdown(target, now)).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isComplete: true,
    });
  });
});
