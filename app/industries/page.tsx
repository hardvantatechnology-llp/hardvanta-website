"use client";

import { useEffect, useRef, type ReactElement } from "react";
import Link from "next/link";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import type { IndustryItem } from "@/lib/siteContent";

const industryIcons: Record<IndustryItem["iconKey"], ReactElement> = {
  factory: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 20V9l6 4V9l6 4V9l6 4v7H3z" />
      <path d="M6 20v-4" />
      <path d="M12 20v-4" />
      <path d="M18 20v-4" />
    </svg>
  ),
  bot: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <rect x="7" y="9" width="10" height="9" rx="2" />
      <circle cx="10" cy="13" r="1" />
      <circle cx="14" cy="13" r="1" />
      <path d="M12 9V5" />
      <circle cx="12" cy="4" r="1.4" />
      <path d="M4 13H2" />
      <path d="M22 13h-2" />
    </svg>
  ),
  wifi: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="18" r="1.6" />
      <path d="M8.5 14.5a5 5 0 0 1 7 0" />
      <path d="M5.5 11.5a9 9 0 0 1 13 0" />
    </svg>
  ),
  rocket: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2c2.5 2.5 4 6 4 9.5 0 2-1 3.5-1 3.5h-6s-1-1.5-1-3.5C8 8 9.5 4.5 12 2z" />
      <path d="M9 15l-2 5 3-1.5" />
      <path d="M15 15l2 5-3-1.5" />
      <circle cx="12" cy="10" r="1.4" />
    </svg>
  ),
  flask: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 2v6L4.5 18a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 8V2" />
      <path d="M8.5 2h7" />
      <path d="M7 15h10" />
    </svg>
  ),
  cpu: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <rect x="8" y="8" width="8" height="8" rx="1.4" />
      <path d="M8 4v2" />
      <path d="M12 4v2" />
      <path d="M16 4v2" />
      <path d="M8 18v2" />
      <path d="M12 18v2" />
      <path d="M16 18v2" />
      <path d="M4 8h2" />
      <path d="M4 12h2" />
      <path d="M4 16h2" />
      <path d="M18 8h2" />
      <path d="M18 12h2" />
      <path d="M18 16h2" />
    </svg>
  ),
};

export default function IndustriesPage() {
  const { content } = useSiteContent();
  const { industries } = content;
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cards = gridRef.current?.querySelectorAll(".card");
    if (!cards || cards.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            setTimeout(() => target.classList.add("in-view"), i * 45);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [industries.items.length]);

  return (
    <>
      <Navbar />
      <section className="industries" id="industries">
        <div className="wrap">
          <div className="head">
            <span className="eyebrow">{industries.eyebrow}</span>
            <h2>
              {industries.headingLine1}
              <br />
              <span className="grad">{industries.headingHighlight}</span>
            </h2>
            <p>{industries.description}</p>
          </div>

          <div className="grid" ref={gridRef}>
            {industries.items.map((industry) => (
              <div className="card" key={industry.title}>
                <div className="visual">
                  <div className="icon-badge">
                    {industryIcons[industry.iconKey] || industryIcons.cpu}
                  </div>
                </div>
                <div className="body">
                  <h3>{industry.title}</h3>
                  <p>{industry.description}</p>
                  <span className="label">Served by Hardvanta</span>
                </div>
              </div>
            ))}
          </div>

          <div className="foot-cta">
            <p>{"Don't see your field listed?"}</p>
            <Link href="/contact" className="btn-dark">
              Talk to Our Team ↗
            </Link>
          </div>
        </div>

        <style jsx>{`
          .industries {
            padding: 120px 24px 120px;
            background: #f7f9fc;
            font-family: var(--font-sans), sans-serif;
            color: #0f1626;
            -webkit-font-smoothing: antialiased;
          }
          .wrap {
            max-width: 1180px;
            margin: 0 auto;
          }
          .head {
            max-width: 640px;
            margin: 0 auto 60px;
            text-align: center;
          }
          .eyebrow {
            display: inline-block;
            color: #2563eb;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            margin-bottom: 14px;
          }
          .head h2 {
            letter-spacing: -0.02em;
            font-size: clamp(30px, 4vw, 42px);
            font-weight: 800;
            line-height: 1.18;
            color: #0f1626;
            margin-bottom: 16px;
          }
          .grad {
            background: linear-gradient(90deg, #2563eb, #38bdf8);
            -webkit-background-clip: text;
            background-clip: text;
            color: transparent;
          }
          .head p {
            color: #64748b;
            font-size: 16px;
            line-height: 1.65;
          }

          .grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 24px;
          }
          .card {
            background: #ffffff;
            border: 1px solid #e7ebf2;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 1px 2px rgba(15, 22, 38, 0.04);
            transition: transform 0.25s ease, border-color 0.25s ease;
            opacity: 0;
            transform: translateY(12px);
          }
          .card.in-view {
            opacity: 1;
            transform: translateY(0);
            transition: transform 0.4s ease, opacity 0.45s ease;
          }
          .card:hover {
            transform: translateY(-4px);
            border-color: #c9d8fb;
          }
          .visual {
            position: relative;
            height: 180px;
            background: #0b1120;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
          }
          .icon-badge {
            position: relative;
            z-index: 2;
            width: 88px;
            height: 88px;
            border-radius: 20px;
            background: rgba(59, 130, 246, 0.14);
            border: 1px solid rgba(59, 130, 246, 0.45);
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .icon-badge :global(svg) {
            stroke: #bcd7ff;
          }
          .body {
            padding: 24px 24px 22px;
          }
          .body h3 {
            letter-spacing: -0.01em;
            font-size: 18px;
            font-weight: 700;
            margin-bottom: 9px;
            color: #0f1626;
          }
          .body p {
            font-size: 14.5px;
            line-height: 1.6;
            color: #64748b;
            margin-bottom: 16px;
          }
          .label {
            display: inline-block;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.08em;
            color: #2563eb;
            text-transform: uppercase;
          }

          .foot-cta {
            margin-top: 52px;
            padding-top: 28px;
            border-top: 1px solid #e7ebf2;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 16px;
            flex-wrap: wrap;
          }
          .foot-cta p {
            color: #64748b;
            font-size: 14.5px;
          }
          .btn-dark {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: #0f1626;
            color: #fff;
            font-weight: 600;
            font-size: 14px;
            padding: 13px 24px;
            border-radius: 999px;
            text-decoration: none;
            transition: background 0.2s ease;
          }
          .btn-dark:hover {
            background: #1c2740;
          }
          @media (max-width: 920px) {
            .grid {
              grid-template-columns: repeat(2, 1fr);
            }
          }
          @media (max-width: 600px) {
            .grid {
              grid-template-columns: 1fr;
            }
            .industries {
              padding: 96px 18px 90px;
            }
          }
          @media (prefers-reduced-motion: reduce) {
            .card {
              transition: none;
              opacity: 1;
              transform: none;
            }
          }
        `}</style>
      </section>
      <Footer />
    </>
  );
}