import { ProjectsSection } from "@/components/ProjectsSection";
import data from "@/data/portfolio.json";
import { gridProjects } from "@/lib/aggregate";
import type { Portfolio } from "@/lib/types";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

const portfolio = data as Portfolio;
const projects = gridProjects(portfolio.projects);

function renderSection() {
  render(<ProjectsSection projects={projects} now={portfolio.generatedAt} />);
  return userEvent.setup();
}

describe("ProjectsSection", () => {
  it("shows every project as a card", () => {
    renderSection();
    expect(within(screen.getByTestId("project-cards")).getAllByRole("article")).toHaveLength(12);
    expect(screen.getByText("12 von 12 Repositories")).toBeInTheDocument();
  });

  it("filters by category", async () => {
    const user = renderSection();
    await user.click(screen.getByRole("button", { name: "Schwabmünchen" }));
    expect(screen.getAllByRole("article")).toHaveLength(4);
    expect(screen.getByText("4 von 12 Repositories")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Schwabmünchen" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("switches to the grouped list", async () => {
    const user = renderSection();
    await user.click(screen.getByRole("button", { name: "Liste" }));
    const list = screen.getByTestId("project-list");
    expect(within(list).getAllByRole("article")).toHaveLength(12);
    expect(within(list).getByRole("heading", { name: "Apps & Tools" })).toBeInTheDocument();
    expect(screen.queryByTestId("project-cards")).not.toBeInTheDocument();
  });

  it("links every project to its repository and website", () => {
    renderSection();
    expect(screen.getByRole("link", { name: "Repository von Voltopia" })).toHaveAttribute(
      "href",
      "https://github.com/thorsten/Voltopia",
    );
    expect(screen.getByRole("link", { name: "Website von Voltopia" })).toHaveAttribute(
      "href",
      "https://thorsten.github.io/Voltopia/",
    );
    expect(screen.queryByRole("link", { name: "Website von Föhn" })).not.toBeInTheDocument();
  });

  it("shows the latest release and the CI state of the default branch", () => {
    renderSection();
    expect(screen.getByRole("link", { name: "Release v0.9.0 von Voltopia" })).toHaveAttribute(
      "href",
      "https://github.com/thorsten/Voltopia/releases/tag/v0.9.0",
    );
    expect(screen.getByRole("img", { name: "CI Föhn: Checks fehlgeschlagen" })).toHaveClass(
      "bg-red-600",
    );
    expect(screen.queryByRole("link", { name: /^Release .* von Imposter$/ })).toBeNull();
  });
});
