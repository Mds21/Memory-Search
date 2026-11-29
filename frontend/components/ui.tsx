"use client";
import { Loader2, X } from "lucide-react";
import { useEffect } from "react";
import { useI18n } from "@/lib/i18n";

export function Spinner({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  return <Loader2 className={`h-4 w-4 animate-spin ${className}`} aria-label={t("common.loading")} />;
}

export function Empty({ icon, title, body, action }: { icon?: React.ReactNode; title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center rounded border border-dashed border-paper-line px-6 py-16 text-center">
      {icon && <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-paper-line bg-paper-card text-ink-mute">{icon}</div>}
      <h3 className="text-[13px] font-medium uppercase tracking-label">{title}</h3>
      {body && <p className="mt-2 text-[13px] text-ink-mute">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function GridSkeleton({ n = 12 }: { n?: number }) {
  const hs = [160, 220, 190, 250, 170, 210];
  return <div className="masonry" aria-hidden>{Array.from({ length: n }, (_, i) => <div key={i} className="skeleton rounded-sm" style={{ height: hs[i % hs.length] }} />)}</div>;
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  const { t } = useI18n();
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-night/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()} role="dialog" aria-modal aria-label={title}>
      <div className={`max-h-[85vh] w-full overflow-auto animate-rise rounded-t border border-paper-line bg-paper-card p-7 shadow-lift sm:rounded ${wide ? "sm:max-w-2xl" : "sm:max-w-md"}`}>
        <div className="mb-3 flex items-center justify-between"><h2 className="text-[13px] font-medium uppercase tracking-label">{title}</h2>
          <button className="btn-ghost !p-1.5" onClick={onClose} aria-label={t("common.close")}><X className="h-4 w-4" /></button></div>
        {children}
      </div>
    </div>
  );
}

export function fmtDate(iso?: string | null, lang = "en") {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString(lang, { year: "numeric", month: "short", day: "numeric" });
}
export function fmtDuration(ms?: number | null) {
  if (!ms && ms !== 0) return "";
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
export function fmtBytes(n: number) {
  if (n < 1024) return `${n} B`;
  const u = ["KB", "MB", "GB", "TB"]; let i = -1;
  do { n /= 1024; i++; } while (n >= 1024 && i < 3);
  return `${n.toFixed(n < 10 ? 1 : 0)} ${u[i]}`;
}
