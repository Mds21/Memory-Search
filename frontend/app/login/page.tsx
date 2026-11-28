"use client";
import { Eye, EyeOff, FileText, Image as ImageIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import FitText from "@/components/FitText";
import GoogleButton from "@/components/GoogleButton";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { Wordmark } from "@/components/Logo";
import PhotoWall from "@/components/PhotoWall";
import ThemeButton from "@/components/ThemeButton";
import { Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

const SAMPLES = [
  { q: "goa trip photos with dad last december", icon: ImageIcon, found: "38 photos", where: "Goa · Dec 2025" },
  { q: "what did the rental agreement say about the deposit?", icon: FileText, found: "Rental agreement", where: "page 3" },
  { q: "पिछले साल की बीच तस्वीरें", icon: ImageIcon, found: "112 photos", where: "2024", lang: "hi" },
];

/** Sample memories and a document as prints piled on a table (stock photos; the document is drawn and fictional). */
const COLLAGE = [
  { src: "/stock/hero-01.jpg", box: "left-[2%] top-[2%] w-[46%] aspect-[4/5] -rotate-[5deg] z-10", pos: "object-[30%_50%]" },
  { src: "/stock/doc-01.jpg", box: "right-[4%] top-0 w-[40%] aspect-[3/4] rotate-[4deg] z-20", pos: "object-[40%_42%]" },
  { src: "/stock/memory-12.jpg", box: "bottom-[2%] left-[28%] w-[44%] aspect-[4/3] rotate-[2deg] z-30", pos: "object-center" },
];

export default function LoginPage() {
  const { t, lang } = useI18n();
  const { user, loading, login, register, google } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [name, setName] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  useEffect(() => { if (!loading && user) router.replace("/"); }, [loading, user, router]);

  async function attempt(fn: () => Promise<void>) {
    setErr(""); setBusy(true);
    try { await fn(); router.replace("/"); } catch (x: any) { setErr(x.message); } finally { setBusy(false); }
  }
  const submit = (e: React.FormEvent) => { e.preventDefault(); attempt(() => (mode === "in" ? login(email, password) : register(email, password, name, lang))); };

  return (
    <main className="grid min-h-screen bg-paper lg:grid-cols-[1.15fr_1fr]">
      <section className="relative hidden overflow-hidden bg-black px-10 pb-10 pt-8 text-[#fafafa] lg:flex lg:flex-col">
        {/* The name, set huge and faded, like a title card behind the memories */}
        <FitText max={150} fill={0.9} className="select-none px-[0.06em] font-script font-normal leading-[1.2] text-white">Smriti</FitText>
        <div className="relative mx-auto mt-8 min-h-[300px] w-full max-w-[560px] flex-1" aria-hidden>
          {COLLAGE.map((c) => (
            <figure key={c.src} className={`absolute bg-[#f7f5f0] p-[3.5%] pb-[10%] shadow-[0_22px_45px_-14px_rgba(0,0,0,0.75)] ${c.box}`}>
              <img src={c.src} alt="" className={`h-full w-full object-cover ${c.pos}`} />
            </figure>))}
        </div>
        <div className="mt-10 max-w-xl">
          <p className="font-display text-[30px] font-bold leading-[1.08] tracking-[-0.025em]">{t("auth.tagline")}</p>
          <ul className="mt-7 border-t border-white/25">
            {SAMPLES.map((s) => (
              <li key={s.q} className="flex items-center gap-3 border-b border-white/15 py-3">
                <s.icon className="h-4 w-4 shrink-0 text-white/40" strokeWidth={1.75} />
                <span className="min-w-0 flex-1 truncate text-[15px] text-white/85" lang={s.lang}>{s.q}</span>
                <span className="shrink-0 text-right text-[11px] font-semibold uppercase tracking-label text-white/50">{s.found} · {s.where}</span>
              </li>))}
          </ul>
          <p className="mt-6 text-[11px] font-semibold uppercase tracking-label text-white/40">© Smriti <span className="px-1.5 text-white/20">/</span> your files stay on your own server</p>
        </div>
      </section>

      <section className="flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between lg:justify-end">
          <Wordmark size={26} className="lg:invisible" />
          <div className="flex items-center gap-2"><LanguageSwitcher /><ThemeButton /></div>
        </div>
        <div className="m-auto w-full max-w-sm py-12">
          <h1 className="h-page">{mode === "in" ? t("auth.signIn") : t("auth.create")}</h1>
          <div className="mt-8 animate-rise"><GoogleButton onCredential={(c) => attempt(() => google(c, lang))} /></div>
          <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-label text-ink-faint" aria-hidden><span className="h-px flex-1 bg-paper-line" />{t("auth.or")}<span className="h-px flex-1 bg-paper-line" /></div>
          <form onSubmit={submit} className="space-y-4">
            {mode === "up" && (<div><label className="label mb-2 block" htmlFor="name">{t("auth.name")}</label><input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></div>)}
            <div><label className="label mb-2 block" htmlFor="email">{t("auth.email")}</label><input id="email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></div>
            <div><label className="label mb-2 block" htmlFor="pw">{t("auth.password")}</label>
              <div className="relative"><input id="pw" type={show ? "text" : "password"} required minLength={mode === "up" ? 8 : 1} className="input pr-10" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "in" ? "current-password" : "new-password"} />
                <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-ink-faint transition-colors hover:text-ink">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
              {mode === "up" && <p className="mt-1.5 pl-4 text-xs text-ink-mute">{t("auth.passwordHint")}</p>}</div>
            {err && <p role="alert" className="rounded border border-danger/25 bg-danger-soft px-4 py-2.5 text-[13px] text-danger">{err}</p>}
            <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner />}{mode === "in" ? t("auth.signIn") : t("auth.create")}</button>
          </form>
          <p className="mt-6 text-[13px] text-ink-mute">{mode === "in" ? t("auth.noAccount") : t("auth.haveAccount")}{" "}
            <button className="font-semibold text-ink underline underline-offset-4 hover:no-underline" onClick={() => { setMode(mode === "in" ? "up" : "in"); setErr(""); }}>{mode === "in" ? t("auth.create") : t("auth.signIn")}</button></p>
        </div>
      </section>
    </main>
  );
}
