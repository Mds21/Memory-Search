"use client";
import { ArrowRight, FileText, Images, Upload } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AssetTile from "@/components/AssetTile";
import FitText from "@/components/FitText";
import SectionBand from "@/components/SectionBand";
import MomentsRow from "@/components/MomentsRow";
import RecentChats from "@/components/RecentChats";
import SearchBar from "@/components/SearchBar";
import { Empty, GridSkeleton } from "@/components/ui";
import { useViewer } from "@/components/useViewer";
import { api, emptyUnlessOffline } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { Asset, SavedSearch } from "@/lib/types";
import { useUploads } from "@/lib/uploads";

const EXAMPLES: Record<string, string[]> = {
  en: ["photos from last December", "beach videos in Goa", "what does my rental agreement say about the deposit?"],
  hi: ["पिछले दिसंबर की फ़ोटो", "गोवा के वीडियो", "मेरे किराये के अनुबंध में जमा राशि के बारे में क्या लिखा है?"],
  mr: ["गेल्या डिसेंबरचे फोटो", "गोव्यातील व्हिडिओ"],
  ta: ["கடந்த டிசம்பர் புகைப்படங்கள்", "கோவா வீடியோக்கள்"],
  es: ["fotos de diciembre pasado", "vídeos de la playa en Goa", "¿qué dice mi contrato sobre la fianza?"],
};

/** The hero shows what the app keeps, moments and documents, as prints piled on a table. All sample material: stock
 *  photos and documents drawn for the app with invented details, never a person's own uploads (those live in their
 *  library and moments). Credits: public/stock/CREDITS.md. */
const PRINTS: { src: string; kind: "moment" | "document"; label: string; box: string; pos?: string }[] = [
  { src: "/stock/hero-01.jpg", kind: "moment", label: "print.golden", box: "left-[2%] top-[3%] w-[50%] aspect-[4/5] -rotate-[5deg] z-10", pos: "object-[30%_50%]" },
  { src: "/stock/doc-01.jpg", kind: "document", label: "print.rental", box: "right-[3%] top-0 w-[44%] aspect-[3/4] rotate-[4deg] z-20", pos: "object-[40%_42%]" },
  { src: "/stock/hero-02.jpg", kind: "moment", label: "mo.onThisDay", box: "left-[24%] top-[42%] w-[46%] aspect-[4/3] rotate-[2deg] z-30" },
  { src: "/stock/doc-02.jpg", kind: "document", label: "print.boarding", box: "right-0 top-[57%] w-[42%] aspect-[4/3] -rotate-[3deg] z-40", pos: "object-[58%_44%]" },
  { src: "/stock/hero-03.jpg", kind: "moment", label: "print.nights", box: "bottom-[1%] left-0 w-[28%] aspect-[3/4] -rotate-[2deg] z-20", pos: "object-[50%_60%]" },
];

