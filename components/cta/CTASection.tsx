"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";

export default function CTASection() {
  const { content } = useSiteContent();
  const { cta } = content;

  return (
    <section className="relative py-20 sm:py-28 px-5 bg-white overflow-hidden flex justify-center items-center text-center border-t border-slate-100">
      <div className="relative z-10 max-w-3xl w-full">
        <p className="inline-flex items-center px-4 py-1.5 rounded-full bg-blue-50 text-blue-600 text-[11px] font-extrabold tracking-[0.15em] uppercase mb-6 border border-blue-100">
          {cta.tag}
        </p>

        <h2 className="text-3xl sm:text-5xl font-black text-slate-900 leading-[1.1] tracking-tight mb-6">
          {cta.headingLine1}
          <span className="block bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
            {cta.headingHighlight}
          </span>
          {cta.headingLine3}
        </h2>

        <p className="text-base sm:text-lg text-slate-500 leading-relaxed mb-10 max-w-xl mx-auto">
          {cta.description}
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link
            href={cta.primaryCtaHref || "/contact"}
            className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-blue-600 transition-colors"
          >
            <span>{cta.primaryCtaLabel}</span>
            <ArrowRight size={18} />
          </Link>

          <Link
            href={cta.secondaryCtaHref || "/services"}
            className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-slate-100 text-slate-900 border border-slate-200 font-bold text-sm hover:bg-slate-200 transition-colors"
          >
            {cta.secondaryCtaLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
