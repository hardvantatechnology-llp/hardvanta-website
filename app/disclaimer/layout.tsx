import { buildPageMetadata } from "@/lib/seoMetadata";

export const metadata = buildPageMetadata({
  title: "Engineering, Hardware & AI Disclaimer",
  description:
    "Technical liability, life-safety exclusions, AI reliability, and regulatory compliance disclosures for Hardvanta Technologies LLP.",
  path: "/disclaimer",
});

export default function DisclaimerLayout({ children }: { children: React.ReactNode }) {
  return children;
}
