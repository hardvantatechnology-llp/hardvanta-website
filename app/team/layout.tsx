import { buildPageMetadata } from "@/lib/seoMetadata";

export const metadata = buildPageMetadata({
  title: "Leadership & Engineering Team",
  description:
    "Meet the founders, hardware architects, and AI systems engineers leading Hardvanta Technologies LLP in Greater Noida, India.",
  path: "/team",
});

export default function TeamLayout({ children }: { children: React.ReactNode }) {
  return children;
}
