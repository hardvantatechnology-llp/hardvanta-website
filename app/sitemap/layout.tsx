import { buildPageMetadata } from "@/lib/seoMetadata";

export const metadata = buildPageMetadata({
  title: "Site Map",
  description:
    "Complete public page directory for Hardvanta Technologies LLP across services, R&D, partners, industries, engineering blog, and legal compliance.",
  path: "/sitemap",
});

export default function SitemapLayout({ children }: { children: React.ReactNode }) {
  return children;
}
