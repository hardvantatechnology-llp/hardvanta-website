import { buildPageMetadata } from "@/lib/seoMetadata";

export const metadata = buildPageMetadata({
  title: "Cookie & Local Storage Policy",
  description:
    "Learn how Hardvanta Technologies LLP uses strictly necessary local cache storage and authenticated session tokens without third-party ad tracking.",
  path: "/cookies",
});

export default function CookiesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
