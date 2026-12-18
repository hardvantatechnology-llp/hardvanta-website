"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { HARDVANTA_FAQS } from "@/lib/faqData";

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-20 px-4 sm:px-6 lg:px-8 bg-white border-t border-slate-200/80 w-full"
    >
      <div className="max-w-4xl mx-auto w-full">
        <div className="mb-10 text-center">
          <p className="text-xs font-extrabold tracking-[0.2em] uppercase text-blue-600 mb-3">
            Engineering &amp; Engagement Answers
          </p>
          <h2
            id="faq-heading"
            className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight"
          >
            Frequently Asked <span className="text-blue-600">Questions</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
            Direct answers about Hardvanta Technologies LLP&apos;s embedded hardware,
            IoT, AI capabilities, Greater Noida operations, and B2B engagement model.
          </p>
        </div>

        <dl className="space-y-3">
          {HARDVANTA_FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden"
              >
                <dt>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-100/70 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                      {item.question}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-blue-600 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </dt>
                <dd
                  className={`px-5 text-sm text-slate-600 leading-relaxed border-t border-slate-200/70 bg-white transition-all ${
                    isOpen ? "py-4 block" : "hidden"
                  }`}
                >
                  {item.answer}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
