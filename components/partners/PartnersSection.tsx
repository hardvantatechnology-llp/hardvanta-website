"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Building2, Cpu, Factory, GraduationCap } from "lucide-react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";

const partnerIcons = [Cpu, Factory, Building2, GraduationCap];

export default function PartnersSection() {
  const { content } = useSiteContent();
  const { partners } = content;

  return (
    <section
      id="partners"
      className="py-24 px-4 sm:px-6 lg:px-8 bg-[#f8fafc] border-y border-slate-200/80 w-full"
    >
      <div className="max-w-[1240px] mx-auto w-full">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold tracking-[0.2em] uppercase text-blue-600 mb-3">
              {partners.tag}
            </p>
            <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              {partners.headingLine1}{" "}
              <span className="text-blue-600">{partners.headingHighlight}</span>
            </h1>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              {partners.description}
            </p>
          </div>

          <div className="shrink-0">
            <Link
              href={partners.ctaHref || "/contact"}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-blue-600 transition-colors whitespace-nowrap"
            >
              <span>{partners.ctaLabel || "Become a Partner"}</span>
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {partners.items.map((partner, idx) => {
            const Icon = partnerIcons[idx % partnerIcons.length];
            const isExternal = partner.website.startsWith("http");
            return (
              <article
                key={`${partner.name}-${idx}`}
                className="bg-white border border-slate-200/90 rounded-2xl p-7 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1 hover:border-blue-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                      <Icon size={20} />
                    </div>
                    <span className="text-xs font-semibold text-slate-500 tracking-wide">
                      {partner.tier}
                    </span>
                  </div>

                  <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1.5">
                    {partner.category}
                  </p>
                  <h3 className="text-xl font-extrabold text-slate-900 mb-3">
                    {partner.name}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {partner.description}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-400">
                    {String(idx + 1).padStart(2, "0")} · Hardvanta Partner Network
                  </span>
                  {isExternal ? (
                    <a
                      href={partner.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700"
                    >
                      Visit <ArrowUpRight size={14} />
                    </a>
                  ) : (
                    <Link
                      href={partner.website || "/contact"}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700"
                    >
                      Collaborate <ArrowUpRight size={14} />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
