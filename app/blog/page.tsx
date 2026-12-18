import Blog from "../Blog";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";

import { buildPageMetadata } from "@/lib/seoMetadata";

export const metadata = buildPageMetadata({
  title: "Engineering Blog & Insights",
  description:
    "Short, practical reads on embedded systems, Industrial IoT, multilayer PCB design, RTOS firmware, and Edge AI that ships.",
  path: "/blog",
});

export default function BlogPage() {
  return (
    <>
      <Navbar />
      <Blog />
      <Footer />
    </>
  );
}