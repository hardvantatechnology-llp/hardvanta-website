import { buildPageMetadata } from "@/lib/seoMetadata";

export const metadata = buildPageMetadata({
  title: "Terms of Service",
  description:
    "Terms of Service for Hardvanta Technologies LLP covering website usage, intellectual property, MSA/SOW contract precedence, and Greater Noida arbitration.",
  path: "/terms",
});

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
