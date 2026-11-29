/** The Enqora mark: a solid square with a smaller square set into its corner, like an index card in a drawer.
 *  Monochrome; `inverse` for placement on an always-dark panel. */
export default function Logo({ size = 28, inverse }: { size?: number; inverse?: boolean }) {
  const tile = inverse ? "#fafafa" : "rgb(var(--ink))";
  const cut = inverse ? "#000000" : "rgb(var(--paper))";
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" fill={tile} />
      <rect x="17" y="17" width="9" height="9" fill={cut} />
    </svg>
  );
}

/** The header wordmark: "Enqora" and its caption on one line, optically centred on each other, split by a thin rule.
 *  Nothing sits underneath, so the logo is exactly one line tall. */
export function Wordmark({ size = 28, caption = "Memory search", className = "" }: { size?: number; caption?: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 whitespace-nowrap ${className}`}>
      {/* line box trimmed to the letters (no ascender/descender padding) so its centre is the word's visual centre */}
      <span className="font-display font-bold tracking-[-0.03em]" style={{ fontSize: size * 0.95, lineHeight: 0.78, paddingTop: size * 0.06 }}>Enqora</span>
      {caption && (<>
        <span className="h-4 w-px shrink-0 bg-current opacity-35" aria-hidden />
        {/* capitals have no descenders, so their box centre sits low: lift them onto the word's visual centre */}
        <span className="-translate-y-[0.15em] text-[10px] font-semibold uppercase leading-none tracking-[0.22em] opacity-60">{caption}</span>
      </>)}
    </span>
  );
}
