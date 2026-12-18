import OrganizationSchema from "@/components/seo/OrganizationSchema";
import { SiteContentProvider } from "@/components/providers/SiteContentProvider";

import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";

import "../styles/globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://hardvantatechnologies.in"),

  title: {
    default:
      "Hardvanta Technologies LLP | Embedded Systems, IoT & AI Solutions",
    template: "%s | Hardvanta Technologies LLP",
  },

  description:
    "Hardvanta Technologies LLP is a research-driven engineering company specializing in Embedded Systems, IoT Development, PCB Design, Firmware Engineering, Artificial Intelligence, Industrial Automation, and Smart Technology Solutions.",

  keywords: [
    "Hardvanta Technologies LLP",
    "Embedded Systems",
    "IoT Development",
    "PCB Design",
    "Firmware Engineering",
    "Artificial Intelligence",
    "Industrial Automation",
    "AI Solutions",
    "Industrial IoT",
    "Electronics Engineering",
    "Automation Systems",
    "Technology Company India",
    "Engineering Startup",
    "Embedded Hardware",
    "Smart Automation",
    "Research and Development",
  ],

  authors: [
    {
      name: "Hardvanta Technologies LLP",
      url: "https://hardvantatechnologies.in",
    },
  ],

  creator: "Hardvanta Technologies LLP",
  publisher: "Hardvanta Technologies LLP",

  alternates: {
    canonical: "https://hardvantatechnologies.in",
  },

  icons: {
    icon: "/logo/hardvanta.png",
    shortcut: "/logo/hardvanta.png",
    apple: "/logo/hardvanta.png",
  },

  openGraph: {
    title: "Hardvanta Technologies LLP",
    description:
      "Engineering intelligent systems through Embedded Systems, IoT, AI, PCB Design, Firmware Development, and Industrial Automation.",
    url: "https://hardvantatechnologies.in",
    siteName: "Hardvanta Technologies LLP",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/logo/hardvanta.png",
        width: 1200,
        height: 630,
        alt: "Hardvanta Technologies LLP",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Hardvanta Technologies LLP",
    description:
      "Research-driven engineering company focused on Embedded Systems, IoT, AI Solutions, and Industrial Innovation.",
    images: ["/logo/hardvanta.png"],
  },

  robots: {
    index: true,
    follow: true,
  },

  other: {
    "geo.region": "IN-UP",
    "geo.placename": "Greater Noida, Uttar Pradesh, India",
    "geo.position": "28.4744;77.4920",
    ICBM: "28.4744, 77.4920",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <OrganizationSchema />
      </head>
      <body>
        <SiteContentProvider>{children}</SiteContentProvider>
      </body>
    </html>
  );
}
