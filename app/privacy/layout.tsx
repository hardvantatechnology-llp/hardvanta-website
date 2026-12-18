import { buildPageMetadata } from "@/lib/seoMetadata";

export const metadata = buildPageMetadata({
  title: "Privacy Policy (DPDP Act 2023)",
  description:
    "Read Hardvanta Technologies LLP's Privacy Policy detailing personal data handling, DPDP Act 2023 rights, retention, and Grievance Officer contact.",
  path: "/privacy",
});

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
