/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Download } from "lucide-react";
import { getAnimation, SINGLE_PRICE, animations } from "@/lib/animations";
import { getGuide, getGuides } from "@/lib/guides";
import { MeshGradient } from "@/components/MeshGradient";
import { RichText } from "@/components/RichText";
import { JsonLd } from "@/components/JsonLd";
import { PRO_CHECKOUT_URL, PRO_MONTHLY_PRICE, SITE_URL } from "@/lib/links";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getGuides().map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const g = getGuide(slug);
  if (!g) return {};
  const a = getAnimation(slug);
  return {
    title: g.title,
    description: g.metaDescription,
    keywords: g.keywords,
    alternates: { canonical: `/guides/${g.slug}/` },
    openGraph: {
      title: g.title,
      description: g.metaDescription,
      type: "article",
      publishedTime: g.publishedAt,
      images: a ? [{ url: a.image, width: 800, height: 1067 }] : undefined,
    },
  };
}

export default async function GuidePage({ params }: PageProps) {
  const { slug } = await params;
  const g = getGuide(slug);
  if (!g) notFound();
  const a = getAnimation(slug);
  const url = `${SITE_URL}/guides/${g.slug}/`;
  const others = getGuides().filter((o) => o.slug !== g.slug);
  const related = [
    ...others.filter((o) => getAnimation(o.slug)?.category === a?.category),
    ...others.filter((o) => getAnimation(o.slug)?.category !== a?.category),
  ].slice(0, 4);

  return (
    <div className="relative">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "TechArticle",
              "@id": `${url}#article`,
              headline: g.title,
              description: g.metaDescription,
              abstract: g.answer,
              url,
              datePublished: g.publishedAt,
              dateModified: g.publishedAt,
              inLanguage: "en",
              proficiencyLevel: a?.difficulty,
              keywords: g.keywords.join(", "),
              image: a ? `${SITE_URL}${a.image}` : undefined,
              author: { "@id": `${SITE_URL}/#org` },
              publisher: { "@id": `${SITE_URL}/#org` },
              about: a ? { "@id": `${SITE_URL}/animations/${a.slug}/#code` } : undefined,
              mainEntityOfPage: url,
            },
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              mainEntity: [{ q: g.question, a: g.answer }, ...g.faq].map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Zelcodes", item: `${SITE_URL}/` },
                { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides/` },
                { "@type": "ListItem", position: 3, name: g.title, item: url },
              ],
            },
          ],
        }}
      />
      <MeshGradient intensity="soft" />
      <article className="relative mx-auto max-w-3xl px-4 pt-16 pb-16 [overflow-wrap:anywhere] sm:px-6">
        <Link href="/guides" className="inline-flex items-center gap-2 text-sm text-muted transition hover:text-foreground">
          <ArrowLeft size={14} /> All guides
        </Link>

        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
            <span className="rounded-full bg-foreground/5 px-2.5 py-1 font-medium text-foreground">Guide</span>
            {a && <span>{a.platform} + Flutter</span>}
            <span>·</span>
            <span>{g.readingMinutes} min read</span>
            <span>·</span>
            <time dateTime={g.publishedAt}>
              {new Date(g.publishedAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
            </time>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{g.title}</h1>
        </header>

        <section aria-labelledby="short-answer" className="glass mt-8 rounded-3xl p-6">
          <h2 id="short-answer" className="text-sm font-semibold tracking-wide text-muted uppercase">
            Short answer
          </h2>
          <p className="mt-2 text-sm font-medium text-foreground/90">{g.question}</p>
          <p className="mt-3 leading-relaxed">
            <RichText text={g.answer} />
          </p>
        </section>

        {a && (
          <figure className="glass mt-8 overflow-hidden rounded-[28px] p-3 sm:mx-auto sm:max-w-sm">
            <img src={a.image} alt={`${a.title} in SwiftUI: animation preview`} className="aspect-[3/4] w-full rounded-[22px] object-cover" />
            <figcaption className="px-2 pt-3 pb-1 text-center text-xs text-muted">
              {a.title}: {a.tagline.toLowerCase()}.
            </figcaption>
          </figure>
        )}

        <div className="mt-10 space-y-10">
          {g.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{s.heading}</h2>
              {s.paragraphs?.map((p, i) => (
                <p key={i} className="mt-4 leading-relaxed text-foreground/85">
                  <RichText text={p} />
                </p>
              ))}
              {s.bullets && (
                <ul className="mt-4 list-disc space-y-2 pl-5 text-foreground/85">
                  {s.bullets.map((b, i) => (
                    <li key={i}>
                      <RichText text={b} />
                    </li>
                  ))}
                </ul>
              )}
              {s.code && (
                <figure className="mt-5">
                  <pre className="w-0 min-w-full overflow-x-auto rounded-2xl border border-surface-border bg-[#0b0d12] p-4 text-[13px] leading-relaxed text-[#e6e8ee]">
                    <code className={`language-${s.code.language} font-mono`}>{s.code.code}</code>
                  </pre>
                  {s.code.caption && <figcaption className="mt-2 text-xs text-muted">{s.code.caption}</figcaption>}
                </figure>
              )}
            </section>
          ))}
        </div>

        {a && (
          <aside className="glass mt-12 rounded-3xl p-6 sm:p-8">
            <h2 className="text-lg font-semibold tracking-tight">Get the complete project</h2>
            <p className="mt-2 text-sm text-muted">
              The full {a.title} as a ready-to-run SwiftUI project ({a.platform.replace("SwiftUI · ", "")}) plus a 1:1
              Flutter port. No dependencies; use it in personal and client apps.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <a
                href={a.checkoutUrl}
                data-cta="guide-single"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition hover:opacity-90"
              >
                <Download size={14} /> Get {a.title} · {SINGLE_PRICE}
              </a>
              <a
                href={PRO_CHECKOUT_URL}
                data-cta="guide-pro"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-surface-border bg-surface px-6 py-3 text-sm font-medium transition hover:border-brand/60"
              >
                All {animations.length} with Pro · {PRO_MONTHLY_PRICE}/mo
              </a>
            </div>
            <Link href={`/animations/${a.slug}`} className="mt-4 inline-flex items-center gap-1 text-sm text-brand hover:underline">
              See the animation <ArrowUpRight size={14} />
            </Link>
          </aside>
        )}

        <section className="mt-12" aria-labelledby="faq">
          <h2 id="faq" className="text-xl font-semibold tracking-tight sm:text-2xl">
            FAQ
          </h2>
          <div className="mt-4 divide-y divide-surface-border">
            {g.faq.map((f) => (
              <div key={f.q} className="py-4">
                <h3 className="font-medium">{f.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/80">
                  <RichText text={f.a} />
                </p>
              </div>
            ))}
          </div>
        </section>

        {related.length > 0 && (
          <nav className="mt-12" aria-label="More guides">
            <h2 className="text-lg font-semibold tracking-tight">More SwiftUI animation guides</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/guides/${r.slug}`} className="glass block rounded-2xl p-4 text-sm font-medium transition hover:-translate-y-0.5">
                    {r.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </article>
    </div>
  );
}
