import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MeshGradient } from "@/components/MeshGradient";
import { JsonLd } from "@/components/JsonLd";
import { getGuides } from "@/lib/guides";
import { getAnimation } from "@/lib/animations";
import { SITE_URL } from "@/lib/links";

export const metadata: Metadata = {
  title: "SwiftUI animation guides: how to build iOS UI animations",
  description:
    "Step-by-step guides to building iOS UI animations in SwiftUI: Liquid Glass tab bars, Dynamic Island toasts, hero transitions, sheets, carousels and more, each with the key code.",
  alternates: { canonical: "/guides/" },
};

export default function GuidesIndex() {
  const guides = getGuides();
  return (
    <div className="relative">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "SwiftUI animation guides",
          url: `${SITE_URL}/guides/`,
          publisher: { "@id": `${SITE_URL}/#org` },
          hasPart: guides.map((g) => ({ "@type": "TechArticle", headline: g.title, url: `${SITE_URL}/guides/${g.slug}/` })),
        }}
      />
      <MeshGradient intensity="soft" />
      <div className="relative mx-auto max-w-4xl px-4 pt-20 pb-16 sm:px-6">
        <header className="mx-auto max-w-2xl text-center">
          <span className="glass inline-flex rounded-full px-3 py-1 text-xs text-muted">Guides</span>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-5xl">
            How to build <span className="text-gradient">iOS animations</span> in SwiftUI
          </h1>
          <p className="mt-4 text-muted">
            Each guide answers one question: how the effect works, the SwiftUI APIs behind it, and the key code. The
            complete projects (with Flutter ports) are in the Zelcodes library.
          </p>
        </header>
        <ul className="mt-14 grid gap-4 sm:grid-cols-2">
          {guides.map((g) => {
            const a = getAnimation(g.slug);
            return (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="glass group flex h-full flex-col rounded-3xl p-6 transition hover:-translate-y-0.5">
                  <span className="text-xs text-muted">{a?.category ?? "Guide"} · {g.readingMinutes} min</span>
                  <span className="mt-2 font-semibold tracking-tight">{g.title}</span>
                  <span className="mt-2 line-clamp-3 text-sm text-muted">{g.metaDescription}</span>
                  <ArrowUpRight size={14} className="mt-4 text-muted transition group-hover:text-foreground" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
