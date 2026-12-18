"use client";

import React from "react";
import { Quote } from "lucide-react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "HV";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function TestimonialsSection() {
  const { content } = useSiteContent();
  const { testimonials } = content;

  if (!testimonials || testimonials.items.length === 0) {
    return null;
  }

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 border-t border-slate-200/80 w-full"
    >
      <div className="max-w-6xl mx-auto w-full">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold tracking-[0.18em] uppercase text-blue-600 mb-3">
              {testimonials.badge}
            </p>
            <h2
              id="testimonials-heading"
              className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight text-balance"
            >
              {testimonials.headingLine1}{" "}
              <span className="text-blue-600">{testimonials.headingHighlight}</span>
            </h2>
          </div>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
            {testimonials.description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.items.map((item, idx) => (
            <article
              key={`${item.clientName}-${idx}`}
              className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-colors duration-200 hover:border-blue-300"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <p className="text-xs font-semibold text-slate-500">
                    <span>{item.sector}</span>
                    {item.location && (
                      <>
                        <span className="mx-1.5 text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span>{item.location}</span>
                      </>
                    )}
                  </p>
                  <Quote size={18} className="shrink-0 text-blue-500/70" aria-hidden="true" />
                </div>

                <blockquote className="text-[15px] text-slate-700 leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100 space-y-4">
                {item.outcome && (
                  <p className="text-xs font-bold text-slate-900 tabular-nums">
                    <span className="text-blue-600 mr-1.5">Outcome:</span>
                    {item.outcome}
                  </p>
                )}

                <div className="flex items-center gap-3">
                  <div
                    aria-hidden="true"
                    className="w-10 h-10 rounded-xl bg-slate-900 text-white text-xs font-extrabold tracking-wider flex items-center justify-center shrink-0"
                  >
                    {getInitials(item.clientName)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-slate-900 truncate">
                      {item.clientName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {item.role}
                      {item.company ? ` · ${item.company}` : ""}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
