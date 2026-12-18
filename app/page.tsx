import Navbar from "@/components/navbar/Navbar";
import Hero from "@/components/hero/Hero";
import AboutPage from "@/app/about/page";
import ServicesPage from "@/app/services/page";
import ResearchPage from "@/app/research/page";
import TeamPreview from "@/components/team/TeamPreview";
import TestimonialsSection from "@/components/testimonials/TestimonialsSection";
import FAQSection from "@/components/faq/FAQSection";
import CTASection from "@/components/cta/CTASection";
import Footer from "@/components/footer/Footer";

export default function Home() {
  return (
    <main className="home-page">
      <Navbar />

      <section id="home" className="home-section hero-home-section">
        <Hero />
      </section>

      <section id="about" className="home-section below-fold-section">
        <AboutPage />
      </section>

      <section id="services" className="home-section below-fold-section">
        <ServicesPage />
      </section>

      <section id="research" className="home-section below-fold-section">
        <ResearchPage />
      </section>

      <section id="team" className="home-section below-fold-section">
        <TeamPreview />
      </section>

      <div className="below-fold-section">
        <TestimonialsSection />
      </div>

      <div className="below-fold-section">
        <FAQSection />
      </div>

      <div className="below-fold-section">
        <CTASection />
      </div>

      <Footer />
    </main>
  );
}
