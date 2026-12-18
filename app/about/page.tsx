"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Cpu,
  Brain,
  Factory,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";

const iconMap = {
  cpu: Cpu,
  brain: Brain,
  factory: Factory,
  shield: ShieldCheck,
};

export default function AboutPage() {
  const { content } = useSiteContent();
  const { about } = content;

  return (
    <section className="w-full py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#f8fafc] border-b border-slate-200/70">
      <div className="max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-extrabold tracking-[0.2em] uppercase mb-5">
              {about.badge}
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-black text-slate-900 leading-[1.15] tracking-tight mb-5">
              {about.headingLine1}
              <span className="block bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
                {about.headingHighlight}
              </span>
            </h2>

            <p className="text-base text-slate-700 leading-relaxed mb-4 max-w-xl">
              {about.paragraph1}
            </p>
            <p className="text-base text-slate-600 leading-relaxed mb-8 max-w-xl">
              {about.paragraph2}
            </p>

            {/* COMPACT FEATURE CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full mb-8">
              {about.features.map((feat, idx) => {
                const Icon = iconMap[feat.iconKey] || Cpu;
                return (
                  <div
                    key={`${feat.title}-${idx}`}
                    className="flex items-start gap-3.5 p-4 rounded-2xl bg-white border border-slate-200/80 transition-colors duration-200 hover:border-blue-300"
                  >
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
                      <Icon size={18} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                        {feat.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        {feat.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <Link
              href={about.ctaHref || "/team"}
              className="inline-flex items-center gap-2.5 bg-slate-900 text-white px-7 py-3.5 rounded-full text-sm font-bold hover:bg-blue-600 transition-colors"
            >
              <span>{about.ctaLabel}</span>
              <ArrowUpRight size={16} />
            </Link>
          </div>

          {/* RIGHT COLUMN: CLEAN ARCHITECTURE SPEC CARD */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-[#0b1120] border border-slate-800 overflow-hidden shadow-xl">
              <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between bg-[#0f172a]">
                <div className="flex items-center gap-2.5">
                  <Terminal size={15} className="text-cyan-400" />
                  <span className="font-mono text-xs font-semibold text-slate-300 tracking-wide">
                    {about.coreTitle}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-slate-400">
                  {about.coreSubtitle}
                </span>
              </div>

              <div className="p-7 space-y-5">
                <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-cyan-400 mb-2">
                    01 · Hardware &amp; PCB Engineering
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Multi-layer schematic capture, signal integrity layout, BOM sourcing, and DFM-ready industrial boards.
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-blue-400 mb-2">
                    02 · Embedded Firmware &amp; RTOS
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Deterministic C/C++ firmware, OTA device telemetry, industrial protocols (Modbus, CAN, MQTT), and secure boot.
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-slate-300 mb-2">
                    03 · Edge AI &amp; Plant Automation
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    On-device computer vision inspection, predictive fault detection, and real-time process orchestration.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
