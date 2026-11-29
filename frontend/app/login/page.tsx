"use client";
import { Eye, EyeOff, FileText, Image as ImageIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import FitText from "@/components/FitText";
import GoogleButton from "@/components/GoogleButton";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { Wordmark } from "@/components/Logo";
import ThemeButton from "@/components/ThemeButton";
import { Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

/** Example questions on the sign-in page. The third is asked in another language to show that works too. */
const SAMPLES = [
  { q: "sample.q1", icon: ImageIcon, n: 38, found: "common.photos", where: (t: (k: string) => string, lang: string) => `${t("sample.goa")} · ${new Date(2025, 11, 1).toLocaleDateString(lang, { month: "short", year: "numeric" })}` },
  { q: "sample.q2", icon: FileText, found: "print.rental", where: (t: (k: string) => string) => `${t("search.page")} 3` },
  { q: "sample.q3", icon: ImageIcon, n: 112, found: "common.photos", where: () => "2024" },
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
    /* Phones: controls, story, form, then the sample questions. Laptops: story on the left, form on the right.
       minmax(0,1fr) keeps the single phone column at screen width whatever its content wants. */
    <main className="grid min-h-screen grid-cols-[minmax(0,1fr)] bg-paper lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr_auto]">
      <header className="flex items-center justify-end gap-3 px-4 py-3 sm:justify-between sm:px-8 sm:py-4 lg:col-start-2 lg:row-start-1 lg:justify-end lg:px-12 lg:pt-8">
        <Wordmark size={26} className="hidden sm:inline-flex lg:hidden" />
        <div className="flex items-center gap-2"><LanguageSwitcher /><ThemeButton /></div>
      </header>

      <section className="relative flex flex-col overflow-hidden bg-black px-5 pb-8 pt-7 text-[#fafafa] sm:px-10 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:pb-0 lg:pt-8">
        <FitText max={108} fill={0.66} className="select-none px-[0.06em] font-script font-normal leading-[1.2] text-white">Enqora</FitText>
        {/* Sample memories and a document as prints piled on a table */}
        <div className="relative mx-auto mt-5 h-[230px] w-full max-w-[400px] sm:h-[320px] sm:max-w-[480px] lg:mt-8 lg:h-auto lg:min-h-[300px] lg:max-w-[560px] lg:flex-1" aria-hidden>
          {COLLAGE.map((c) => (
            <figure key={c.src} className={`absolute bg-[#f7f5f0] p-[3.5%] pb-[10%] shadow-[0_22px_45px_-14px_rgba(0,0,0,0.75)] ${c.box}`}>
              <img src={c.src} alt="" className={`h-full w-full object-cover ${c.pos}`} />
            </figure>))}
        </div>
        <p className="mt-7 max-w-xl font-display text-[24px] font-bold leading-[1.1] tracking-[-0.025em] sm:text-[28px] lg:mt-10 lg:text-[30px]">{t("auth.tagline")}</p>
      </section>

      <section className="flex px-5 py-10 sm:px-12 lg:col-start-2 lg:row-span-2 lg:row-start-2">
        <div className="m-auto w-full max-w-sm lg:py-12">
          <h1 className="h-page">{mode === "in" ? t("auth.signIn") : t("auth.create")}</h1>
          <div className="mt-8 animate-rise"><GoogleButton onCredential={(c) => attempt(() => google(c, lang))} /></div>
          <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-label text-ink-faint" aria-hidden><span className="h-px flex-1 bg-paper-line" />{t("auth.or")}<span className="h-px flex-1 bg-paper-line" /></div>
          <form onSubmit={submit} className="space-y-4">
            {mode === "up" && (<div><label className="label mb-2 block" htmlFor="name">{t("auth.name")}</label><input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></div>)}
            <div><label className="label mb-2 block" htmlFor="email">{t("auth.email")}</label><input id="email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></div>
            <div><label className="label mb-2 block" htmlFor="pw">{t("auth.password")}</label>
              <div className="relative"><input id="pw" type={show ? "text" : "password"} required minLength={mode === "up" ? 8 : 1} className="input pr-10" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "in" ? "current-password" : "new-password"} />
                <button type="button" onClick={() => setShow((v) => !v)} aria-label={t(show ? "auth.hidePw" : "auth.showPw")} className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-ink-faint transition-colors hover:text-ink">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
              {mode === "up" && <p className="mt-1.5 pl-4 text-xs text-ink-mute">{t("auth.passwordHint")}</p>}</div>
            {err && <p role="alert" className="rounded border border-danger/25 bg-danger-soft px-4 py-2.5 text-[13px] text-danger">{t(err)}</p>}
            <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner />}{mode === "in" ? t("auth.signIn") : t("auth.create")}</button>
          </form>
          <p className="mt-6 text-[13px] text-ink-mute">{mode === "in" ? t("auth.noAccount") : t("auth.haveAccount")}{" "}
            <button className="font-semibold text-ink underline underline-offset-4 hover:no-underline" onClick={() => { setMode(mode === "in" ? "up" : "in"); setErr(""); }}>{mode === "in" ? t("auth.create") : t("auth.signIn")}</button></p>
        </div>
      </section>

      {/* What you can ask: below the form on phones, under the story on laptops */}
      <section className="bg-black px-5 pb-8 pt-2 text-[#fafafa] sm:px-10 lg:col-start-1 lg:row-start-3 lg:pb-10 lg:pt-7">
        <ul className="max-w-xl border-t border-white/25">
          {SAMPLES.map((s) => (
            <li key={s.q} className="flex items-start gap-3 border-b border-white/15 py-3 sm:items-center">
              <s.icon className="mt-1 h-4 w-4 shrink-0 text-white/40 sm:mt-0" strokeWidth={1.75} />
              <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-3">
                <p className="truncate text-[15px] text-white/85 sm:min-w-0 sm:flex-1">{t(s.q)}</p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-label text-white/50 sm:mt-0 sm:shrink-0 sm:text-right">{s.n ? `${s.n} ${t(s.found)}` : t(s.found)} · {s.where(t, lang)}</p>
              </div>
            </li>))}
        </ul>
        <p className="mt-6 text-[11px] font-semibold uppercase tracking-label text-white/40">© Enqora <span className="px-1.5 text-white/20">/</span> {t("footer.private")}</p>
      </section>
    </main>
  );
}
