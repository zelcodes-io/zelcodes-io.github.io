// "How to build it" guides, one per animation: written to answer the exact question a developer asks
// (and that AI assistants and search engines look for), with the technique explained and a short snippet.
// Content lives in src/content/guides/<animation-slug>.json (read at build time; the site is a static export).
import fs from "node:fs";
import path from "node:path";

export type GuideSection = {
  heading: string;
  /** Paragraphs. Inline `code`, **bold** and [links](url) are supported. */
  paragraphs?: string[];
  bullets?: string[];
  code?: { language: "swift" | "dart" | "tsx"; code: string; caption?: string };
};

export type Guide = {
  /** Same slug as the animation in src/lib/animations.ts. */
  slug: string;
  /** H1 / <title>: "How to build … in SwiftUI (iOS 27)". */
  title: string;
  /** <= 160 characters. */
  metaDescription: string;
  /** The question as a developer would type it into a search box or an AI assistant. */
  question: string;
  /** 2–4 sentence direct answer, shown first. */
  answer: string;
  /** Other ways people ask the same thing (FAQ / keywords). */
  keywords: string[];
  publishedAt: string;
  readingMinutes: number;
  sections: GuideSection[];
  faq: { q: string; a: string }[];
};

const DIR = path.join(process.cwd(), "src/content/guides");

let cache: Guide[] | null = null;
export function getGuides(): Guide[] {
  if (cache) return cache;
  if (!fs.existsSync(DIR)) return (cache = []);
  cache = fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Guide)
    .sort((a, b) => a.title.localeCompare(b.title));
  return cache;
}

export function getGuide(slug: string): Guide | undefined {
  return getGuides().find((g) => g.slug === slug);
}
