"use client";

// Checkout attribution. Polar saves utm_* and reference_id from a checkout link's URL on the checkout,
// so every click on a buy.polar.sh link is tagged with where the visitor came from:
//   utm_source / utm_medium / utm_campaign  first touch: the landing URL's own utm_* tags (e.g. a YouTube
//                                           Short's link), else the referring site, else "direct"
//   utm_content                             the page the Buy button is on (e.g. /animations/paging-tab-bar/)
//   utm_term                                which button: data-cta="pricing-pro" etc., else the link text
// Analytics tools (Microsoft Clarity, Google Analytics) get a "checkout_click" event when present.
import { useEffect } from "react";

const KEY = "zc_first_touch";
const UTM = ["utm_source", "utm_medium", "utm_campaign"] as const;
type Touch = Partial<Record<(typeof UTM)[number], string>>;

function sourceFromReferrer(ref: string): Touch {
  if (!ref) return { utm_source: "direct", utm_medium: "none" };
  let host = "";
  try {
    host = new URL(ref).hostname.replace(/^www\./, "");
  } catch {
    return { utm_source: "unknown", utm_medium: "referral" };
  }
  if (host === location.hostname) return {};
  const map: [RegExp, string, string][] = [
    [/(^|\.)chatgpt\.com$|(^|\.)openai\.com$/, "chatgpt", "ai"],
    [/(^|\.)perplexity\.ai$/, "perplexity", "ai"],
    [/^gemini\.google\.com$|^bard\.google\.com$/, "gemini", "ai"],
    [/(^|\.)claude\.ai$/, "claude", "ai"],
    [/^copilot\.microsoft\.com$/, "copilot", "ai"],
    [/(^|\.)you\.com$|(^|\.)phind\.com$|(^|\.)kagi\.com$|(^|\.)deepseek\.com$|(^|\.)grok\.com$|(^|\.)meta\.ai$|(^|\.)mistral\.ai$/, "other-ai", "ai"],
    [/(^|\.)instagram\.com$/, "instagram", "social"],
    [/(^|\.)facebook\.com$|(^|\.)fb\.com$/, "facebook", "social"],
    [/(^|\.)youtube\.com$|^youtu\.be$/, "youtube", "social"],
    [/(^|\.)reddit\.com$/, "reddit", "social"],
    [/(^|\.)pinterest\.[a-z.]+$|^pin\.it$/, "pinterest", "social"],
    [/^t\.co$|(^|\.)x\.com$|(^|\.)twitter\.com$/, "x", "social"],
    [/(^|\.)linkedin\.com$|^lnkd\.in$/, "linkedin", "social"],
    [/(^|\.)google\./, "google", "organic"],
    [/(^|\.)bing\.com$/, "bing", "organic"],
    [/(^|\.)duckduckgo\.com$/, "duckduckgo", "organic"],
    [/(^|\.)github\.com$/, "github", "referral"],
  ];
  for (const [re, src, med] of map) if (re.test(host)) return { utm_source: src, utm_medium: med };
  return { utm_source: host, utm_medium: "referral" };
}

function firstTouch(): Touch {
  let saved: Touch | null = null;
  try {
    saved = JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {}
  const q = new URLSearchParams(location.search);
  const fromUrl: Touch = {};
  for (const k of UTM) {
    const v = q.get(k);
    if (v) fromUrl[k] = v;
  }
  // A tagged landing always wins (it's the most specific); otherwise keep the first touch we saw.
  // Meta adds fbclid to outbound links from Facebook and Instagram; use it when the referrer was stripped.
  if (!Object.keys(fromUrl).length && q.get("fbclid") && !document.referrer)
    Object.assign(fromUrl, { utm_source: "meta", utm_medium: "social" });
  let touch: Touch = Object.keys(fromUrl).length ? fromUrl : saved || sourceFromReferrer(document.referrer);
  if (!Object.keys(touch).length) touch = { utm_source: "direct", utm_medium: "none" };
  try {
    localStorage.setItem(KEY, JSON.stringify(touch));
  } catch {}
  return touch;
}

declare global {
  interface Window {
    clarity?: (...a: unknown[]) => void;
    gtag?: (...a: unknown[]) => void;
  }
}

export function CheckoutTracking() {
  useEffect(() => {
    const touch = firstTouch();
    window.clarity?.("set", "first_touch_source", touch.utm_source || "");
    window.clarity?.("set", "first_touch_campaign", touch.utm_campaign || "");

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href*='buy.polar.sh']") as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href);
      for (const k of UTM) if (touch[k] && !url.searchParams.has(k)) url.searchParams.set(k, touch[k]!);
      const cta = a.dataset.cta || (a.textContent || "").trim().toLowerCase().replace(/\s+/g, "-").slice(0, 40);
      url.searchParams.set("utm_content", location.pathname);
      url.searchParams.set("utm_term", cta);
      a.href = url.toString();
      window.clarity?.("event", "checkout_click");
      window.gtag?.("event", "checkout_click", {
        cta,
        page: location.pathname,
        source: touch.utm_source,
        campaign: touch.utm_campaign,
        link_url: url.origin + url.pathname,
      });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
