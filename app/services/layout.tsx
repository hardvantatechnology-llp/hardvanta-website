import { buildPageMetadata } from "@/lib/seoMetadata";

export const metadata = buildPageMetadata({
  title: "Embedded Systems, PCB, IoT & AI Services",
  description:
    "Explore Hardvanta Technologies LLP engineering services: custom PCB design, RTOS firmware, Industrial IoT telemetry, Edge AI, and factory automation.",
  path: "/services",
});

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
