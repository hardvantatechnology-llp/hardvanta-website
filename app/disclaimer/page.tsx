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
  { id: "informational", label: "Technical & Research Content Disclaimer" },
  { id: "life-safety", label: "High-Risk & Life-Safety Exclusion" },
  { id: "ai-systems", label: "Artificial Intelligence & Predictive Systems" },
  { id: "compliance", label: "Hardware Regulatory & Certification Scope" },
  { id: "silicon", label: "Third-Party Silicon, Errata & Open Source" },
];

export default function EngineeringDisclaimerPage() {
  const { content } = useSiteContent();
  const { legal } = content;

  return (
    <LegalLayout
      badge="Hardware, Firmware & AI Risk Allocation"
      title="Engineering"
      highlight="Disclaimer"
      subtitle={`Important technical, safety, regulatory certification, and AI reliability disclosures governing ${legal.entityLegalName}'s hardware, embedded, IoT, and software showcase.`}
      toc={TOC}
    >
      <LegalSection id="informational" index={1} title="Technical & Research Content Disclaimer">
        <p>
          Technical articles, reference architectures, laboratory capabilities, performance
          illustrations, and R&amp;D previews published on this website are provided strictly for
          informational and educational discussion. Real-world electrical, thermal, RF, and
          computational outcomes depend on environmental conditions, enclosure mechanics, power
          quality, BOM tolerances, and deployment integration.
        </p>
      </LegalSection>

      <LegalSection id="life-safety" index={2} title="High-Risk & Life-Safety Exclusion">
        <LegalCallout variant="warn" title="Critical Safety & Liability Notice">
          {legal.engineeringSafetyNote}
        </LegalCallout>
        <p>
          Unless governed by a separately executed formal engineering agreement that expressly
          specifies safety integrity levels (e.g., IEC 61508 SIL, ISO 26262 ASIL, IEC 62304, DO-178C,
          or ISO 13485), no design, prototype, firmware build, or AI module from{" "}
          <strong className="text-slate-900">{legal.entityLegalName}</strong> shall be deployed in:
        </p>
        <LegalList
          items={[
            "Life-support, clinical diagnostic, surgical, or implantable medical devices.",
            "Nuclear reactor control, aerospace flight control, defense weaponry, or railway signaling systems.",
            "Unattended hazardous industrial machinery lacking independent hardware emergency-stop interlocks.",
          ]}
        />
      </LegalSection>

      <LegalSection id="ai-systems" index={3} title="Artificial Intelligence & Predictive Systems">
        <p>
          AI, computer vision, anomaly-detection, and predictive-maintenance outputs are inherently
          probabilistic and depend on sensor calibration, training data quality, and operating
          conditions. Clients must maintain appropriate{" "}
          <strong className="text-slate-900">human-in-the-loop oversight</strong>, deterministic
          hardware watchdogs, and fail-safe limits rather than relying solely on autonomous model
          inference.
        </p>
      </LegalSection>

      <LegalSection id="compliance" index={4} title="Hardware Regulatory & Certification Scope">
        <p>
          Pre-compliance engineering (schematic capture, multi-layer PCB layout, DFMEA, and initial
          firmware validation) does not automatically constitute final regulatory certification such
          as <strong className="text-slate-900">BIS, WPC, CE, FCC, UL, or RoHS</strong> product
          approval. Responsibility for accredited third-party lab testing, final enclosure EMI/EMC
          shielding, and jurisdiction-specific market certifications is allocated explicitly within
          each signed Statement of Work (SOW).
        </p>
      </LegalSection>

      <LegalSection id="silicon" index={5} title="Third-Party Silicon, Errata & Open Source">
        <p>
          Embedded hardware and firmware solutions frequently incorporate third-party
          microcontrollers, RF transceivers, RTOS kernels, and open-source libraries.{" "}
          {legal.entityLegalName} is not responsible for undisclosed semiconductor manufacturer
          errata, end-of-life (EOL) component obsolescence, or upstream open-source security
          advisories arising outside an active maintenance retainer.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
