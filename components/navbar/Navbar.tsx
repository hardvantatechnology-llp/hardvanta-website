"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";

const Navbar = () => {
  const { content } = useSiteContent();
  const { brand } = content;

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="navbar">
      {/* BRAND LOGO */}
      <Link href="/#home" className="logo-wrapper">
        <div className="logo-mark-box">
          <Image
            src={brand.logoUrl || "/logo/hardvanta.png"}
            alt={brand.legalEntityName}
            width={44}
            height={44}
            priority
            className="logo-image"
          />
        </div>

        <div className="logo-text">
          <h2>{brand.companyName}</h2>
          <span>{brand.subTitle}</span>
        </div>
      </Link>

      {/* DESKTOP NAV */}
      <nav className="desktop-nav" aria-label="Main navigation">
        <Link href="/#home">Home</Link>
        <Link href="/#about">About</Link>
        <Link href="/#services">Services</Link>
        <Link href="/#research">Research</Link>
        <Link href="/partners">Our Partners</Link>

        {/* DROPDOWN */}
        <div className="dropdown" ref={dropdownRef}>
          <button
            type="button"
            className="dropdown-btn"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            aria-expanded={dropdownOpen}
          >
            Company
            <span className={`dropdown-icon ${dropdownOpen ? "rotate" : ""}`}>
              ▾
            </span>
          </button>

          <div
            className={`dropdown-menu ${dropdownOpen ? "show-dropdown" : ""}`}
          >
            <Link href="/industries" onClick={() => setDropdownOpen(false)}>
              Industries
            </Link>
            <Link href="/partners" onClick={() => setDropdownOpen(false)}>
              Our Partners
            </Link>
            <Link href="/blog" onClick={() => setDropdownOpen(false)}>
              Blog
            </Link>
            <Link href="/team" onClick={() => setDropdownOpen(false)}>
              Team
            </Link>
            <Link href="/contact" onClick={() => setDropdownOpen(false)}>
              Contact
            </Link>
            <Link href="/admin" onClick={() => setDropdownOpen(false)}>
              Admin Panel
            </Link>
          </div>
        </div>
      </nav>

      {/* CTA */}
      <Link href={brand.navbarCtaHref || "/contact"} className="nav-btn">
        {brand.navbarCtaLabel || "Get In Touch"}
      </Link>

      {/* MOBILE MENU BUTTON */}
      <button
        type="button"
        className="mobile-menu-btn"
        aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        {mobileMenuOpen ? "✕" : "☰"}
      </button>

      {/* MOBILE MENU */}
      <div
        className={`mobile-menu ${mobileMenuOpen ? "show-mobile-menu" : ""}`}
      >
        <Link href="/#home" onClick={() => setMobileMenuOpen(false)}>
          Home
        </Link>
        <Link href="/#about" onClick={() => setMobileMenuOpen(false)}>
          About
        </Link>
        <Link href="/#services" onClick={() => setMobileMenuOpen(false)}>
          Services
        </Link>
        <Link href="/#research" onClick={() => setMobileMenuOpen(false)}>
          Research
        </Link>
        <Link href="/partners" onClick={() => setMobileMenuOpen(false)}>
          Our Partners
        </Link>
        <Link href="/industries" onClick={() => setMobileMenuOpen(false)}>
          Industries
        </Link>
        <Link href="/blog" onClick={() => setMobileMenuOpen(false)}>
          Blog
        </Link>
        <Link href="/team" onClick={() => setMobileMenuOpen(false)}>
          Team
        </Link>
        <Link href="/contact" onClick={() => setMobileMenuOpen(false)}>
          Contact
        </Link>
        <Link href="/admin" onClick={() => setMobileMenuOpen(false)}>
          Admin Panel
        </Link>
      </div>
    </header>
  );
};

export default Navbar;
