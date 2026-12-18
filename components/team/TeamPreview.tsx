"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";

export default function TeamPreview() {
  const { content } = useSiteContent();
  const { team } = content;

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white w-full overflow-hidden">
      <div className="max-w-[1400px] mx-auto w-full">
        <div className="flex flex-col items-center text-center mb-16 sm:mb-20">
          <span className="text-xs font-extrabold tracking-[0.2em] uppercase text-blue-600 mb-3">
            {team.badge}
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight max-w-2xl">
            {team.heading}
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-500 max-w-xl">
            {team.description}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 w-full items-stretch">
          {team.members.map((member, index) => (
            <article
              key={`${member.name}-${index}`}
              className="group flex flex-col bg-white border border-slate-200/80 rounded-[2rem] overflow-hidden transition-transform duration-300 hover:-translate-y-1.5 hover:border-blue-500/30 h-full min-h-[540px]"
            >
              <div className="w-full h-[300px] overflow-hidden relative bg-slate-100">
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>

              <div className="p-8 flex-grow flex flex-col justify-between">
                <div className="space-y-3">
                  <span className="block text-xs font-bold text-blue-600 tracking-widest uppercase">
                    {member.role}
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 transition-colors duration-200 group-hover:text-blue-600">
                    {member.name}
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed pt-2">
                    {member.description}
                  </p>
                </div>

                {member.linkedin && (
                  <div className="pt-6">
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-slate-50 text-slate-700 hover:bg-[#0077b5] hover:text-white transition-all duration-200"
                      aria-label={`${member.name} LinkedIn Profile`}
                    >
                      <svg
                        className="w-5 h-5"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                      </svg>
                    </a>
                  </div>
                )}
              </div>
            </article>
          ))}

          <article className="group flex flex-col justify-between p-8 rounded-[2rem] border-2 border-dashed border-blue-200/80 bg-gradient-to-b from-blue-50/40 via-white to-white hover:border-blue-500/40 transition-colors duration-200 min-h-[540px] h-full text-left">
            <div className="space-y-6">
              <div className="inline-flex p-3 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
                <Users size={24} />
              </div>

              <div className="space-y-3">
                <span className="block text-xs font-bold text-blue-600 tracking-widest uppercase">
                  Growth &amp; Vision
                </span>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-snug">
                  {team.ctaTitle}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {team.ctaDescription}
                </p>
              </div>
            </div>

            <div className="pt-8">
              <Link
                href="/team"
                className="inline-flex items-center gap-3 w-full justify-center px-6 py-4 bg-slate-900 text-white font-bold text-sm rounded-2xl hover:bg-blue-600 transition-colors duration-200 group/btn"
              >
                <span>{team.ctaButtonLabel}</span>
                <ArrowRight
                  size={16}
                  className="transition-transform duration-200 group-hover/btn:translate-x-1"
                />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
