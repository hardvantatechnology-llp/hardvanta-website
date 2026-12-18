"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useSiteContent } from "@/components/providers/SiteContentProvider";

export default function ResearchPage() {
  const { content } = useSiteContent();
  const { research } = content;

  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef(0);
  const halfWidthRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const isDown = useRef(false);
  const isVisible = useRef(false);
  const startX = useRef(0);
  const startOffset = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  const wrap = (value: number) => {
    const half = halfWidthRef.current;
    if (!half || half <= 0) return 0;
    return ((value % half) + half) % half;
  };

  useEffect(() => {
    const track = trackRef.current;
    const section = sectionRef.current;
    if (!track || !section) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const measure = () => {
      const w = track.scrollWidth / 2;
      if (w > 0) halfWidthRef.current = w;
    };
    measure();
    window.addEventListener("resize", measure);

    const ro = new ResizeObserver(measure);
    ro.observe(track);

    let lastTime = performance.now();

    const step = (time: number) => {
      const dt = Math.min(time - lastTime, 100);
      lastTime = time;

      if (
        isVisible.current &&
        !prefersReducedMotion &&
        !isDown.current &&
        halfWidthRef.current > 0
      ) {
        const pxPerSecond = halfWidthRef.current / 60;
        const next = offsetRef.current + (pxPerSecond * dt) / 1000;
        offsetRef.current = wrap(next);
        track.style.transform = `translate3d(-${offsetRef.current}px, 0, 0)`;
      }

      if (isVisible.current && !prefersReducedMotion) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false;
        isVisible.current = visible;
        if (visible && !prefersReducedMotion && rafRef.current === null) {
          lastTime = performance.now();
          rafRef.current = requestAnimationFrame(step);
        } else if (!visible && rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
      },
      { threshold: 0.05 }
    );

    io.observe(section);

    return () => {
      window.removeEventListener("resize", measure);
      ro.disconnect();
      io.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [research.items.length]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    isDown.current = true;
    setIsDragging(true);
    startX.current = e.clientX;
    startOffset.current = offsetRef.current;
    track.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track || !isDown.current) return;
    const dx = e.clientX - startX.current;
    offsetRef.current = wrap(startOffset.current - dx);
    track.style.transform = `translate3d(-${offsetRef.current}px, 0, 0)`;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    isDown.current = false;
    setIsDragging(false);
    if (track) {
      try {
        track.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  return (
    <>
      <style>{`
        .research-page { font-family: var(--font-sans), sans-serif; position: relative; padding: 100px 0; background: #ffffff; overflow: hidden; }
        .research-content { max-width: 800px; margin: 0 auto 64px; text-align: center; padding: 0 20px; }
        .research-page .section-tag { color: #2563eb; font-weight: 800; letter-spacing: 4px; text-transform: uppercase; font-size: 11px; margin-bottom: 16px; }
        .research-content h2 { font-size: clamp(2.2rem, 5vw, 3.8rem); font-weight: 800; color: #0f172a; line-height: 1.08; letter-spacing: -1.5px; }

        .research-page .marquee-wrapper {
          display: flex; overflow: hidden;
          -webkit-mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
          mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
          padding: 24px 0 40px;
          margin: -24px 0 -40px;
        }
        .research-page .marquee-track {
          display: flex; gap: 28px; cursor: grab; user-select: none; touch-action: pan-y;
          will-change: transform;
        }
        .research-page .marquee-track.dragging { cursor: grabbing; }

        .research-card {
          width: 340px; flex-shrink: 0; border-radius: 28px; background: #ffffff;
          border: 1px solid rgba(226, 232, 240, 0.9); transition: transform 0.25s ease, border-color 0.25s ease;
          overflow: hidden; box-shadow: 0 8px 24px rgba(15,23,42,0.04); display: flex; flex-direction: column;
        }
        .research-card:hover {
          transform: translateY(-8px);
          border-color: #2563eb;
        }
        .research-page .image-container { position: relative; width: 100%; height: 220px; overflow: hidden; flex-shrink: 0; pointer-events: none; background: #0f172a; }
        .research-page .image-container img { object-fit: cover; -webkit-user-drag: none; }

        .research-page .content-box { padding: 28px; flex-grow: 1; display: flex; flex-direction: column; pointer-events: none; }
        .research-page .content-box h3 { font-size: 1.35rem; font-weight: 800; color: #0f172a; margin: 0 0 12px 0; }
        .research-page .content-box p { color: #64748b; font-size: 0.95rem; line-height: 1.65; flex-grow: 1; }

        .research-page .footer-tag {
          margin-top: 22px; font-weight: 800; color: #2563eb; font-size: 10px;
          letter-spacing: 2px; text-transform: uppercase; display: flex; align-items: center; gap: 8px;
        }

        @media (max-width: 1024px) {
          .research-page { padding: 70px 0; }
          .research-content { margin-bottom: 40px; }
          .research-page .marquee-track { gap: 20px; }
          .research-card { width: 270px; border-radius: 24px; }
          .research-page .image-container { height: 170px; }
          .research-page .content-box { padding: 22px; }
        }

        @media (max-width: 640px) {
          .research-page { padding: 48px 0; }
          .research-card { width: 240px; border-radius: 20px; }
          .research-page .image-container { height: 150px; }
          .research-page .content-box { padding: 18px; }
        }
      `}</style>

      <section className="research-page" ref={sectionRef}>
        <div className="research-content">
          <p className="section-tag">{research.tag}</p>
          <h2>{research.heading}</h2>
        </div>

        <div className="marquee-wrapper">
          <div
            ref={trackRef}
            className={`marquee-track ${isDragging ? "dragging" : ""}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            {[...research.items, ...research.items].map((item, index) => (
              <div key={`${item.title}-${index}`} className="research-card">
                <div className="image-container">
                  <Image
                    src={item.image || "/images/service-ai-systems.jpg"}
                    alt={item.title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 240px, (max-width: 1024px) 270px, 340px"
                  />
                </div>
                <div className="content-box">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <div className="footer-tag">
                    <span>Hardvanta Research &amp; Engineering</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}