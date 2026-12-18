import { buildPageMetadata } from "@/lib/seoMetadata";

export const metadata = buildPageMetadata({
  title: "Contact Our Engineering Team",
  description:
    "Schedule an embedded systems, PCB layout, Industrial IoT, or Edge AI consultation with Hardvanta Technologies LLP in Greater Noida, India.",
  path: "/contact",
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
