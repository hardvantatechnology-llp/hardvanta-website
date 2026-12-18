"use client";

import Image from "next/image";
import Link from "next/link";
import { useSiteContent } from "@/components/providers/SiteContentProvider";

export default function Hero() {
  const { content } = useSiteContent();
  const { hero } = content;

  return (
    <section className="hero-section" id="home">
      <div className="hero-grid-bg" />

      <div className="hero-container">
        {/* LEFT CONTENT */}
        <div className="hero-left">
          <span className="hero-tag">{hero.tag}</span>

          <h1>
            {hero.headlinePrefix}
            <span> {hero.headlineHighlight} </span>
            {hero.headlineSuffix}
          </h1>

          <p className="hero-description">{hero.description}</p>

          <div className="hero-buttons">
            <Link href={hero.primaryCtaHref} className="hero-primary-btn">
              {hero.primaryCtaLabel}
            </Link>

            <Link href={hero.secondaryCtaHref} className="hero-secondary-btn">
              {hero.secondaryCtaLabel}
            </Link>
          </div>
        </div>

        {/* RIGHT: OPTIMIZED STATIC HARDWARE VISUAL */}
        <div className="hero-visual-frame">
          <div className="hero-visual-card">
            <div className="hero-visual-image-wrap">
              <Image
                src={hero.imageUrl || "/images/hero-embedded-lab.jpg"}
                alt={hero.imageAlt}
                fill
                priority
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 560px"
                className="hero-visual-img"
              />
              <div className="hero-visual-scrim" />
            </div>
            {hero.imageCaption && (
              <div className="hero-visual-caption">
                <span>{hero.imageCaption}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
