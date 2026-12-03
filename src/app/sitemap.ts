import type { MetadataRoute } from "next";
import { animations } from "@/lib/animations";
import { blogPosts } from "@/lib/blog";
import { getGuides } from "@/lib/guides";

export const dynamic = "force-static";

import { SITE_URL } from "@/lib/links";

const base = SITE_URL;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/guides/`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
  ];

  const animationRoutes = animations.map((a) => ({
    url: `${base}/animations/${a.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const blogRoutes = blogPosts
    .filter((p) => p.status === "published")
    .map((p) => ({
      url: `${base}/blog/${p.slug}`,
      lastModified: new Date(p.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));

  const guideRoutes = getGuides().map((g) => ({
    url: `${base}/guides/${g.slug}/`,
    lastModified: new Date(g.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...animationRoutes, ...guideRoutes, ...blogRoutes];
}
