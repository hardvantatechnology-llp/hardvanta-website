import { buildPageMetadata } from "@/lib/seoMetadata";

export const metadata = buildPageMetadata({
  title: "Industries We Serve",
  description:
    "See how Hardvanta Technologies LLP delivers embedded hardware, IoT, and AI automation for manufacturing, robotics, energy, and deep-tech OEMs.",
  path: "/industries",
});

export default function IndustriesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
