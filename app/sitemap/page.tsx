"use client";

import React from "react";
import Link from "next/link";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { ArrowUpRight, MapPin } from "lucide-react";

interface SitemapGroup {
  title: string;
  description: string;
  links: { label: string; href: string; detail: string }[];
}

const GROUPS: SitemapGroup[] = [
  {
    title: "Core Pages",
    description: "Primary company overview, capabilities, and leadership routes.",
    links: [
      { label: "Home", href: "/", detail: "Hero overview, capabilities, partners, and engineering CTA." },
      { label: "About Us", href: "/about", detail: "Mission, systems architecture, and company story." },
      { label: "Services", href: "/services", detail: "Embedded systems, PCB design, Industrial IoT, and Edge AI." },
      { label: "Research & Development", href: "/research", detail: "Active R&D tracks in embedded silicon, AI, and automation." },
      { label: "Our Partners", href: "/partners", detail: "Strategic hardware, research, and ecosystem collaborations." },
    ],
  },
  {
    title: "Industries, Insights & People",
    description: "Sector applications, engineering team, technical writing, and contact.",
    links: [
      { label: "Industries We Serve", href: "/industries", detail: "Manufacturing, robotics, smart telemetry, and deep-tech startups." },
      { label: "Leadership & Team", href: "/team", detail: "Founding engineers, research leads, and leadership profiles." },
      { label: "Engineering Blog", href: "/blog", detail: "Practical articles on firmware, PCB design, IoT, and Edge AI." },
      { label: "Contact Us", href: "/contact", detail: "Submit a consultation enquiry or connect with our Noida office." },
      { label: "Website Admin Panel", href: "/admin", detail: "Authenticated CMS portal for authorized Hardvanta owners." },
    ],
  },
  {
    title: "Legal, Privacy & Compliance",
    description: "Binding policies, DPDP Act notices, engineering disclaimers, and grievance escalation.",
    links: [
      { label: "Privacy Policy", href: "/privacy", detail: "DPDP Act 2023 notice, consent controls, retention, and Data Principal rights." },
      { label: "Terms of Service", href: "/terms", detail: "Website governance, MSA/SOW precedence, IP, and arbitration." },
      { label: "Cookie & Storage Policy", href: "/cookies", detail: "Local cache performance storage and zero third-party ad tracking." },
      { label: "Engineering Disclaimer", href: "/disclaimer", detail: "Life-safety exclusions, AI oversight, and hardware certification scope." },
      { label: "Engagement, Refund & Grievance", href: "/legal-policy", detail: "B2B milestone refund rules and Grievance Officer escalation." },
    ],
  },
];

export default function SitemapPage() {
  const { content } = useSiteContent();
  const { brand } = content;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(brand.address)}`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar />

      <header className="bg-[#070b14] text-white border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-14">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400 mb-3">
            Directory &amp; Navigation
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
            Site <span className="text-blue-400">Map</span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
            Complete directory of every public engineering, partner, administrative, and legal
            compliance page published by {brand.legalEntityName}.
          </p>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {GROUPS.map((group, idx) => (
          <section
            key={group.title}
            className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden"
          >
            <div className="px-6 py-4 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-blue-600">
                  Section {String(idx + 1).padStart(2, "0")}
                </span>
                <h2 className="text-lg font-bold text-slate-900">{group.title}</h2>
              </div>
              <p className="text-xs text-slate-500">{group.description}</p>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {group.links.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col justify-between p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-blue-300 hover:shadow-sm transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">
                        {item.label}
                      </span>
                      <ArrowUpRight
                        size={15}
                        className="text-slate-400 group-hover:text-blue-600 transition-colors"
                      />
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                  </div>
                  <span className="mt-3 font-mono text-[11px] text-slate-400">{item.href}</span>
                </Link>
              ))}
            </div>
          </section>
        ))}

        <section className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <MapPin size={20} className="text-blue-600 mt-0.5 shrink-0" />
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Registered Office Location</h2>
              <p className="text-sm text-slate-600 mt-0.5">{brand.address}</p>
            </div>
          </div>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-lg transition-colors shrink-0"
          >
            Open in Google Maps <ArrowUpRight size={14} />
          </a>
        </section>
      </main>

      <Footer />
    </div>
  );
}