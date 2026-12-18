import Navbar from "@/components/navbar/Navbar";
import PartnersSection from "@/components/partners/PartnersSection";
import CTASection from "@/components/cta/CTASection";
import Footer from "@/components/footer/Footer";

import { buildPageMetadata } from "@/lib/seoMetadata";

export const metadata = buildPageMetadata({
  title: "Our Strategic Partners",
  description:
    "Explore Hardvanta Technologies LLP's strategic engineering, semiconductor, manufacturing, and academic research partners.",
  path: "/partners",
});

export default function PartnersPage() {
  return (
    <main className="min-h-screen bg-[#f8fafc] pt-16">
      <Navbar />
      <PartnersSection />
      <CTASection />
      <Footer />
    </main>
  );
}
