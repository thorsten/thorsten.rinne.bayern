import { Activity } from "@/components/Activity";
import { Footer, Header } from "@/components/Chrome";
import { Featured } from "@/components/Featured";
import { Hero, Kpis } from "@/components/Hero";
import { LiveValues } from "@/components/LiveValues";
import { Operations } from "@/components/Operations";
import { ProjectsSection } from "@/components/ProjectsSection";
import data from "@/data/portfolio.json";
import { featuredProject, gridProjects } from "@/lib/aggregate";
import { formatDateTime } from "@/lib/format";
import type { Portfolio } from "@/lib/types";

const portfolio = data as Portfolio;

export default function Home() {
  const featured = featuredProject(portfolio.projects);
  const now = portfolio.generatedAt;
  return (
    <>
      <Header />
      <main id="top" className="mx-auto max-w-[1240px] px-5 pb-24 sm:px-8">
        <Hero portfolio={portfolio} />
        <Kpis portfolio={portfolio} />
        {featured && <Featured project={featured} now={now} />}
        <LiveValues projects={portfolio.projects} stand={formatDateTime(now)} />
        <ProjectsSection projects={gridProjects(portfolio.projects)} now={now} />
        <Operations portfolio={portfolio} />
        <Activity portfolio={portfolio} />
      </main>
      <Footer generatedAt={now} />
    </>
  );
}
