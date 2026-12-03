import {
  Building2, ClipboardCheck, Compass, Gauge, HeartPulse, HelpCircle, Landmark, Layers, LayoutGrid, MessageSquare, Route, ScanSearch,
  ShieldCheck, Truck, UserRound, Users, Wrench, Zap, type LucideIcon,
} from "lucide-react";
import { appPath } from "@/lib/paths";
import { SOLUTIONS, slugOf } from "@/lib/services/catalogue";

/** The website's menu tree, written once for the header, the mobile menu and the footer (migration/PLAN.md section 4.5). */
export type NavLink = { label: string; href: string; note: string; icon: LucideIcon };
export type NavGroup = { heading?: string; links: NavLink[] };
export type NavEntry = { label: string; href: string; groups: NavGroup[] };

export const NAV: NavEntry[] = [
  {
    label: "Capabilities",
    href: "/capabilities",
    groups: [
      {
        links: [
          { label: "Digital Advisory", href: "/capabilities#advisory", note: "Technology leadership", icon: Compass },
          { label: "Global Capability Centre", href: "/capabilities#gcc", note: "Operate better, spend less", icon: Layers },
          { label: "Productivity Engineering", href: "/capabilities#productivity", note: "Automate and accelerate", icon: Zap },
          { label: "All solutions", href: "/#solutions", note: "The nine problems we solve", icon: LayoutGrid },
        ],
      },
    ],
  },
  {
    label: "DPDPA",
    href: "/dpdpa",
    groups: [
      {
        heading: "Check",
        links: [
          { label: "Readiness check", href: "/dpdpa/readiness", note: "Score your gaps in minutes", icon: Gauge },
          { label: "Scan your website", href: appPath("/dpdpa/new"), note: "First 3 scans are free", icon: ScanSearch },
        ],
      },
      {
        heading: "Services",
        links: [
          { label: "Consulting", href: "/dpdpa/services/consulting", note: "Know where you stand", icon: ClipboardCheck },
          { label: "Implementation", href: "/dpdpa/services/implementation", note: "Fix it, safely", icon: Wrench },
          { label: "Governance", href: "/dpdpa/services/governance", note: "Keep it working", icon: ShieldCheck },
        ],
      },
      {
        heading: "Explore",
        links: [
          { label: "By sector", href: "/dpdpa/industries", note: "Sector by sector", icon: Building2 },
          { label: "For organisations", href: "/dpdpa/organisations", note: "By size", icon: Users },
          { label: "For professionals", href: "/dpdpa/professionals", note: "By role", icon: UserRound },
          { label: "FAQ and glossary", href: "/dpdpa/resources", note: "Your questions, answered", icon: HelpCircle },
        ],
      },
    ],
  },
  {
    label: "Industries",
    href: "/industries",
    groups: [
      {
        links: [
          { label: "Healthcare Analytics", href: "/industries#healthcare", note: "Data pipelines, HIPAA-ready", icon: HeartPulse },
          { label: "Global Manufacturing", href: "/industries#manufacturing", note: "Unified GCC delivery", icon: Landmark },
          { label: "Pharma Distribution", href: "/industries#pharma", note: "AI order processing", icon: Truck },
          { label: "Global Mid-market", href: "/industries#midmarket", note: "Scale without headcount", icon: Building2 },
        ],
      },
    ],
  },
  {
    label: "Company",
    href: "/mission",
    groups: [
      {
        links: [
          { label: "Mission", href: "/mission", note: "Why PineBrook exists", icon: Compass },
          { label: "How we close the gap", href: "/mission#approach", note: "Assess, build, operate, scale", icon: Route },
          { label: "Leadership", href: "/mission#leadership", note: "The people behind PineBrook", icon: Users },
          { label: "Contact", href: "/contact", note: "Talk to our leadership team", icon: MessageSquare },
          { label: "Privacy", href: "/privacy", note: "How we handle your data", icon: ShieldCheck },
        ],
      },
    ],
  },
];

/** The footer's Solutions column: the catalogue's nine problems (DPDPA, the tenth service, has its own column), each at its card on Home. */
export const FOOTER_SOLUTIONS = SOLUTIONS.filter((item) => !item.href).map((item) => ({ label: item.title, href: `/#${slugOf(item.title)}` }));

/** Which top-level menu a page belongs to, so the current one is marked. Company covers Mission, Contact and Privacy. */
export function entryIsCurrent(entry: NavEntry, pathname: string | null): boolean {
  if (!pathname) return false;
  if (entry.label === "Company") return ["/mission", "/contact", "/privacy"].some((p) => pathname === p || pathname.startsWith(`${p}/`));
  return pathname === entry.href || pathname.startsWith(`${entry.href}/`);
}
