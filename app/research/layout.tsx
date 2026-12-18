import { buildPageMetadata } from "@/lib/seoMetadata";

export const metadata = buildPageMetadata({
  title: "Research & Development Labs",
  description:
    "Discover Hardvanta Technologies LLP's R&D tracks in embedded silicon, edge AI computer vision, sensor networks, and intelligent automation.",
  path: "/research",
});

export default function ResearchLayout({ children }: { children: React.ReactNode }) {
  return children;
}
