import { SubscriptionPlanType, CreditOperationType } from "../types";

export interface PlanConfig {
  id: SubscriptionPlanType;
  name: string;
  priceMonthlyINR: number;
  priceAnnualINR: number;
  creditsPerMonth: number;
  tagline: string;
  popular?: boolean;
  maxWebsites: number;
  features: string[];
}

export const SUBSCRIPTION_PLANS: PlanConfig[] = [
  {
    id: "free",
    name: "Free",
    priceMonthlyINR: 0,
    priceAnnualINR: 0,
    creditsPerMonth: 10,
    tagline: "Get started with foundational AI search visibility",
    popular: false,
    maxWebsites: 1,
    features: [
      "1 Website Property",
      "10 AI Credits / month",
      "Basic Website Health & SEO Audit",
      "Standard AEO Question Simulator",
      "Basic Schema JSON-LD Generator",
      "Community Support",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    priceMonthlyINR: 999,
    priceAnnualINR: 799,
    creditsPerMonth: 100,
    tagline: "For solopreneurs, niche sites & indie creators",
    popular: false,
    maxWebsites: 3,
    features: [
      "3 Website Properties",
      "100 AI Credits / month",
      "Deep Website Visibility Audits",
      "AEO Question Hub & Direct Answers",
      "GEO Local & Citation Analysis",
      "Full JSON-LD Schema Validation",
      "Email Support",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    priceMonthlyINR: 2999,
    priceAnnualINR: 2399,
    creditsPerMonth: 500,
    tagline: "For scaling businesses & growing marketing teams",
    popular: true,
    maxWebsites: 10,
    features: [
      "10 Website Properties",
      "500 AI Credits / month",
      "Complete AEO + GEO + SEO Diagnostics",
      "AI Content Studio (11 Format Generators)",
      "Competitor Gap Analysis (5 Competitors)",
      "Automated Monthly Visibility Reports",
      "Priority Email & Chat Support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    priceMonthlyINR: 7999,
    priceAnnualINR: 6399,
    creditsPerMonth: 2000,
    tagline: "For high-growth SaaS, e-commerce & digital brands",
    popular: false,
    maxWebsites: 25,
    features: [
      "25 Website Properties",
      "2,000 AI Credits / month",
      "Continuous AI Visibility Monitoring",
      "Daily Generative Engine Tracking",
      "Custom Brand Entity Optimization",
      "Exportable White-label Reports (PDF)",
      "Dedicated Technical Account Manager",
    ],
  },
  {
    id: "agency",
    name: "Agency",
    priceMonthlyINR: 14999,
    priceAnnualINR: 11999,
    creditsPerMonth: 10000,
    tagline: "For digital agencies, consultants & large publishers",
    popular: false,
    maxWebsites: 100,
    features: [
      "Unlimited / 100 Website Properties",
      "10,000 AI Credits / month",
      "Multi-tenant Team Seats & Client Portals",
      "Custom Crawler & Grounded Search AI",
      "Raw API Access for CI/CD Pipelines",
      "Custom Enterprise SLA & 24/7 Dedicated Support",
      "Strategy Session with AI Search Specialist",
    ],
  },
];

export const OPERATION_CREDIT_COSTS: Record<CreditOperationType, { credits: number; description: string }> = {
  "Website audit": {
    credits: 5,
    description: "Full crawl and deep multi-pillar AI search visibility diagnostic.",
  },
  "FAQ generation": {
    credits: 2,
    description: "Generate structured conversational FAQs and valid FAQPage schema.",
  },
  "Content generation": {
    credits: 3,
    description: "Generate complete long-form AEO/GEO optimized content pieces.",
  },
  "Competitor analysis": {
    credits: 5,
    description: "Deep crawl and AI gap analysis across up to 5 competitor domains.",
  },
  "Content optimization": {
    credits: 2,
    description: "Structured schema generation or GEO action item optimization.",
  },
  "Report generation": {
    credits: 4,
    description: "Compile and synthesize comprehensive monthly AI visibility report.",
  },
  "AI Query generation": {
    credits: 2,
    description: "Generate prioritized multi-category conversational prompt matrices.",
  },
  "Admin Credit Grant": {
    credits: 0,
    description: "Administrative promotional or goodwill balance grant.",
  },
  "Admin Credit Deduction": {
    credits: 0,
    description: "Administrative credit removal or adjustment.",
  },
  "Admin Balance Adjustment": {
    credits: 0,
    description: "Administrative balance override or correction.",
  },
  "System Refund": {
    credits: 0,
    description: "Automated refund for failed AI generation attempt.",
  },
};

export function getPlanConfig(planId: string = "free"): PlanConfig {
  const normalized = (planId || "free").toLowerCase();
  const plan = SUBSCRIPTION_PLANS.find((p) => p.id === normalized);
  return plan || SUBSCRIPTION_PLANS[0];
}

export function getOperationCost(operation: CreditOperationType | string): number {
  const match = OPERATION_CREDIT_COSTS[operation as CreditOperationType];
  return match ? match.credits : 2;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
