import type { LiveConfig, LiveValue } from "./types.ts";

/**
 * Picks the value a project wants to show from its own JSON API.
 * `path` is a dot path; `count` shows the length of the array found there;
 * `scale` and `digits` convert and round numbers (e.g. kWh to MWh).
 */
export function pickLiveValue(json: unknown, config: LiveConfig): LiveValue | null {
  let value: unknown = json;
  for (const key of config.path.split(".")) {
    if (typeof value !== "object" || value === null) return null;
    value = (value as Record<string, unknown>)[key];
  }
  if (config.count) value = Array.isArray(value) ? value.length : null;

  let text: string;
  if (typeof value === "number" && Number.isFinite(value)) {
    text = (value * (config.scale ?? 1)).toLocaleString("de-DE", {
      maximumFractionDigits: config.digits ?? 0,
    });
  } else if (typeof value === "string" && value !== "") {
    text = value;
  } else {
    return null;
  }
  return { label: config.label, value: text, unit: config.unit ?? "" };
}
