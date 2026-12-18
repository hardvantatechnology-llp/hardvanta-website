"use client";

import { useEffect, useRef, type ReactElement } from "react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import type { BlogPostItem } from "@/lib/siteContent";

type TagClass = BlogPostItem["tagClass"];

const VISUALS: Record<TagClass, ReactElement> = {
  ai: (
    <svg viewBox="0 0 160 160" fill="none">
      <g className="hv-draw" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <circle cx="80" cy="80" r="5" fill="currentColor" stroke="none" />
        <path d="M80 80L48 56M80 80L112 56M80 80L48 104M80 80L112 104M80 80L80 40M80 80L80 120" />
        <circle cx="48" cy="56" r="4" /><circle cx="112" cy="56" r="4" /><circle cx="48" cy="104" r="4" />
        <circle cx="112" cy="104" r="4" /><circle cx="80" cy="40" r="4" /><circle cx="80" cy="120" r="4" />
        <path d="M48 56L34 40M112 56L126 40M48 104L34 120M112 104L126 120" opacity="0.55" />
        <circle cx="34" cy="40" r="2.5" opacity="0.55" /><circle cx="126" cy="40" r="2.5" opacity="0.55" />
        <circle cx="34" cy="120" r="2.5" opacity="0.55" /><circle cx="126" cy="120" r="2.5" opacity="0.55" />
      </g>
    </svg>
  ),
  embedded: (
    <svg viewBox="0 0 160 160" fill="none">
      <g className="hv-draw" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="54" y="54" width="52" height="52" rx="4" />
        <rect x="68" y="68" width="24" height="24" rx="2" opacity="0.6" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <path d={`M${66 + i * 9} 54V38`} /><path d={`M${66 + i * 9} 106V122`} />
            <path d={`M54 ${66 + i * 9}H38`} /><path d={`M106 ${66 + i * 9}H122`} />
          </g>
        ))}
      </g>
    </svg>
  ),
  iot: (
    <svg viewBox="0 0 160 160" fill="none">
      <g className="hv-draw" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <circle cx="80" cy="112" r="5" fill="currentColor" stroke="none" />
        <path d="M62 100a25.5 25.5 0 0 1 36 0" />
        <path d="M48 86a44.5 44.5 0 0 1 64 0" opacity="0.75" />
        <path d="M34 72a63.5 63.5 0 0 1 92 0" opacity="0.5" />
        <circle cx="34" cy="40" r="4" /><circle cx="126" cy="40" r="4" />
        <circle cx="20" cy="112" r="3" opacity="0.55" /><circle cx="140" cy="112" r="3" opacity="0.55" />
        <path d="M34 44v12M126 44v12" opacity="0.55" />
      </g>
    </svg>
  ),
  pcb: (
    <svg viewBox="0 0 160 160" fill="none">
      <g className="hv-draw" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="36" y="36" width="88" height="88" rx="3" />
        <path d="M36 60h24v-8h20" /><path d="M124 76h-18v20h-16v18" />
        <path d="M36 104h16v-16h30v-16h18" opacity="0.7" />
        <circle cx="60" cy="52" r="3" fill="currentColor" stroke="none" />
        <circle cx="106" cy="96" r="3" fill="currentColor" stroke="none" />
        <circle cx="90" cy="72" r="3" fill="currentColor" stroke="none" />
        <circle cx="52" cy="104" r="3" fill="currentColor" stroke="none" />
      </g>
    </svg>
  ),
  robotics: (
    <svg viewBox="0 0 160 160" fill="none">
      <g className="hv-draw" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="46" cy="120" r="8" /><path d="M46 112V92l30-14" />
        <circle cx="76" cy="78" r="5" /><path d="M76 78l28-10" />
        <circle cx="104" cy="68" r="5" /><path d="M104 68l14 20" />
        <path d="M118 88l-10 10M118 88l6 12" opacity="0.7" /><path d="M30 120h10" opacity="0.55" />
      </g>
    </svg>
  ),
  startup: (
    <svg viewBox="0 0 160 160" fill="none">
      <g className="hv-draw" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M34 122L70 86l18 14 34-40" /><path d="M100 60h22v22" />
        <circle cx="34" cy="122" r="3" fill="currentColor" stroke="none" />
        <circle cx="70" cy="86" r="3" fill="currentColor" stroke="none" />
        <circle cx="88" cy="100" r="3" fill="currentColor" stroke="none" />
        <circle cx="122" cy="60" r="3" fill="currentColor" stroke="none" />
        <path d="M34 122h88" opacity="0.4" />
      </g>
    </svg>
  ),
};

