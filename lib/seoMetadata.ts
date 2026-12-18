import type { Metadata } from "next";

const BASE_URL = "https://hardvantatechnologies.in";

export function buildPageMetadata({
  title,
  description,
  path,
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}): Metadata {
  const url = `${BASE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | Hardvanta Technologies LLP`,
      description,
      url,
      siteName: "Hardvanta Technologies LLP",
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: "/images/hero-embedded-lab.jpg",
          width: 1200,
          height: 675,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Hardvanta Technologies LLP`,
      description,
      images: ["/images/hero-embedded-lab.jpg"],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
