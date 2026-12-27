import { pickLiveValue } from "@/lib/live";
import { describe, expect, it } from "vitest";

const json = {
  totals: { kwhSoFar: 13940.86 },
  total: { avgDelay: 2.9 },
  charging: { available: 26 },
  closures: [{}, {}, {}],
  headline: { short: "Nächster Zug in elf Minuten" },
};

describe("pickLiveValue", () => {
  it("scales and rounds numbers", () => {
    const config = {
      label: "PV heute",
      url: "",
      path: "totals.kwhSoFar",
      scale: 0.001,
      digits: 1,
      unit: "MWh",
    };
    expect(pickLiveValue(json, config)).toEqual({ label: "PV heute", value: "13,9", unit: "MWh" });
  });

  it("keeps decimals only when asked to", () => {
    expect(
      pickLiveValue(json, { label: "a", url: "", path: "total.avgDelay", digits: 1 })?.value,
    ).toBe("2,9");
    expect(pickLiveValue(json, { label: "a", url: "", path: "total.avgDelay" })?.value).toBe("3");
  });

  it("counts array entries", () => {
    expect(pickLiveValue(json, { label: "a", url: "", path: "closures", count: true })?.value).toBe(
      "3",
    );
  });

  it("passes text through", () => {
    expect(pickLiveValue(json, { label: "a", url: "", path: "headline.short" })?.value).toBe(
      "Nächster Zug in elf Minuten",
    );
  });

  it("returns null when the path leads nowhere", () => {
    expect(pickLiveValue(json, { label: "a", url: "", path: "solar.pvKw" })).toBeNull();
    expect(pickLiveValue(json, { label: "a", url: "", path: "charging", count: true })).toBeNull();
    expect(pickLiveValue(null, { label: "a", url: "", path: "x" })).toBeNull();
  });
});
