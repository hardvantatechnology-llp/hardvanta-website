"use client";

import Image from "next/image";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";

export default function TeamPage() {
  const { content } = useSiteContent();
  const { team } = content;

  return (
    <>
      <Navbar />
      <main className="team-page">
        <section className="team-hero">
          <div className="team-hero-content">
            <p className="section-tag">OUR LEADERSHIP</p>

            <h1>
              {team.heading}
              <span> · Hardvanta</span>
            </h1>

            <p className="team-hero-description">{team.description}</p>
          </div>
        </section>

        <section className="team-main-grid">
          {team.members.map((member, index) => (
            <article key={`${member.name}-${index}`} className="team-member">
              <div className="team-image-wrapper">
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  loading="lazy"
                  sizes="(max-width: 480px) 100vw, (max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                  className="team-member-image"
                />
                <div className="team-image-overlay" />
              </div>

              <div className="team-member-content">
                <span className="team-role">{member.role}</span>
                <h3>{member.name}</h3>
                <p className="team-description">{member.description}</p>
              </div>
            </article>
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
}
