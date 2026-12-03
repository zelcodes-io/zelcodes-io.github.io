import type { ReactNode } from "react";

/** Tiny inline renderer: `code`, **bold**, [text](url). Nothing else, so guide JSON stays plain text. */
export function RichText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    if (t.startsWith("`"))
      out.push(
        <code key={i++} className="rounded bg-foreground/5 px-1.5 py-0.5 font-mono text-[0.9em]">
          {t.slice(1, -1)}
        </code>,
      );
    else if (t.startsWith("**")) out.push(<strong key={i++}>{t.slice(2, -2)}</strong>);
    else {
      const [, label, href] = t.match(/\[([^\]]+)\]\(([^)]+)\)/)!;
      const external = /^https?:/.test(href);
      out.push(
        <a key={i++} href={href} className="text-brand underline-offset-2 hover:underline" {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
          {label}
        </a>,
      );
    }
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}
