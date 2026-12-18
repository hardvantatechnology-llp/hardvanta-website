export interface BrandConfig {
  companyName: string;
  legalEntityName: string;
  subTitle: string;
  tagline: string;
  logoUrl: string;
  navbarCtaLabel: string;
  navbarCtaHref: string;
  footerDescription: string;
  address: string;
  phone: string;
  email: string;
  linkedinUrl: string;
  copyrightText: string;
}

export interface HeroConfig {
  tag: string;
  headlinePrefix: string;
  headlineHighlight: string;
  headlineSuffix: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  imageUrl: string;
  imageAlt: string;
  imageCaption: string;
}

export interface AboutFeatureItem {
  title: string;
  subtitle: string;
  iconKey: "cpu" | "brain" | "factory" | "shield";
}

export interface AboutConfig {
  badge: string;
  headingLine1: string;
  headingHighlight: string;
  paragraph1: string;
  paragraph2: string;
  ctaLabel: string;
  ctaHref: string;
  features: AboutFeatureItem[];
  coreTitle: string;
  coreSubtitle: string;
}

export interface ServiceItem {
  title: string;
  description: string;
  image: string;
}

export interface ServicesConfig {
  tag: string;
  heading: string;
  items: ServiceItem[];
}

export interface ResearchItem {
  title: string;
  description: string;
  image: string;
}

export interface ResearchConfig {
  tag: string;
  heading: string;
  items: ResearchItem[];
}

export interface PartnerItem {
  name: string;
  category: string;
  description: string;
  tier: string;
  website: string;
}

export interface PartnersConfig {
  tag: string;
  headingLine1: string;
  headingHighlight: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  items: PartnerItem[];
}

export interface TeamMemberItem {
  name: string;
  role: string;
  image: string;
  description: string;
  linkedin: string;
}

export interface TeamConfig {
  badge: string;
  heading: string;
  description: string;
  ctaTitle: string;
  ctaDescription: string;
  ctaButtonLabel: string;
  members: TeamMemberItem[];
}

export interface TestimonialItem {
  clientName: string;
  role: string;
  company: string;
  sector: string;
  location: string;
  quote: string;
  outcome: string;
}

export interface TestimonialsConfig {
  badge: string;
  headingLine1: string;
  headingHighlight: string;
  description: string;
  items: TestimonialItem[];
}

export interface IndustryItem {
  title: string;
  description: string;
  iconKey: "factory" | "bot" | "wifi" | "rocket" | "flask" | "cpu";
}

export interface IndustriesConfig {
  eyebrow: string;
  headingLine1: string;
  headingHighlight: string;
  description: string;
  items: IndustryItem[];
}

export interface BlogPostItem {
  slug: string;
  tag: string;
  tagClass: "ai" | "embedded" | "iot" | "pcb" | "robotics" | "startup";
  title: string;
  excerpt: string;
  date: string;
  read: string;
}

export interface BlogConfig {
  eyebrow: string;
  headingPrefix: string;
  headingHighlight: string;
  description: string;
  featured: BlogPostItem;
  posts: BlogPostItem[];
}

export interface CtaConfig {
  tag: string;
  headingLine1: string;
  headingHighlight: string;
  headingLine3: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
}

export interface LegalConfig {
  entityLegalName: string;
  llpinOrReg: string;
  registeredOffice: string;
  jurisdictionCity: string;
  effectiveDate: string;
  lastUpdatedDate: string;
  minimumAgeYears: number;
  grievanceOfficerName: string;
  grievanceOfficerRole: string;
  grievanceOfficerEmail: string;
  grievanceResponseDays: number;
  privacyIntroNote: string;
  termsDisclaimerNote: string;
  engineeringSafetyNote: string;
  refundEngagementNote: string;
}

