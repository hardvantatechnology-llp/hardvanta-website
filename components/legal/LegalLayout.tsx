"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { Scale, ShieldCheck, Mail, MapPin, Building2, FileText } from "lucide-react";

export interface LegalTocItem {
  id: string;
  label: string;
}

interface LegalLayoutProps {
  badge: string;
  title: string;
  highlight: string;
  subtitle: string;
  toc: LegalTocItem[];
  children: React.ReactNode;
}

const LEGAL_DOCS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/cookies", label: "Cookie Policy" },
  { href: "/disclaimer", label: "Engineering Disclaimer" },
  { href: "/legal-policy", label: "Refund & Grievance" },
  { href: "/sitemap", label: "Site Map" },
];

export function LegalLayout({
  badge,
  title,
  highlight,
  subtitle,
  toc,
  children,
}: LegalLayoutProps) {
  const pathname = usePathname();
  const { content } = useSiteContent();
  const { legal, brand } = content;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar />

      <header className="bg-[#070b14] text-white border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-14">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400 mb-3">
            {badge}
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
            {title} <span className="text-blue-400">{highlight}</span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-3xl mb-6">
            {subtitle}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-800/80 text-xs">
            <div className="bg-slate-900/70 border border-slate-800 rounded-lg px-3.5 py-2.5">
              <span className="block text-slate-400 font-mono uppercase tracking-wider text-[10px]">
                Legal Entity
              </span>
              <span className="text-slate-100 font-semibold mt-0.5 block">
                {legal.entityLegalName}
              </span>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded-lg px-3.5 py-2.5">
              <span className="block text-slate-400 font-mono uppercase tracking-wider text-[10px]">
                Registration / Status
              </span>
              <span className="text-slate-100 font-semibold mt-0.5 block">
                {legal.llpinOrReg}
              </span>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded-lg px-3.5 py-2.5">
              <span className="block text-slate-400 font-mono uppercase tracking-wider text-[10px]">
                Effective / Updated
              </span>
              <span className="text-slate-100 font-semibold mt-0.5 block">
                {legal.effectiveDate} · Rev. {legal.lastUpdatedDate}
              </span>
            </div>
            <div className="bg-slate-900/70 border border-slate-800 rounded-lg px-3.5 py-2.5">
              <span className="block text-slate-400 font-mono uppercase tracking-wider text-[10px]">
                Governing Jurisdiction
              </span>
              <span className="text-slate-100 font-semibold mt-0.5 block">
                {legal.jurisdictionCity}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mr-2 flex items-center gap-1.5">
            <FileText size={13} className="text-blue-600" />
            Policies:
          </span>
          {LEGAL_DOCS.map((doc) => {
            const active = pathname === doc.href;
            return (
              <Link
                key={doc.href}
                href={doc.href}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 hover:text-blue-700 hover:bg-slate-100"
                }`}
              >
                {doc.label}
              </Link>
            );
          })}
        </div>
      </div>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sticky Sidebar TOC */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <div className="flex items-center gap-2 pb-3 mb-3 border-b border-slate-100">
                <Scale size={16} className="text-blue-600" />
                <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-700">
                  Document Contents
                </h2>
              </div>
              <nav className="space-y-1">
                {toc.map((item, idx) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-sm text-slate-600 hover:text-blue-700 hover:bg-blue-50/70 transition-colors"
                  >
                    <span className="font-mono text-[11px] text-blue-600 font-semibold mt-0.5 min-w-[20px]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="leading-snug">{item.label}</span>
                  </a>
                ))}
              </nav>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <ShieldCheck size={16} className="text-blue-600" />
                Grievance &amp; Legal Contact
              </div>
              <div className="text-xs text-slate-600 space-y-2 leading-relaxed">
                <div className="flex items-start gap-2">
                  <Building2 size={14} className="text-slate-400 mt-0.5 shrink-0" />
                  <span>
                    <strong className="text-slate-800">{legal.grievanceOfficerName}</strong>
                    <br />
                    {legal.grievanceOfficerRole}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Mail size={14} className="text-slate-400 mt-0.5 shrink-0" />
                  <a
                    href={`mailto:${legal.grievanceOfficerEmail}`}
                    className="text-blue-600 hover:underline break-all font-medium"
                  >
                    {legal.grievanceOfficerEmail}
                  </a>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin size={14} className="text-slate-400 mt-0.5 shrink-0" />
                  <span>{legal.registeredOffice || brand.address}</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                Target acknowledgment &amp; resolution window: within {legal.grievanceResponseDays} days under applicable Indian law.
              </p>
            </div>
          </aside>

          {/* Main Clauses */}
          <div className="lg:col-span-8 space-y-6">{children}</div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export function LegalSection({
  id,
  index,
  title,
  children,
}: {
  id: string;
  index: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden scroll-mt-24"
    >
      <div className="px-6 py-4 bg-slate-50/70 border-b border-slate-200 flex items-center gap-3">
        <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded-md px-2.5 py-1">
          {String(index).padStart(2, "0")}
        </span>
        <h2 className="text-lg font-bold text-slate-900 tracking-tight">{title}</h2>
      </div>
      <div className="p-6 space-y-4 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
        {children}
      </div>
    </section>
  );
}

export function LegalCallout({
  variant = "info",
  title,
  children,
}: {
  variant?: "info" | "warn";
  title?: string;
  children: React.ReactNode;
}) {
  const isWarn = variant === "warn";
  return (
    <div
      className={`rounded-lg border p-4 text-sm leading-relaxed ${
        isWarn
          ? "bg-amber-50/80 border-amber-200 text-amber-950"
          : "bg-blue-50/70 border-blue-200 text-slate-800"
      }`}
    >
      {title && <p className="font-bold mb-1">{title}</p>}
      <div>{children}</div>
    </div>
  );
}

export function LegalList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li
          key={i}
          className="flex items-start gap-2.5 bg-slate-50 border border-slate-200/80 rounded-lg px-4 py-3 text-slate-700 text-sm"
        >
          <span className="text-blue-600 font-bold mt-0.5 shrink-0">•</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
