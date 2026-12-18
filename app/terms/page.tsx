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
  { id: "acceptance", label: "Acceptance & Legal Entity" },
  { id: "precedence", label: "Informational Site vs. Commercial Contracts" },
  { id: "acceptable-use", label: "Acceptable Use & Prohibited Conduct" },
  { id: "ip", label: "Intellectual Property & Trademarks" },
  { id: "confidentiality", label: "Unsolicited Submissions & NDA Requirement" },
  { id: "third-party", label: "Third-Party Links & Services" },
  { id: "warranties", label: "Disclaimer of Warranties" },
  { id: "liability", label: "Limitation of Liability & Indemnity" },
  { id: "force-majeure", label: "Force Majeure & Export Compliance" },
  { id: "arbitration", label: "Dispute Resolution, Arbitration & Jurisdiction" },
];

export default function TermsOfServicePage() {
  const { content } = useSiteContent();
  const { legal, brand } = content;

  return (
    <LegalLayout
      badge="Commercial & Website Governance"
      title="Terms of"
      highlight="Service"
      subtitle={`Legal terms governing access to the ${legal.entityLegalName} website, intellectual property rights, commercial contract precedence, and dispute resolution under Indian law.`}
      toc={TOC}
    >
      <LegalSection id="acceptance" index={1} title="Acceptance & Legal Entity">
        <p>
          These Terms of Service (&ldquo;Terms&rdquo;) constitute a binding electronic record under
          the <strong className="text-slate-900">Information Technology Act, 2000</strong> and rules
          thereunder, governing your access to and use of the website operated by{" "}
          <strong className="text-slate-900">{legal.entityLegalName}</strong> ({legal.llpinOrReg}),
          with its office at <strong className="text-slate-900">{legal.registeredOffice}</strong>.
        </p>
        <p>
          By accessing, browsing, or submitting an enquiry on this website, you represent that you
          are at least <strong className="text-slate-900">{legal.minimumAgeYears} years of age</strong>{" "}
          (or authorized to represent a corporate entity) and agree to comply with these Terms.
        </p>
      </LegalSection>

      <LegalSection id="precedence" index={2} title="Informational Site vs. Commercial Contracts">
        <p>{legal.termsDisclaimerNote}</p>
        <LegalCallout title="Order of Precedence">
          Nothing published on this website—including capability descriptions, service summaries,
          research notes, partner listings, or blog articles—constitutes a binding offer, warranty,
          or fixed quotation. All engineering, PCB design, firmware, IoT, and AI engagements are
          governed exclusively by a mutually executed{" "}
          <strong>Non-Disclosure Agreement (NDA)</strong>,{" "}
          <strong>Master Service Agreement (MSA)</strong>, and project-specific{" "}
          <strong>Statement of Work (SOW)</strong>. In the event of any conflict, signed
          commercial agreements strictly prevail over these website Terms.
        </LegalCallout>
      </LegalSection>

      <LegalSection id="acceptable-use" index={3} title="Acceptable Use & Prohibited Conduct">
        <p>
          You agree to use this website strictly for lawful informational and business-enquiry
          purposes. You shall not:
        </p>
        <LegalList
          items={[
            "Attempt unauthorized access to administrative routes (/admin), Firebase backends, APIs, or underlying server infrastructure.",
            "Deploy automated scrapers, bots, crawlers, or stress-testing tools to harvest content or submit spam/fraudulent enquiries.",
            "Introduce viruses, trojans, malicious payloads, or attempt denial-of-service disruption.",
            "Impersonate any officer, engineer, partner, or representative of Hardvanta Technologies LLP.",
            "Frame, mirror, or misrepresent website content as your own or imply false endorsement or partnership.",
          ]}
        />
      </LegalSection>

      <LegalSection id="ip" index={4} title="Intellectual Property & Trademarks">
        <p>
          All content, engineering diagrams, technical publications, PCB/firmware demonstrations,
          graphics, source code, logos, and the &ldquo;{brand.companyName}&rdquo; brand marks on
          this website are the exclusive intellectual property of{" "}
          <strong className="text-slate-900">{legal.entityLegalName}</strong> or its respective
          licensors and partners, protected under the Copyright Act, 1957, Trade Marks Act, 1999,
          and applicable international treaties.
        </p>
        <p>
          No license or right is granted by implication or estoppel. You may view or print single
          copies strictly for internal evaluation of Hardvanta&apos;s services, provided all
          proprietary notices remain intact.
        </p>
      </LegalSection>

      <LegalSection id="confidentiality" index={5} title="Unsolicited Submissions & NDA Requirement">
        <p>
          Submission of a project enquiry through our website does not establish a fiduciary,
          confidential, or client-consultant relationship. Confidential engineering specifications,
          proprietary algorithms, or schematic files should be shared only after both parties
          execute a written NDA.
        </p>
      </LegalSection>

      <LegalSection id="third-party" index={6} title="Third-Party Links & Services">
        <p>
          Our website may reference partner organizations or link to external websites (such as
          LinkedIn, Google Maps, or technology vendors). These links are provided solely for
          convenience and do not constitute an endorsement or assumption of liability for external
          content, uptime, or privacy practices.
        </p>
      </LegalSection>

      <LegalSection id="warranties" index={7} title="Disclaimer of Warranties">
        <p>
          THIS WEBSITE AND ALL CONTENT ARE PROVIDED ON AN &ldquo;AS IS&rdquo; AND &ldquo;AS
          AVAILABLE&rdquo; BASIS. TO THE FULLEST EXTENT PERMITTED BY LAW, {legal.entityLegalName.toUpperCase()}{" "}
          DISCLAIMS ALL EXPRESS OR IMPLIED WARRANTIES, INCLUDING MERCHANTABILITY, FITNESS FOR A
          PARTICULAR PURPOSE, TITLE, NON-INFRINGEMENT, AND UNINTERRUPTED AVAILABILITY.
        </p>
      </LegalSection>

      <LegalSection id="liability" index={8} title="Limitation of Liability & Indemnity">
        <p>
          To the maximum extent permitted under Indian law, in no event shall{" "}
          <strong className="text-slate-900">{legal.entityLegalName}</strong>, its designated
          partners, engineers, or affiliates be liable for any indirect, incidental, special,
          exemplary, or consequential damages (including loss of profits, production downtime, data
          loss, or procurement of substitute goods) arising out of your use of or inability to use
          this website, even if advised of the possibility of such damages.
        </p>
        <p>
          You agree to indemnify and hold harmless {legal.entityLegalName} and its partners from
          claims, losses, or legal costs arising from your breach of these Terms, misuse of the
          website, or infringement of third-party rights.
        </p>
      </LegalSection>

      <LegalSection id="force-majeure" index={9} title="Force Majeure & Export Compliance">
        <p>
          Neither party shall be liable for failure or delay in website availability or non-binding
          communications caused by events beyond reasonable control, including natural disasters,
          grid or telecom outages, cyber-attacks, government restrictions, or supply-chain
          disruptions. Visitors accessing this site outside India are responsible for compliance
          with local laws and applicable export/import controls.
        </p>
      </LegalSection>

      <LegalSection
        id="arbitration"
        index={10}
        title="Dispute Resolution, Arbitration & Jurisdiction"
      >
        <LegalCallout title="Mandatory Escalation & Arbitration Clause">
          Before initiating formal proceedings, any dispute or claim relating to these Terms must
          first be raised in writing to{" "}
          <a
            href={`mailto:${legal.grievanceOfficerEmail}`}
            className="text-blue-700 underline font-medium"
          >
            {legal.grievanceOfficerEmail}
          </a>{" "}
          for good-faith resolution within 30 days.
        </LegalCallout>
        <p>
          Unresolved disputes arising out of or in connection with these Terms shall be referred to
          and finally resolved by arbitration under the{" "}
          <strong className="text-slate-900">Arbitration and Conciliation Act, 1996</strong> (as
          amended), conducted in English by a sole arbitrator mutually appointed by the parties. The
          seat and venue of arbitration shall be{" "}
          <strong className="text-slate-900">{legal.jurisdictionCity}</strong>.
        </p>
        <p>
          Subject to the foregoing arbitration clause, these Terms are governed by the laws of the
          Republic of India, and the competent courts in{" "}
          <strong className="text-slate-900">{legal.jurisdictionCity}</strong> shall have exclusive
          jurisdiction.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}