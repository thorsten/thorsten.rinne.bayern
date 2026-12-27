// Takes a screenshot of every project website listed in projects.yml and
// stores it as public/screenshots/<slug>.jpg. A site that cannot be reached
// keeps its previous picture (or the neutral placeholder).

import { chromium } from "@playwright/test";
import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import type { ProjectConfig } from "../src/lib/types.ts";

const ROOT = new URL("../", import.meta.url);
const TARGET = new URL("public/screenshots/", ROOT);

const config = parse(await readFile(new URL("projects.yml", ROOT), "utf8")) as {
  projects: ProjectConfig[];
};
const sites = config.projects.filter((project) => project.website);

await mkdir(TARGET, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL });
const context = await browser.newContext({
  viewport: { width: 1200, height: 750 },
  // Rendered at desktop width, stored at 900 x 563 px to keep the page light.
  deviceScaleFactor: 0.75,
  locale: "de-DE",
  colorScheme: "light",
});

for (const site of sites) {
  const slug = site.repo
    .split("/")[1]!
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
  const page = await context.newPage();
  try {
    await page.goto(`https://${site.website}`, { waitUntil: "networkidle", timeout: 30_000 });
    await page.waitForTimeout(1_000);
    await page.screenshot({
      path: fileURLToPath(new URL(`${slug}.jpg`, TARGET)),
      type: "jpeg",
      quality: 72,
    });
    console.log(`${site.website}: ok`);
  } catch (error) {
    console.warn(`${site.website}: kein Screenshot (${(error as Error).message.split("\n")[0]})`);
  } finally {
    await page.close();
  }
}

await browser.close();
