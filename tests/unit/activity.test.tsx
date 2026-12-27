import { Activity } from "@/components/Activity";
import data from "@/data/portfolio.json";
import type { Portfolio, PullRequest } from "@/lib/types";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

const portfolio = data as Portfolio;
const pull: PullRequest = {
  repo: "phpMyFAQ",
  title: "Titel",
  number: 1,
  url: "https://github.com/thorsten/phpMyFAQ/pull/1",
  createdAt: portfolio.generatedAt,
};

function renderPulls(pullRequests: PullRequest[]) {
  render(<Activity portfolio={{ ...portfolio, pullRequests }} />);
}

describe("Activity", () => {
  it("marks pull requests with their check state", () => {
    renderPulls([
      { ...pull, number: 1, checks: "success" },
      { ...pull, number: 2, checks: "failure" },
      { ...pull, number: 3, checks: "pending" },
      { ...pull, number: 4, checks: null },
      { ...pull, number: 5 },
    ]);
    expect(screen.getByRole("img", { name: "Checks erfolgreich" })).toHaveClass("bg-ok");
    expect(screen.getByRole("img", { name: "Checks fehlgeschlagen" })).toHaveClass("bg-red-600");
    expect(screen.getByRole("img", { name: "Checks laufen" })).toHaveClass("bg-amber-500");
    expect(screen.getAllByRole("img", { name: "Keine Checks" })).toHaveLength(2);
  });
});
