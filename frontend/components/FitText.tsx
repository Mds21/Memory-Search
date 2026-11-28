"use client";
import { useLayoutEffect, useRef, useState } from "react";

/** One line of text sized to fill its container's width exactly, on any screen: measured at a reference size, then
 *  scaled. Re-measures when the container resizes and once the web font has loaded (its width differs from the
 *  fallback's). `max` caps the size in px on very wide screens; `fill` is the share of the width to use. */
export default function FitText({ children, className = "", max = 420, fill = 0.995 }: { children: string; className?: string; max?: number; fill?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<number | null>(null);

  useLayoutEffect(() => {
    const fit = () => {
      const w = box.current?.clientWidth || 0, natural = probe.current?.getBoundingClientRect().width || 0;
      if (w && natural) setSize(Math.min(max, (w / natural) * 100 * fill)); // fill < 1 leaves room, e.g. for script swashes
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (box.current) ro.observe(box.current);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => ro.disconnect();
  }, [children, max, fill]);

  return (
    <div ref={box} className="relative w-full overflow-hidden" aria-hidden>
      {/* measured at 100px, invisible */}
      <span ref={probe} className={`pointer-events-none invisible absolute left-0 top-0 whitespace-nowrap ${className}`} style={{ fontSize: 100 }}>{children}</span>
      <span className={`block whitespace-nowrap ${className}`} style={{ fontSize: size ?? 0, visibility: size ? "visible" : "hidden" }}>{children}</span>
    </div>
  );
}
