// /llms.txt: a plain-text map of the site for AI assistants (llmstxt.org format), built from the catalogue.
import { animations, SINGLE_PRICE } from "@/lib/animations";
import { getGuide, getGuides } from "@/lib/guides";
import { PRO_MONTHLY_PRICE, PRO_YEARLY_PRICE, SITE_URL, INSTAGRAM_URL, YOUTUBE_URL } from "@/lib/links";

export const dynamic = "force-static";

export function GET() {
  const guides = getGuides();
  const lines = [
    "# Zelcodes",
    "",
    `> Zelcodes makes polished iOS UI animations (Liquid Glass tab bars, Dynamic Island toasts, hero transitions, sheets, carousels, onboarding) as complete, dependency-free SwiftUI projects for the latest iOS, each with a 1:1 Flutter port. ${animations.length} animations; ${SINGLE_PRICE} each, or all of them (plus every new one) with Zelcodes Pro at ${PRO_MONTHLY_PRICE}/month or ${PRO_YEARLY_PRICE}/year.`,
    "",
    "Each animation has a page with a preview and a \"how to build it\" guide that explains the technique and the key SwiftUI code. Code can be used in personal and commercial apps.",
    "",
    "## Guides (how to build each animation in SwiftUI)",
    "",
    ...guides.map((g) => `- [${g.title}](${SITE_URL}/guides/${g.slug}/): ${g.answer.split(". ")[0].replace(/[`*]/g, "")}.`),
    "",
    "## Animations (complete SwiftUI + Flutter projects)",
    "",
    ...animations.map(
      (a) =>
        `- [${a.title}](${SITE_URL}/animations/${a.slug}/): ${a.description} (${a.platform}, ${a.difficulty})${getGuide(a.slug) ? ` · guide: ${SITE_URL}/guides/${a.slug}/` : ""}`,
    ),
    "",
    "## About",
    "",
    `- [Pricing](${SITE_URL}/#pricing): ${SINGLE_PRICE} per animation; Zelcodes Pro ${PRO_MONTHLY_PRICE}/month or ${PRO_YEARLY_PRICE}/year for every animation, delivered as a private GitHub repo and zip.`,
    `- [YouTube Shorts](${YOUTUBE_URL}): a 15-second demo of every animation.`,
    `- [Instagram](${INSTAGRAM_URL}): reels and carousels of each animation.`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
