"use client";

import React from "react";
import {
  LegalLayout,
  LegalSection,
  LegalCallout,
  LegalList,
} from "@/components/legal/LegalLayout";
import { useSiteContent } from "@/components/providers/SiteContentProvider";

const TOC = [
  { id: "overview", label: "What Are Cookies & Local Storage?" },
  { id: "categories", label: "Storage Technologies We Use" },
  { id: "no-ads", label: "Zero Third-Party Ad Tracking" },
  { id: "control", label: "Managing Browser Cookies & Cache" },
  { id: "contact", label: "Questions & Updates" },
];

export default function CookiePolicyPage() {
  const { content } = useSiteContent();
  const { legal } = content;

  return (
    <LegalLayout
      badge="Transparency & Browser Storage"
      title="Cookie &"
      highlight="Storage Policy"
      subtitle={`Clear explanation of how ${legal.entityLegalName} uses strictly necessary browser storage and session tokens to deliver fast, reliable page performance.`}
      toc={TOC}
    >
      <LegalSection id="overview" index={1} title="What Are Cookies & Local Storage?">
        <p>
          Cookies and HTML5 browser storage (<code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">localStorage</code> /{" "}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">sessionStorage</code>)
          are small data entries stored locally by your web browser to preserve application state,
          accelerate page hydration, and secure authenticated sessions.
        </p>
      </LegalSection>

      <LegalSection id="categories" index={2} title="Storage Technologies We Use">
        <LegalList
          items={[
            "Strictly Necessary Performance Cache (hardvanta_site_content_v1): Stored in browser localStorage to cache published page text and configuration locally so repeat navigation renders instantaneously without layout shift or network lag.",
            "Authentication & Session Tokens (Firebase Auth): Used exclusively if an authorized administrator signs into the /admin portal via Google Sign-In. Public website visitors do not receive authentication cookies.",
            "Contact Session Guard: Temporary browser state used during active navigation so enquiry modals and forms behave predictably.",
          ]}
        />
      </LegalSection>

      <LegalSection id="no-ads" index={3} title="Zero Third-Party Ad Tracking">
        <LegalCallout title="Privacy-First Architecture">
          {legal.entityLegalName} does <strong>not</strong> deploy third-party advertising cookies,
          retargeting pixels, cross-site behavioral fingerprinting, or commercial data-broker tags on
          this website.
        </LegalCallout>
      </LegalSection>

      <LegalSection id="control" index={4} title="Managing Browser Cookies & Cache">
        <p>
          You can inspect, block, or delete cookies and site storage at any time through your
          browser&apos;s privacy settings (Chrome, Firefox, Safari, Edge). Disabling local storage
          will not block public pages, though pages may fetch fresh site content directly from our
          server on each reload, and administrative sign-in on{" "}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">/admin</code>{" "}
          requires session storage to remain enabled.
        </p>
      </LegalSection>

      <LegalSection id="contact" index={5} title="Questions & Updates">
        <p>
          For questions regarding browser storage or consent preferences, contact{" "}
          <a
            href={`mailto:${legal.grievanceOfficerEmail}`}
            className="text-blue-600 hover:underline font-medium"
          >
            {legal.grievanceOfficerEmail}
          </a>
          .
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