export default function Home() {
  const { t, lang } = useI18n();
  const { tick } = useUploads();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [recent, setRecent] = useState<Asset[] | null>(null);
  const [total, setTotal] = useState(0);
  const [saved, setSaved] = useState<SavedSearch[]>([]);
  const go = (v: string) => router.push(`/search?q=${encodeURIComponent(v)}`);

  useEffect(() => {
    api.get<{ items: Asset[]; total: number }>("/assets?limit=12").then((r) => { setRecent(r.items); setTotal(r.total); }).catch(emptyUnlessOffline(setRecent));
  }, [tick]);
  useEffect(() => {
    api.get<{ items: SavedSearch[] }>("/saved-searches").then((r) => setSaved(r.items)).catch(() => {});
  }, []);
  const viewer = useViewer(recent || []);  // "On this day" now lives in Moments above

  const Section = ({ title, meta, children, href }: { title: string; meta?: React.ReactNode; href?: string; children: React.ReactNode }) => (
    <section className="mt-16">
      <SectionBand title={title} count={meta as any} href={href} link={href ? t("nav.library") : undefined} />
      {children}
    </section>
  );

  return (
    <div>
      <section className="border-b border-paper-line/70">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-4 pb-14 pt-8 sm:px-8 sm:pb-20 sm:pt-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div className="min-w-0 animate-rise">
            <FitText max={128} fill={0.62} className="-ml-1 select-none px-[0.06em] font-script font-normal leading-[1.2] text-ink">Enqora</FitText>
            <h1 className="h-display mt-6 max-w-xl text-[30px] leading-[1.08] [text-wrap:balance] sm:text-[40px]">{t("home.title")}</h1>
            <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-ink-soft">{t("auth.tagline")}. {t("home.emptyBody")}</p>
            <div className="mt-8 max-w-xl"><SearchBar large value={q} onChange={setQ} onSubmit={go} placeholder={t("home.placeholder")} autoFocus /></div>
            <ul className="mt-5 max-w-xl border-t border-paper-line" aria-label={t("home.try")}>
              {(EXAMPLES[lang] || EXAMPLES.en).map((e) => (
                <li key={e} className="border-b border-paper-line">
                  <button onClick={() => go(e)} className="group flex w-full items-center gap-3 py-3 text-left text-[15px] text-ink-soft transition-colors hover:text-ink">
                    <ArrowRight className="h-4 w-4 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-ink" strokeWidth={1.75} />
                    <span className="min-w-0 flex-1">{e}</span></button>
                </li>))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/uploads" className="btn-primary">{t("home.upload")}</Link>
              <Link href="/library" className="btn-outline">{t("nav.library")}</Link>
            </div>
          </div>
          {/* Moments and documents as prints piled on a table; hovering one straightens and lifts it */}
          <div className="relative mx-auto h-[400px] w-full max-w-[640px] sm:h-[520px] lg:h-[600px]" aria-hidden>
            {PRINTS.map((x, i) => {
              const Icon = x.kind === "moment" ? Images : FileText;
              return (
                <figure key={x.src}
                  className={`absolute flex flex-col bg-[#f7f5f0] p-[3.5%] pb-0 shadow-[0_22px_45px_-14px_rgba(0,0,0,0.65)] transition-transform duration-500 hover:z-50 hover:rotate-0 hover:scale-[1.04] ${x.box}`}>
                  <img src={x.src} alt="" loading={i < 3 ? "eager" : "lazy"} className={`min-h-0 w-full flex-1 object-cover ${x.pos || "object-center"}`} />
                  <figcaption className="flex items-center gap-1.5 py-[5%] font-display text-[11px] font-semibold leading-none text-neutral-700 sm:text-[13px]">
                    <Icon className="h-3 w-3 shrink-0 text-neutral-500 sm:h-3.5 sm:w-3.5" strokeWidth={2} /><span className="truncate">{t(x.label)}</span>
                  </figcaption>
                </figure>);
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 pb-20 sm:px-8">
        <MomentsRow />
        <RecentChats />
        {recent && total === 0 ? (
          <div className="mt-16"><Empty icon={<Upload className="h-6 w-6" strokeWidth={1.25} />} title={t("home.emptyTitle")} body={t("home.emptyBody")}
            action={<Link href="/uploads" className="btn-primary">{t("home.upload")}</Link>} /></div>
        ) : (<>
          {saved.length > 0 && (
            <Section title={t("home.saved")}>
              <div className="flex flex-wrap gap-2">{saved.map((s) => <button key={s.id} className="chip hover:border-ink hover:text-ink" onClick={() => go(s.query.query || s.name || "")}>{s.name || s.query.query}</button>)}</div>
            </Section>)}
          <Section title={t("home.recent")} meta={recent ? total.toLocaleString() : undefined} href="/library">
            {!recent ? <GridSkeleton n={8} /> : <div className="masonry">{recent.map((a) => <AssetTile key={a.asset_id} asset={a} onOpen={viewer.open} />)}</div>}
          </Section>
        </>)}
      </div>
      {viewer.node}
    </div>
  );
}