export interface SiteContent {
  brand: BrandConfig;
  hero: HeroConfig;
  about: AboutConfig;
  services: ServicesConfig;
  research: ResearchConfig;
  partners: PartnersConfig;
  team: TeamConfig;
  testimonials: TestimonialsConfig;
  industries: IndustriesConfig;
  blog: BlogConfig;
  cta: CtaConfig;
  legal: LegalConfig;
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brand: {
    companyName: "HARDVANTA",
    legalEntityName: "Hardvanta Technologies LLP",
    subTitle: "TECHNOLOGIES LLP",
    tagline: "ENGINEERING INTELLIGENCE",
    logoUrl: "/logo/hardvanta.png",
    navbarCtaLabel: "Get In Touch",
    navbarCtaHref: "/contact",
    footerDescription:
      "Research-driven engineering firm focused on Embedded Systems, AI-powered solutions, and Industrial IoT for next-generation industries.",
    address:
      "Plot 046, Knowledge Park 3, Alpha, Greater Noida, Uttar Pradesh – 201310, India",
    phone: "+91 91705 46395",
    email: "info@hardvantatechnologies.in",
    linkedinUrl:
      "https://www.linkedin.com/company/hardvanta-technologies-llp/posts/?feedView=all",
    copyrightText: "© 2026 Hardvanta Technologies LLP. All Rights Reserved.",
  },
  hero: {
    tag: "INNOVATE ◆ ENGINEER ◆ EMPOWER",
    headlinePrefix: "Engineering",
    headlineHighlight: "Intelligent Systems",
    headlineSuffix: "For The Next Industrial Revolution",
    description:
      "Building next-generation Embedded Systems, Artificial Intelligence, Industrial IoT, PCB Engineering, Firmware Platforms, and Intelligent Automation infrastructure for modern enterprises.",
    primaryCtaLabel: "Explore Services",
    primaryCtaHref: "/services",
    secondaryCtaLabel: "Schedule Consultation",
    secondaryCtaHref: "/contact",
    imageUrl: "/images/hero-embedded-lab.jpg",
    imageAlt:
      "Hardvanta Technologies LLP embedded hardware and industrial AI inspection workbench",
    imageCaption: "Embedded Hardware · Industrial IoT · Edge AI Systems",
  },
  about: {
    badge: "About Hardvanta",
    headingLine1: "Engineering Intelligence",
    headingHighlight: "For Future-Ready Industries",
    paragraph1:
      "Hardvanta Technologies LLP is a research-driven engineering company focused on Embedded Systems, IoT Development, PCB Design, Firmware Engineering, Artificial Intelligence, and Industrial Automation.",
    paragraph2:
      "We combine hardware precision with intelligent software systems to engineer scalable technologies that accelerate industrial modernization, operational automation, and digital transformation.",
    ctaLabel: "Meet Leadership Team",
    ctaHref: "/team",
    features: [
      {
        title: "Embedded Hardware",
        subtitle: "Architecture & Prototyping",
        iconKey: "cpu",
      },
      {
        title: "AI-Powered Systems",
        subtitle: "Real-Time Inference",
        iconKey: "brain",
      },
      {
        title: "Industrial Automation",
        subtitle: "Zero-Downtime Infra",
        iconKey: "factory",
      },
      {
        title: "Research Engineering",
        subtitle: "Proprietary IP Core",
        iconKey: "shield",
      },
    ],
    coreTitle: "Hardvanta Core",
    coreSubtitle: "Hardware · Firmware · Edge AI",
  },
  services: {
    tag: "Our Expertise",
    heading: "Core Engineering Solutions",
    items: [
      {
        title: "Embedded Systems",
        description:
          "Intelligent embedded solutions, firmware engineering, hardware integration, and real-time system development.",
        image: "/images/service-embedded-pcb.jpg",
      },
      {
        title: "IoT Development",
        description:
          "End-to-end IoT ecosystem development for smart industrial systems, monitoring, and connected devices.",
        image: "/images/service-iot-industrial.jpg",
      },
      {
        title: "PCB Design",
        description:
          "Professional PCB prototyping, circuit architecture, testing, and electronics engineering solutions.",
        image: "/images/hero-embedded-lab.jpg",
      },
      {
        title: "Firmware Development",
        description:
          "Scalable firmware solutions optimized for embedded devices, automation systems, and industrial hardware.",
        image: "/images/service-embedded-pcb.jpg",
      },
      {
        title: "AI Solutions",
        description:
          "Artificial Intelligence solutions focused on automation, predictive systems, analytics, and smart technologies.",
        image: "/images/service-ai-systems.jpg",
      },
      {
        title: "Industrial Automation",
        description:
          "Smart industrial automation systems designed to improve operational intelligence and efficiency.",
        image: "/images/service-firmware-automation.jpg",
      },
    ],
  },
  research: {
    tag: "Innovation & Research",
    heading: "Advancing Intelligent Technology",
    items: [
      {
        title: "Artificial Intelligence",
        description:
          "AI-driven intelligent systems, predictive analytics, smart automation, and adaptive technologies for modern industries.",
        image: "/images/service-ai-systems.jpg",
      },
      {
        title: "Industrial IoT",
        description:
          "Connected industrial ecosystems, sensor networks, smart monitoring, and scalable IoT infrastructure solutions.",
        image: "/images/service-iot-industrial.jpg",
      },
      {
        title: "Embedded Innovation",
        description:
          "Next-generation embedded hardware, firmware engineering, PCB innovation, and real-time intelligent systems.",
        image: "/images/service-embedded-pcb.jpg",
      },
      {
        title: "Automation Systems",
        description:
          "Industrial automation platforms, intelligent process control, and smart operational transformation solutions.",
        image: "/images/service-firmware-automation.jpg",
      },
      {
        title: "Smart Electronics",
        description:
          "Research in advanced electronics, intelligent device engineering, and integrated smart hardware systems.",
        image: "/images/hero-embedded-lab.jpg",
      },
      {
        title: "Future Technologies",
        description:
          "Research-driven innovation focused on scalable engineering, emerging technologies, and intelligent digital transformation.",
        image: "/images/service-ai-systems.jpg",
      },
    ],
  },
  partners: {
    tag: "Strategic Ecosystem",
    headingLine1: "Trusted Collaborations &",
    headingHighlight: "Our Partners",
    description:
      "We collaborate with semiconductor ecosystems, industrial manufacturing facilities, academic research centers, and OEM product teams to take hardware from schematic to deployment.",
    ctaLabel: "Become a Partner",
    ctaHref: "/contact",
    items: [
      {
        name: "Silicon & MCU Ecosystem",
        category: "Semiconductor & Edge Compute",
        description:
          "Reference design integration across ARM Cortex-M, RISC-V, ESP32, and industrial SoC platforms for low-latency edge systems.",
        tier: "Technology Partner",
        website: "/contact",
      },
      {
        name: "EMS & Precision PCB Fab",
        category: "Manufacturing & Assembly",
        description:
          "High-reliability multi-layer PCB fabrication, DFM validation, SMT assembly, and automated optical inspection for production runs.",
        tier: "Manufacturing Partner",
        website: "/contact",
      },
      {
        name: "Industrial Automation Integrators",
        category: "Factory & Plant Modernization",
        description:
          "Field deployment of PLC telemetry gateways, predictive maintenance sensors, and SCADA-ready automation retrofits.",
        tier: "Deployment Partner",
        website: "/contact",
      },
      {
        name: "Academic & R&D Laboratories",
        category: "Applied Engineering Research",
        description:
          "Joint prototyping programs, embedded systems lab infrastructure, and applied AI hardware validation across Knowledge Park.",
        tier: "Research Partner",
        website: "/contact",
      },
    ],
  },
  team: {
    badge: "Expert Team",
    heading: "Meet Our Leadership",
    description:
      "The visionaries and innovators driving the next generation of intelligent engineering systems.",
    ctaTitle: "Want to meet the entire crew?",
    ctaDescription:
      "Our ecosystem is built by passionate engineers, hardware architects, and AI researchers working collaboratively to shape intelligent infrastructure.",
    ctaButtonLabel: "Visit Full Team",
    members: [
      {
        name: "Priya Saini",
        role: "Founder",
        image: "/team/priya_saini.jpeg",
        description:
          "Leading Hardvanta Technologies LLP with a strong vision focused on innovation, intelligent systems, and future-ready engineering solutions.",
        linkedin:
          "https://www.linkedin.com/in/priya-saini-5b9159308/?skipRedirect=true",
      },
      {
        name: "Abhishek Patel",
        role: "Co-Founder",
        image: "/team/abhishek_patel.jpeg",
        description:
          "Driving engineering excellence, scalable product development, and advanced technology research across multiple domains.",
        linkedin: "https://www.linkedin.com/in/abhishek-patel-49354a258",
      },
      {
        name: "Salman Ansari",
        role: "Chief Executive Officer",
        image: "/team/salman-ansari.jpeg",
        description:
          "Focused on strategic growth, operational leadership, industrial innovation, and intelligent business transformation.",
        linkedin: "https://www.linkedin.com/in/salman-ansari-0a8537361",
      },
    ],
  },
  testimonials: {
    badge: "Client Testimonials",
    headingLine1: "Trusted by",
    headingHighlight: "Engineering Teams",
    description:
      "Hardware startups, manufacturing plants, and R&D leaders rely on Hardvanta Technologies LLP for reliable embedded architecture, rapid PCB bring-up, and production-grade IoT deployment.",
    items: [
      {
        clientName: "Rajeshwar Kulkarni",
        role: "Head of Plant Automation",
        company: "Aether Precision Components Pvt. Ltd.",
        sector: "Industrial IoT & Telemetry",
        location: "Pune, India",
        quote:
          "Hardvanta engineered our shop-floor RS-485 and MQTT vibration telemetry gateways from custom schematic to enclosures. Commissioning across 18 CNC cells finished ahead of schedule with clean SCADA integration.",
        outcome: "42% faster unplanned-downtime detection across 18 CNC lines",
      },
      {
        clientName: "Dr. Meenakshi Deshmukh",
        role: "Principal Investigator, Embedded Lab",
        company: "NCR Institute of Applied Robotics",
        sector: "Embedded Hardware & Firmware",
        location: "Greater Noida, India",
        quote:
          "Their 4-layer STM32 motor-controller boards and deterministic RTOS firmware passed thermal stress and EMI bench testing on the very first hardware revision, saving our research cohort two full fabrication cycles.",
        outcome: "First-pass PCB bring-up · 2 fabrication cycles saved",
      },
      {
        clientName: "Vikramaditya Nair",
        role: "VP of Hardware Engineering",
        company: "Kinetix ColdChain Systems",
        sector: "Edge AI & Connected Devices",
        location: "Bengaluru, India",
        quote:
          "We needed ultra-low-power cellular cold-storage nodes with on-device anomaly flagging. Hardvanta delivered both production DFM Gerbers and OTA-ready firmware that scaled cleanly from pilot to field rollout.",
        outcome: "14-month battery autonomy validated across 320 field units",
      },
    ],
  },
  industries: {
    eyebrow: "Who We Serve",
    headingLine1: "Engineering For",
    headingHighlight: "Every Industry",
    description:
      "From campus labs to factory floors, Hardvanta supplies the hardware, systems, and support each industry needs to build with confidence.",
    items: [
      {
        title: "Industrial Automation",
        description:
          "Rugged, tested components and volume supply built for plant-floor automation and process control.",
        iconKey: "factory",
      },
      {
        title: "Robotics & Automation",
        description:
          "Precision motors, controllers, and sensing hardware for teams engineering autonomous systems.",
        iconKey: "bot",
      },
      {
        title: "IoT & Connected Devices",
        description:
          "End-to-end IoT hardware for monitoring, connected devices, and smart industrial ecosystems.",
        iconKey: "wifi",
      },
      {
        title: "Startups & Product Teams",
        description:
          "Reliable sourcing from first prototype to first production run, scaling with your roadmap.",
        iconKey: "rocket",
      },
      {
        title: "Research & Academic Labs",
        description:
          "Precision-grade components with fast turnaround for experimental and R&D environments.",
        iconKey: "flask",
      },
      {
        title: "Electronics & Makers",
        description:
          "Dev boards, sensors, and PCB components that just work, for developers, students, and builders.",
        iconKey: "cpu",
      },
    ],
  },
  blog: {
    eyebrow: "Journal & Insights",
    headingPrefix: "Notes from the",
    headingHighlight: "Engineering Bench",
    description:
      "Short, practical reads on embedded systems, IoT, PCB design, and building hardware that actually ships.",
    featured: {
      slug: "edge-ai-bringing-intelligence-closer-to-the-device",
      tag: "AI & Edge Computing",
      tagClass: "ai",
      title: "Edge AI: Bringing Intelligence Closer to the Device",
      excerpt:
        "Decision-making is moving out of the cloud and onto the device itself. Here's what that shift actually means for makers, startups, and industrial teams building smarter hardware in 2026.",
      date: "Jun 24, 2026",
      read: "6 min read",
    },
    posts: [
      {
        slug: "choosing-the-right-microcontroller",
        tag: "Embedded Systems",
        tagClass: "embedded",
        title: "Choosing the Right Microcontroller for Your Next Project",
        excerpt:
          "ARM Cortex-M, AVR, ESP32, or RISC-V? A quick, practical guide to picking the right MCU.",
        date: "Jun 18, 2026",
        read: "5 min",
      },
      {
        slug: "5-iot-trends-smart-factories-2026",
        tag: "Industrial IoT",
        tagClass: "iot",
        title: "5 IoT Trends Shaping Smart Factories in 2026",
        excerpt:
          "Predictive maintenance to digital twins — what's changing on factory floors across India.",
        date: "Jun 10, 2026",
        read: "7 min",
      },
      {
        slug: "pcb-design-mistakes-to-avoid",
        tag: "PCB Design",
        tagClass: "pcb",
        title: "PCB Design Mistakes Every Beginner Should Avoid",
        excerpt:
          "Trace width, thermal relief, grounding — small decisions that cause the biggest headaches later.",
        date: "Jun 3, 2026",
        read: "6 min",
      },
      {
        slug: "how-embedded-systems-power-robotics",
        tag: "Robotics",
        tagClass: "robotics",
        title: "How Embedded Systems Power Modern Robotics",
        excerpt:
          "Real-time control loops are the invisible backbone behind every robot that moves precisely.",
        date: "May 27, 2026",
        read: "5 min",
      },
      {
        slug: "prototype-to-production-hardware-journey",
        tag: "Startups",
        tagClass: "startup",
        title: "From Prototype to Production: A Hardware Journey",
        excerpt:
          "What actually breaks when a startup scales from 10 units to 10,000 — and how to plan for it early.",
        date: "May 20, 2026",
        read: "8 min",
      },
      {
        slug: "building-your-first-connected-device",
        tag: "IoT",
        tagClass: "iot",
        title: "Building Your First Connected Device: A Starter Guide",
        excerpt:
          "Sensors, connectivity, and cloud — the three building blocks of any working IoT product.",
        date: "May 12, 2026",
        read: "6 min",
      },
    ],
  },
  cta: {
    tag: "HARDVANTA TECHNOLOGIES LLP",
    headingLine1: "Building Intelligent",
    headingHighlight: "Engineering Systems",
    headingLine3: "For The Future",
    description:
      "Delivering high-performance Embedded Systems, AI-driven infrastructure, Industrial IoT, and automation solutions for next-generation industries.",
    primaryCtaLabel: "Start a Project",
    primaryCtaHref: "/contact",
    secondaryCtaLabel: "Explore Services",
    secondaryCtaHref: "/services",
  },
  legal: {
    entityLegalName: "Hardvanta Technologies LLP",
    llpinOrReg: "Limited Liability Partnership (Registered in India)",
    registeredOffice:
      "Plot 046, Knowledge Park 3, Alpha, Greater Noida, Gautam Buddh Nagar, Uttar Pradesh – 201310, India",
    jurisdictionCity: "Gautam Buddh Nagar (Greater Noida), Uttar Pradesh, India",
    effectiveDate: "January 1, 2026",
    lastUpdatedDate: "December 18, 2026",
    minimumAgeYears: 18,
    grievanceOfficerName: "Compliance & Grievance Officer",
    grievanceOfficerRole: "Designated Grievance Redressal Officer (DPDP Act 2023 & IT Rules)",
    grievanceOfficerEmail: "info@hardvantatechnologies.in",
    grievanceResponseDays: 15,
    privacyIntroNote:
      "This Privacy Policy is published in accordance with the Digital Personal Data Protection Act, 2023 (DPDP Act) and the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011.",
    termsDisclaimerNote:
      "All engineering engagements, custom PCB/firmware deliverables, AI deployments, and commercial supply are governed exclusively by separately executed Master Services Agreements (MSA), Statements of Work (SOW), and Non-Disclosure Agreements (NDA).",
    engineeringSafetyNote:
      "Unless expressly certified and warranted under a signed written contract, prototypes, reference designs, embedded firmware, and AI outputs are not certified for life-support, medical, nuclear, aviation, or safety-critical fail-safe operation.",
    refundEngagementNote:
      "Custom R&D, PCB layout, embedded firmware engineering, and milestone-based B2B engagements are non-refundable once engineering hours or fabrication orders commence, except as expressly specified in the signed SOW.",
  },
};

