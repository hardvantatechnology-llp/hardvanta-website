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
  { id: "engagement", label: "Commercial Engagement & Proposals" },
  { id: "refunds", label: "Cancellation, NRE & Refund Policy" },
  { id: "scope-changes", label: "Change Requests & Component Lead Times" },
  { id: "grievance", label: "Formal Grievance Redressal Procedure" },
  { id: "ip-takedown", label: "Intellectual Property & Takedown Notices" },
];

export default function LegalPolicyPage() {
  const { content } = useSiteContent();
  const { legal, brand } = content;

  return (
    <LegalLayout
      badge="B2B Commercial Terms & Grievance Escalation"
      title="Engagement, Refund &"
      highlight="Grievance Policy"
      subtitle={`Clear governance on B2B engineering milestones, hardware prototype refunds, statutory grievance redressal, and intellectual property takedown procedures for ${legal.entityLegalName}.`}
      toc={TOC}
    >
      <LegalSection id="engagement" index={1} title="Commercial Engagement & Proposals">
        <p>
          {legal.entityLegalName} operates strictly as a B2B and institutional engineering, R&amp;D,
          and technology services firm. We do not process instant retail checkout orders through
          this website. Every paid project begins only after written acceptance of a formal
          commercial proposal, Purchase Order (PO), Master Service Agreement (MSA), and/or Statement
          of Work (SOW).
        </p>
      </LegalSection>

      <LegalSection id="refunds" index={2} title="Cancellation, NRE & Refund Policy">
        <LegalCallout variant="warn" title="Custom Engineering & Hardware Non-Refundability">
          {legal.refundEngagementNote}
        </LegalCallout>
        <LegalList
          items={[
            "Milestone & Retainer Payments: Payments tied to completed engineering milestones (architecture review, schematic delivery, Gerber release, firmware sprint, or test reports) are non-refundable once delivered or approved.",
            "Hardware Fabrication & BOM Procurement: Costs incurred for PCB fabrication, stencil tooling, electronic component procurement, enclosures, or third-party lab testing cannot be cancelled or refunded once vendor orders are placed.",
            "Pre-Commencement Cancellation: If a client cancels an engagement in writing prior to resource allocation or procurement, any unearned advance deposit will be refunded within 15–30 business days after deducting documented administrative or scoping effort.",
            "Duplicate / Erroneous Transfers: Verified duplicate invoice payments or bank transfer errors are refunded in full within 10 business days via the original banking channel.",
          ]}
        />
      </LegalSection>

      <LegalSection id="scope-changes" index={3} title="Change Requests & Component Lead Times">
        <p>
          Hardware and embedded software iterations requested outside the signed SOW baseline
          require a written Change Request (CR) specifying revised fee and schedule impacts. Delivery
          timelines involving imported semiconductors or custom fabrication are subject to vendor
          lead times and customs clearance.
        </p>
      </LegalSection>

      <LegalSection id="grievance" index={4} title="Formal Grievance Redressal Procedure">
        <p>
          For any privacy complaint, billing discrepancy, service escalation, or legal concern,
          submit a written notice containing your full name, organization, contact details, and a
          concise summary of the issue to our Grievance Officer:
        </p>
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1.5 text-sm text-slate-700">
          <p>
            <strong>Grievance Officer:</strong> {legal.grievanceOfficerName} (
            {legal.grievanceOfficerRole})
          </p>
          <p>
            <strong>Email:</strong>{" "}
            <a
              href={`mailto:${legal.grievanceOfficerEmail}`}
              className="text-blue-600 hover:underline font-medium"
            >
              {legal.grievanceOfficerEmail}
            </a>{" "}
            (CC:{" "}
            <a href={`mailto:${brand.email}`} className="text-blue-600 hover:underline font-medium">
              {brand.email}
            </a>
            )
          </p>
          <p>
            <strong>Office Address:</strong> {legal.registeredOffice}
          </p>
          <p>
            <strong>Resolution Timeline:</strong> Written acknowledgment within 48 business hours and
            formal resolution within {legal.grievanceResponseDays} days.
          </p>
        </div>
      </LegalSection>

      <LegalSection id="ip-takedown" index={5} title="Intellectual Property & Takedown Notices">
        <p>
          If you believe any content, logo, or technical reference published on this website
          infringes a valid copyright, patent, or trademark owned by you, please send a signed
          written notice to{" "}
          <a
            href={`mailto:${legal.grievanceOfficerEmail}`}
            className="text-blue-600 hover:underline font-medium"
          >
            {legal.grievanceOfficerEmail}
          </a>{" "}
          identifying the exact URL, proof of ownership, and your contact details. Validated claims
          will be reviewed and addressed promptly in accordance with the Copyright Act, 1957 and
          Information Technology Rules, 2021.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
