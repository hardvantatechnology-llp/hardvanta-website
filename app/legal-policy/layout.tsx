import { buildPageMetadata } from "@/lib/seoMetadata";

export const metadata = buildPageMetadata({
  title: "Engagement, Refund & Grievance Policy",
  description:
    "B2B engineering milestone billing, NRE and prototype refund terms, and formal DPDP/IT Rules Grievance Officer redressal for Hardvanta Technologies LLP.",
  path: "/legal-policy",
});

export default function LegalPolicyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