function Visual({ tagClass, featured = false }: { tagClass: TagClass; featured?: boolean }) {
  return (
    <div className={`hv-visual${featured ? " hv-visual-featured" : ""}`}>
      <div className="hv-icon-badge">
        <div className="hv-icon">{VISUALS[tagClass] || VISUALS.ai}</div>
      </div>
    </div>
  );
}

export default function Blog() {
  const { content } = useSiteContent();
  const { blog } = content;
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = root.querySelectorAll(".hv-card, .hv-featured");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            setTimeout(() => el.classList.add("in-view"), i * 50);
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.1 }
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [blog.posts.length]);

  return (
    <section className="hv-blog" id="blog" ref={rootRef}>
      <style>{`
        .hv-blog{ --bg:#f7f9fc; --surface:#ffffff; --border:#e7ebf2; --navy:#0f1626; --muted:#64748b;
          --blue:#2563eb; --blue-2:#38bdf8; --blue-soft:#eef3ff; --panel-a:#0b1220; --panel-b:#060911;
          background:var(--bg); font-family: var(--font-sans), system-ui, sans-serif; color:var(--navy);
          padding:120px 24px 120px; -webkit-font-smoothing:antialiased; }
        .hv-blog h1,.hv-blog h2,.hv-blog h3{ letter-spacing:-0.01em; margin:0; }
        .hv-blog *{ box-sizing:border-box; }
        .hv-wrap{ max-width:1180px; margin:0 auto; }
        .hv-head{ max-width:640px; margin:0 auto 56px; text-align:center; }
        .hv-eyebrow{ display:inline-block; color:var(--blue); font-size:12px; font-weight:700; letter-spacing:0.14em;
          text-transform:uppercase; margin-bottom:14px; }
        .hv-head h2{ font-size:clamp(30px,4vw,42px); font-weight:800; line-height:1.18; margin-bottom:16px; }
        .hv-head h2 .grad{ background:linear-gradient(90deg,var(--blue),var(--blue-2)); -webkit-background-clip:text;
          background-clip:text; color:transparent; }
        .hv-head p{ color:var(--muted); font-size:16px; line-height:1.65; margin:0; }
        .hv-featured{ display:grid; grid-template-columns:1.1fr 1fr; background:var(--surface); border:1px solid var(--border);
          border-radius:18px; overflow:hidden; box-shadow:0 1px 2px rgba(15,22,38,0.04); margin-bottom:26px;
          opacity:0; transform:translateY(12px); }
        .hv-featured.in-view{ opacity:1; transform:translateY(0); transition:transform .4s ease, opacity .45s ease; }
        .hv-featured .hv-body{ padding:40px 42px; display:flex; flex-direction:column; justify-content:center; }
        .hv-badge-featured{ font-size:11px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:#b45309; margin-bottom:10px; }
        .hv-featured .hv-body h3{ font-size:25px; font-weight:700; margin-bottom:12px; line-height:1.3; }
        .hv-featured .hv-body p.hv-excerpt{ font-size:15px; color:var(--muted); line-height:1.7; margin:0 0 20px; }
        .hv-grid{ display:grid; grid-template-columns:repeat(3,1fr); gap:24px; }
        .hv-card{ background:var(--surface); border:1px solid var(--border); border-radius:16px; overflow:hidden;
          box-shadow:0 1px 2px rgba(15,22,38,0.04); transition:transform .25s ease, border-color .25s ease;
          opacity:0; transform:translateY(12px); }
        .hv-card.in-view{ opacity:1; transform:translateY(0); transition:transform .4s ease, opacity .45s ease; }
        .hv-card:hover{ transform:translateY(-4px); border-color:#dbe4f5; }
        .hv-visual{ position:relative; height:180px; overflow:hidden; display:flex; align-items:center; justify-content:center;
          background:linear-gradient(160deg, var(--panel-a), var(--panel-b)); }
        .hv-visual-featured{ height:100%; min-height:300px; }
        .hv-visual::before{ content:''; position:absolute; inset:0;
          background-image:linear-gradient(rgba(148,163,184,0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148,163,184,0.08) 1px, transparent 1px);
          background-size:26px 26px; mask-image:radial-gradient(circle at center, black 45%, transparent 85%); }
        .hv-icon-badge{ position:relative; z-index:2; width:84px; height:84px; border-radius:20px;
          background:rgba(37,99,235,0.14); border:1px solid rgba(96,165,250,0.45);
          display:flex; align-items:center; justify-content:center; transition:transform .25s ease; }
        .hv-visual-featured .hv-icon-badge{ width:116px; height:116px; border-radius:26px; }
        .hv-card:hover .hv-icon-badge{ transform:scale(1.06); }
        .hv-icon{ width:40px; height:40px; color:#8fbeff; }
        .hv-visual-featured .hv-icon{ width:56px; height:56px; }
        .hv-icon svg{ width:100%; height:100%; }
        .hv-body{ padding:22px 22px 20px; }
        .hv-tag{ font-size:11px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:var(--blue); display:block; margin-bottom:8px; }
        .hv-body h3{ font-size:16.5px; font-weight:700; margin-bottom:8px; line-height:1.35; }
        .hv-body p.hv-excerpt{ font-size:13.8px; line-height:1.6; color:var(--muted); margin:0 0 14px; }
        .hv-meta{ display:flex; align-items:center; gap:9px; font-size:12px; color:#64748b; padding-top:12px; border-top:1px solid var(--border); }
        .hv-foot-cta{ margin-top:52px; padding-top:28px; border-top:1px solid var(--border);
          display:flex; align-items:center; justify-content:center; gap:16px; flex-wrap:wrap; }
        .hv-foot-cta p{ color:var(--muted); font-size:14.5px; margin:0; }
        @media (max-width:920px){ .hv-featured{ grid-template-columns:1fr; } .hv-grid{ grid-template-columns:repeat(2,1fr); } }
        @media (max-width:600px){ .hv-grid{ grid-template-columns:1fr; } .hv-blog{ padding:90px 18px 90px; } .hv-featured .hv-body{ padding:26px; } }
        @media (prefers-reduced-motion: reduce){ .hv-card,.hv-featured{ transition:none; opacity:1; transform:none; } }
      `}</style>

      <div className="hv-wrap">
        <div className="hv-head">
          <span className="hv-eyebrow">{blog.eyebrow}</span>
          <h2>
            {blog.headingPrefix}
            <br />
            <span className="grad">{blog.headingHighlight}</span>
          </h2>
          <p>{blog.description}</p>
        </div>

        <div className="hv-featured">
          <Visual tagClass={blog.featured.tagClass} featured />
          <div className="hv-body">
            <span className="hv-badge-featured">Featured</span>
            <h3>{blog.featured.title}</h3>
            <p className="hv-excerpt">{blog.featured.excerpt}</p>
            <div className="hv-meta">
              <span>{blog.featured.tag}</span>
              <span aria-hidden="true">·</span>
              <span>{blog.featured.date}</span>
              <span aria-hidden="true">·</span>
              <span>{blog.featured.read}</span>
            </div>
          </div>
        </div>

        <div className="hv-grid">
          {blog.posts.map((post) => (
            <div className="hv-card" key={post.slug}>
              <Visual tagClass={post.tagClass} />
              <div className="hv-body">
                <span className="hv-tag">{post.tag}</span>
                <h3>{post.title}</h3>
                <p className="hv-excerpt">{post.excerpt}</p>
                <div className="hv-meta">
                  <span>{post.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.read}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="hv-foot-cta">
          <p>New engineering notes published regularly.</p>
        </div>
      </div>
    </section>
  );
}