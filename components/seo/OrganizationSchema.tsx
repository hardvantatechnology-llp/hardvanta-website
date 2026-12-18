import { HARDVANTA_FAQS } from "@/lib/faqData";

export default function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": "https://hardvantatechnologies.in/#organization",
        name: "Hardvanta Technologies LLP",
        alternateName: "Hardvanta",
        url: "https://hardvantatechnologies.in",
        logo: {
          "@type": "ImageObject",
          url: "https://hardvantatechnologies.in/logo/hardvanta.png",
        },
        image: "https://hardvantatechnologies.in/images/hero-embedded-lab.jpg",
        description:
          "Research-driven deep-tech engineering firm in Greater Noida, India specializing in Embedded Systems, Multilayer PCB Design, Firmware Engineering, Industrial IoT (IIoT), Edge AI, and Industrial Automation.",
        email: "info@hardvantatechnologies.in",
        telephone: "+91-91705-46395",
        priceRange: "$$",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Plot 046, Knowledge Park 3, Alpha",
          addressLocality: "Greater Noida",
          addressRegion: "Uttar Pradesh",
          postalCode: "201310",
          addressCountry: "IN",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: 28.4744,
          longitude: 77.492,
        },
        areaServed: [
          { "@type": "City", name: "Greater Noida" },
          { "@type": "City", name: "Noida" },
          { "@type": "AdministrativeArea", name: "Delhi NCR" },
          { "@type": "State", name: "Uttar Pradesh" },
          { "@type": "Country", name: "India" },
        ],
        knowsAbout: [
          "Embedded Systems Engineering",
          "Multilayer PCB Design and Layout",
          "RTOS and Bare-Metal Firmware",
          "Industrial Internet of Things (IIoT)",
          "Edge Artificial Intelligence",
          "Industrial Automation Systems",
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Engineering & R&D Services",
          itemListElement: [
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Embedded Systems & PCB Engineering",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Industrial IoT & Smart Telemetry",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "AI-Powered Industrial Systems",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Firmware & Industrial Automation",
              },
            },
          ],
        },
        contactPoint: {
          "@type": "ContactPoint",
          telephone: "+91-91705-46395",
          email: "info@hardvantatechnologies.in",
          contactType: "customer service",
          areaServed: "IN",
          availableLanguage: ["English", "Hindi"],
        },
        sameAs: [
          "https://www.linkedin.com/company/hardvanta-technologies-llp/",
          "https://www.instagram.com/hardvantatechnologies",
        ],
      },
      {
        "@type": "WebSite",
        "@id": "https://hardvantatechnologies.in/#website",
        url: "https://hardvantatechnologies.in",
        name: "Hardvanta Technologies LLP",
        publisher: {
          "@id": "https://hardvantatechnologies.in/#organization",
        },
        inLanguage: "en-IN",
      },
      {
        "@type": "FAQPage",
        "@id": "https://hardvantatechnologies.in/#faq",
        mainEntity: HARDVANTA_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}