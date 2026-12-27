import { age, formatDateTime, formatNumber, relativeTime } from "@/lib/format";
import { describe, expect, it } from "vitest";

const now = "2026-12-27T15:00:00Z";
const hoursAgo = (hours: number) => new Date(Date.parse(now) - hours * 3_600_000).toISOString();

describe("relativeTime", () => {
  it.each([
    [0.2, "vor 12 Min."],
    [2, "vor 2 Std."],
    [26, "gestern"],
    [72, "vor 3 Tagen"],
    [24 * 21, "vor 3 Wochen"],
    [24 * 90, "vor 3 Monaten"],
    [24 * 365, "vor 1 Jahr"],
    [24 * 365 * 3, "vor 3 Jahren"],
  ])("formats %d hours ago as %s", (hours, expected) => {
    expect(relativeTime(hoursAgo(hours), now)).toBe(expected);
  });

  it("returns a dash without a date", () => {
    expect(relativeTime(null, now)).toBe("–");
    expect(relativeTime("kein Datum", now)).toBe("–");
  });
});

describe("age", () => {
  it("counts whole days", () => {
    expect(age(hoursAgo(5), now)).toBe("heute");
    expect(age(hoursAgo(30), now)).toBe("1 Tag");
    expect(age(hoursAgo(100), now)).toBe("4 Tage");
  });
});

describe("number and date formatting", () => {
  it("uses German separators", () => {
    expect(formatNumber(1874)).toBe("1.874");
  });

  it("shows the time in Berlin", () => {
    expect(formatDateTime(now)).toBe("27.12.2026, 16:00 Uhr");
  });
});
