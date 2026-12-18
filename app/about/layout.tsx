import { buildPageMetadata } from "@/lib/seoMetadata";

export const metadata = buildPageMetadata({
  title: "About Hardvanta Technologies LLP",
  description:
    "Learn about Hardvanta Technologies LLP in Greater Noida — our embedded hardware engineering, Industrial IoT, AI systems, and research philosophy.",
  path: "/about",
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
