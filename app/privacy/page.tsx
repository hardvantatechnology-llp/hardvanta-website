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
  { id: "scope", label: "Data Fiduciary Identity & Scope" },
  { id: "collection", label: "Information We Collect" },
  { id: "purpose", label: "Lawful Purpose & Consent (DPDP Act)" },
  { id: "storage", label: "Storage, Cloud Processing & Retention" },
  { id: "security", label: "Reasonable Security Practices" },
  { id: "sharing", label: "No Sale of Data & Limited Disclosures" },
  { id: "rights", label: "Your Rights as a Data Principal" },
  { id: "children", label: "Minimum Age & Children's Privacy" },
  { id: "grievance", label: "Grievance Officer & Redressal" },
  { id: "updates", label: "Policy Revisions & Contact" },
];

export default function PrivacyPolicyPage() {
  const { content } = useSiteContent();
  const { legal, brand } = content;

  return (
    <LegalLayout
      badge="DPDP Act 2023 & IT Rules Compliance"
      title="Privacy"
      highlight="Policy"
      subtitle={`How ${legal.entityLegalName} collects, processes, stores, and protects personal and technical data when you interact with our digital platforms or submit engineering enquiries.`}
      toc={TOC}
    >
      <LegalSection id="scope" index={1} title="Data Fiduciary Identity & Scope">
        <p>
          This Privacy Policy is published by{" "}
          <strong className="text-slate-900">{legal.entityLegalName}</strong> ({" "}
          {legal.llpinOrReg}), having its registered office at{" "}
          <strong className="text-slate-900">{legal.registeredOffice}</strong>{" "}
          (&ldquo;Hardvanta&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;).
        </p>
        <p>{legal.privacyIntroNote}</p>
        <p>
          This policy applies to all visitors, prospective enterprise clients, academic or industry
          partners, and job/research applicants accessing our public website or submitting
          consultation enquiries. Separate executed Non-Disclosure Agreements (NDAs), Master
          Service Agreements (MSAs), or Statements of Work (SOWs) govern project-level technical
          artefacts and proprietary client data.
        </p>
      </LegalSection>

      <LegalSection id="collection" index={2} title="Information We Collect">
        <p>
          We follow strict data minimization and collect only information relevant to legitimate
          engineering enquiries, partnership outreach, and platform security:
        </p>
        <LegalList
          items={[
            "Enquiry & Contact Details: Your full name, business or personal email address, 10-digit mobile phone number, organization name, project subject, and message submitted through our Contact Portal.",
            "Consent Audit Metadata: Timestamp of your explicit privacy consent acceptance and enquiry workflow status inside our encrypted enquiries register.",
            "Administrative Authentication Data: For authorized Hardvanta personnel signing into the Website Admin Panel via Google Sign-In, Google account name, email address, and verification status are processed strictly for access control.",
            "Technical & Diagnostic Data: Browser type, viewport characteristics, and local browser caching entries strictly required to render site content reliably without layout flicker.",
          ]}
        />
        <LegalCallout variant="warn" title="Do Not Transmit Unsolicited Trade Secrets">
          Please do not attach or paste confidential schematics, unpatented source code, PCB
          Gerber files, or export-controlled defense specifications into public contact forms prior
          to executing a mutual Non-Disclosure Agreement with {legal.entityLegalName}.
        </LegalCallout>
      </LegalSection>

      <LegalSection id="purpose" index={3} title="Lawful Purpose & Consent (DPDP Act)">
        <p>
          In accordance with the <strong className="text-slate-900">Digital Personal Data Protection Act, 2023 (India)</strong>{" "}
          and the Information Technology (Reasonable Security Practices and Procedures and Sensitive
          Personal Data or Information) Rules, 2011, we process personal data only:
        </p>
        <LegalList
          items={[
            "On the basis of your explicit, affirmative, informed consent prior to submitting an enquiry or consultation request.",
            "To evaluate engineering feasibility, respond to B2B or institutional partnership requests, and schedule technical consultations.",
            "To maintain operational security, prevent automated form abuse or denial-of-service attacks, and enforce administrative role-based access control.",
            "To comply with applicable statutory obligations, tax/corporate record-keeping rules, or lawful orders issued by competent Indian authorities.",
          ]}
        />
      </LegalSection>

      <LegalSection id="storage" index={4} title="Storage, Cloud Processing & Retention">
        <p>
          Enquiry submissions are persisted in access-controlled Google Cloud Firestore
          infrastructure protected by TLS encryption in transit and AES-256 encryption at rest. Only
          authenticated and explicitly authorized Hardvanta administrators may list, read, update,
          or delete enquiry records.
        </p>
        <p>
          Personal enquiry data is retained only for as long as necessary to fulfill your request,
          evaluate a commercial or research engagement, or for up to{" "}
          <strong className="text-slate-900">36 months</strong> from last interaction (unless a
          longer period is required under an executed contract or statutory audit law), after which
          it is securely erased.
        </p>
      </LegalSection>

      <LegalSection id="security" index={5} title="Reasonable Security Practices">
        <p>
          We implement administrative, technical, and organizational safeguards aligned with{" "}
          <strong className="text-slate-900">IS/ISO/IEC 27001</strong> principles and Section 43A
          of the Information Technology Act, 2000, including cryptographic transport security
          (HTTPS/TLS), strict Firestore server-side schema validation, verified email-locked
          administrative permissions, and zero public listing of visitor submissions.
        </p>
      </LegalSection>

      <LegalSection id="sharing" index={6} title="No Sale of Data & Limited Disclosures">
        <LegalCallout title="Strict Non-Monetization Commitment">
          {legal.entityLegalName} does <strong>not</strong> sell, rent, lease, broker, or trade
          your personal information to data brokers, advertising networks, or third parties.
        </LegalCallout>
        <p>
          Data may be processed on our behalf solely by vetted infrastructure sub-processors (such
          as Google Cloud / Firebase for hosting, authentication, and encrypted storage) bound by
          data protection obligations, or disclosed where strictly mandated by applicable law,
          court order, or government regulatory notice.
        </p>
      </LegalSection>

      <LegalSection id="rights" index={7} title="Your Rights as a Data Principal">
        <p>
          Under the DPDP Act, 2023, you have the right to exercise the following controls over your
          personal data held by us:
        </p>
        <LegalList
          items={[
            "Right to Access Information: Request a summary of the personal data we process about you and the processing activities undertaken.",
            "Right to Correction & Updating: Request correction of inaccurate, incomplete, or outdated contact details.",
            "Right to Erasure & Withdrawal of Consent: Withdraw consent or request deletion of your enquiry records at any time (withdrawal applies prospectively and does not affect prior lawful processing).",
            "Right to Nominate: Nominate an individual to exercise your data rights in the event of death or incapacity.",
            "Right of Grievance Redressal: Escalate any privacy concern directly to our designated Grievance Officer prior to approaching the Data Protection Board of India.",
          ]}
        />
      </LegalSection>

      <LegalSection id="children" index={8} title="Minimum Age & Children's Privacy">
        <p>
          Our website, engineering consultancy, and enquiry portals are strictly intended for
          business, academic, and adult users aged{" "}
          <strong className="text-slate-900">{legal.minimumAgeYears} years or older</strong>. We do
          not knowingly collect or process personal data of children under{" "}
          {legal.minimumAgeYears} years of age without verifiable consent of a parent or lawful
          guardian as mandated under Section 9 of the DPDP Act, 2023. If you believe a minor has
          submitted personal data to us, contact our Grievance Officer for immediate deletion.
        </p>
      </LegalSection>

      <LegalSection id="grievance" index={9} title="Grievance Officer & Redressal">
        <p>
          In compliance with the DPDP Act, 2023 and the Information Technology (Intermediary
          Guidelines and Digital Media Ethics Code) Rules, 2021, our designated point of contact
          for privacy requests, consent withdrawal, and grievances is:
        </p>
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1.5 text-sm text-slate-700">
          <p>
            <strong>Name:</strong> {legal.grievanceOfficerName} ({legal.grievanceOfficerRole})
          </p>
          <p>
            <strong>Email:</strong>{" "}
            <a
              href={`mailto:${legal.grievanceOfficerEmail}`}
              className="text-blue-600 hover:underline font-medium"
            >
              {legal.grievanceOfficerEmail}
            </a>
          </p>
          <p>
            <strong>Registered Office:</strong> {legal.registeredOffice}
          </p>
          <p>
            <strong>Response SLA:</strong> Acknowledged promptly and resolved within{" "}
            {legal.grievanceResponseDays} days of receipt.
          </p>
        </div>
      </LegalSection>

      <LegalSection id="updates" index={10} title="Policy Revisions & Contact">
        <p>
          We may update this Privacy Policy to reflect statutory amendments, regulatory
          notifications under the DPDP Rules, or changes in our technical architecture. The
          revision date at the top of this page indicates when it was last updated. For general
          corporate communications, write to{" "}
          <a href={`mailto:${brand.email}`} className="text-blue-600 hover:underline font-medium">
            {brand.email}
          </a>
          .
        </p>
      </LegalSection>
    </LegalLayout>
  );
}