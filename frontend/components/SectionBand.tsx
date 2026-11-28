import { ArrowRight } from "lucide-react";
import Link from "next/link";

/** Section title on a band between hairlines: display face, a small count, an optional link, a square marker. */
export default function SectionBand({ title, count, href, link }: { title: string; count?: number | string; href?: string; link?: string }) {
  return (
    <div className="mb-7 flex items-center gap-4 border-y border-ink/80 py-3">
      <h2 className="min-w-0 truncate font-display text-[22px] font-bold leading-none tracking-display sm:text-[28px]">{title}</h2>
      {count != null && <span className="index -mt-3 self-start">{count}</span>}
      <span className="flex-1" />
      {href && link && (
        <Link href={href} aria-label={link} className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-semibold uppercase tracking-label text-ink-mute transition-colors hover:text-ink">
          <span className="hidden sm:inline">{link}</span><ArrowRight className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={1.75} /></Link>)}
      <span className="h-2.5 w-2.5 shrink-0 bg-ink" aria-hidden />
    </div>
  );
}