export function mergeSiteContent(partial: Partial<SiteContent> | null | undefined): SiteContent {
  if (!partial) return DEFAULT_SITE_CONTENT;
  return {
    brand: { ...DEFAULT_SITE_CONTENT.brand, ...(partial.brand ?? {}) },
    hero: { ...DEFAULT_SITE_CONTENT.hero, ...(partial.hero ?? {}) },
    about: {
      ...DEFAULT_SITE_CONTENT.about,
      ...(partial.about ?? {}),
      features: partial.about?.features?.length
        ? partial.about.features
        : DEFAULT_SITE_CONTENT.about.features,
    },
    services: {
      ...DEFAULT_SITE_CONTENT.services,
      ...(partial.services ?? {}),
      items: partial.services?.items?.length
        ? partial.services.items
        : DEFAULT_SITE_CONTENT.services.items,
    },
    research: {
      ...DEFAULT_SITE_CONTENT.research,
      ...(partial.research ?? {}),
      items: partial.research?.items?.length
        ? partial.research.items
        : DEFAULT_SITE_CONTENT.research.items,
    },
    partners: {
      ...DEFAULT_SITE_CONTENT.partners,
      ...(partial.partners ?? {}),
      items: partial.partners?.items?.length
        ? partial.partners.items
        : DEFAULT_SITE_CONTENT.partners.items,
    },
    team: {
      ...DEFAULT_SITE_CONTENT.team,
      ...(partial.team ?? {}),
      members: partial.team?.members?.length
        ? partial.team.members
        : DEFAULT_SITE_CONTENT.team.members,
    },
    testimonials: {
      ...DEFAULT_SITE_CONTENT.testimonials,
      ...(partial.testimonials ?? {}),
      items: partial.testimonials?.items?.length
        ? partial.testimonials.items
        : DEFAULT_SITE_CONTENT.testimonials.items,
    },
    industries: {
      ...DEFAULT_SITE_CONTENT.industries,
      ...(partial.industries ?? {}),
      items: partial.industries?.items?.length
        ? partial.industries.items
        : DEFAULT_SITE_CONTENT.industries.items,
    },
    blog: {
      ...DEFAULT_SITE_CONTENT.blog,
      ...(partial.blog ?? {}),
      featured: {
        ...DEFAULT_SITE_CONTENT.blog.featured,
        ...(partial.blog?.featured ?? {}),
      },
      posts: partial.blog?.posts?.length
        ? partial.blog.posts
        : DEFAULT_SITE_CONTENT.blog.posts,
    },
    cta: { ...DEFAULT_SITE_CONTENT.cta, ...(partial.cta ?? {}) },
    legal: { ...DEFAULT_SITE_CONTENT.legal, ...(partial.legal ?? {}) },
  };
}
