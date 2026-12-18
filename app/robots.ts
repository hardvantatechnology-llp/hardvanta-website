import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const disallowed = ["/admin", "/admin/"];
  const aiCrawlers = [
    "Googlebot",
    "Google-Extended",
    "Bingbot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "GPTBot",
    "PerplexityBot",
    "ClaudeBot",
    "Applebot-Extended",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: disallowed,
      },
      ...aiCrawlers.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: disallowed,
      })),
    ],
    sitemap: "https://hardvantatechnologies.in/sitemap.xml",
    host: "https://hardvantatechnologies.in",
  };
}