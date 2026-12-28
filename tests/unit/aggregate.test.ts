import {
  ALL,
  barHeights,
  checkState,
  categories,
  featuredProject,
  filterByCategory,
  gridProjects,
  groupByCategory,
  heatLevels,
  kpis,
  languageShares,
  latestReleases,
  sitesWithStatus,
} from "@/lib/aggregate";
import data from "@/data/portfolio.json";
import type { Portfolio } from "@/lib/types";
import { describe, expect, it } from "vitest";

const portfolio = data as Portfolio;

describe("heatLevels", () => {
  it("maps counts to levels 0 to 4", () => {
    expect(heatLevels([0, 1, 5, 10, 20])).toEqual([0, 1, 1, 2, 4]);
  });

  it("stays at zero without commits", () => {
    expect(heatLevels([0, 0])).toEqual([0, 0]);
    expect(heatLevels([])).toEqual([]);
  });
});

describe("barHeights", () => {
  it("scales to the tallest bar and keeps empty weeks visible", () => {
    expect(barHeights([0, 5, 10], 40)).toEqual([2, 20, 40]);
  });
});

describe("project selection", () => {
  it("separates the featured project from the grid", () => {
    expect(featuredProject(portfolio.projects)?.name).toBe("phpMyFAQ");
    expect(gridProjects(portfolio.projects)).toHaveLength(portfolio.projects.length - 1);
  });

  it("lists categories in order of appearance", () => {
    expect(categories(gridProjects(portfolio.projects))).toEqual([
      "Energie",
      "Schwabmünchen",
      "Apps & Tools",
    ]);
  });

  it("filters and groups by category", () => {
    const grid = gridProjects(portfolio.projects);
    expect(filterByCategory(grid, ALL)).toHaveLength(grid.length);
    const energy = filterByCategory(grid, "Energie");
    expect(energy.map((project) => project.name)).toEqual(["Voltopia", "Föhn", "LWZ Cockpit"]);
    expect(groupByCategory(energy)).toEqual([{ name: "Energie", projects: energy }]);
  });

  it("finds the sites that were checked", () => {
    expect(sitesWithStatus(portfolio.projects)).toHaveLength(5);
  });
});

describe("kpis", () => {
  it("sums pull requests and commits over all projects", () => {
    expect(kpis(portfolio).map((kpi) => kpi.value)).toEqual([13, 11, 336]);
  });
});

describe("languageShares", () => {
  it("returns rounded percentages and collects the rest", () => {
    const shares = languageShares(
      {
        TypeScript: { size: 600, color: "#3178c6" },
        PHP: { size: 300, color: "#4F5D95" },
        Rust: { size: 60, color: "#dea584" },
        Shell: { size: 40, color: "#89e051" },
      },
      2,
    );
    expect(shares).toEqual([
      { name: "TypeScript", color: "#3178c6", share: 60 },
      { name: "PHP", color: "#4F5D95", share: 30 },
      { name: "Weitere", color: "#9AA3B2", share: 10 },
    ]);
  });

  it("returns nothing without data", () => {
    expect(languageShares({})).toEqual([]);
  });
});

describe("checkState", () => {
  it("maps GitHub's rollup states", () => {
    expect(checkState("SUCCESS")).toBe("success");
    expect(checkState("FAILURE")).toBe("failure");
    expect(checkState("ERROR")).toBe("failure");
    expect(checkState("PENDING")).toBe("pending");
    expect(checkState("EXPECTED")).toBe("pending");
  });

  it("returns null without checks", () => {
    expect(checkState(null)).toBeNull();
    expect(checkState(undefined)).toBeNull();
  });
});

describe("latestReleases", () => {
  it("lists the newest release per project, newest first", () => {
    const releases = latestReleases(portfolio.projects, 3);
    expect(releases.map((release) => `${release.project} ${release.tag}`)).toEqual([
      "Föhn v1.2.0",
      "Maintenance Agent v1.0.0",
      "Voltopia v0.9.0",
    ]);
  });

  it("skips projects without a release", () => {
    expect(latestReleases(portfolio.projects, 100)).toHaveLength(6);
  });
});
