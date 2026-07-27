import dynamic from "next/dynamic";
import { Hero } from "../components/Hero";

const Statistics = dynamic(() => import("../components/Statistics").then((mod) => mod.Statistics));
const ExecutionGap = dynamic(() => import("../components/ExecutionGap").then((mod) => mod.ExecutionGap));
const CorePillars = dynamic(() => import("../components/CorePillars").then((mod) => mod.CorePillars));
const Comparison = dynamic(() => import("../components/Comparison").then((mod) => mod.Comparison));
const AIProductivity = dynamic(() => import("../components/AIProductivity").then((mod) => mod.AIProductivity));
const LeadOffer = dynamic(() => import("../components/LeadOffer").then((mod) => mod.LeadOffer));
const CaseStudies = dynamic(() => import("../components/CaseStudies").then((mod) => mod.CaseStudies));

export default function Page() {
  return (
    <>
      <Hero />
      <Statistics />
      <ExecutionGap />
      <CorePillars />
      <Comparison />
      <AIProductivity />
      <LeadOffer />
      <CaseStudies />
    </>
  );
}
