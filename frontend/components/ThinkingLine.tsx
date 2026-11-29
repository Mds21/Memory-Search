"use client";
import { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";

/** What the question is about, judged from its words (English, Hindi, Marathi, Tamil, Spanish). First match wins. */
const TOPICS: [string, RegExp][] = [
  ["chat", /^\s*(hi+|hello|hey|thanks?|thank you|ok(ay)?|good (morning|night|evening)|who are (you|u)|what('?s| is) your name|what can (you|u) do|help|how are (you|u)|नमस्ते|नमस्कार|धन्यवाद|शुक्रिया|வணக்கம்|நன்றி|hola|gracias|buenos?)\b[\s!.?]*$/i],
  ["count", /how many|count|number of|कितन|किती|எத்தனை|cu[aá]nt[oa]s/i],
  ["doc", /\b(documents?|pdfs?|agreements?|contracts?|invoices?|receipts?|bills?|pages?|certificates?|passports?|letters?|tickets?|deposit|policy|forms?|signatures?|signed)\b|दस्तावेज़|दस्तावेज|अनुबंध|बिल|रसीद|करार|दस्तऐवज|पावती|ஆவண|ஒப்பந்த|ரசீது|documento|contrato|factura|recibo|p[aá]gina/i],
  ["video", /\b(videos?|clips?|recordings?|said in)\b|वीडियो|व्हिडिओ|காணொளி|வீடியோ|v[ií]deo|grabaci/i],
  ["place", /\b(where|trips?|travel\w*|beach(es)?|mountains?|city|cities|vacation|holidays?)\b|कहाँ|कहां|यात्रा|समुद्र|कुठे|सहल|प्रवास|எங்கே|பயண|கடற்கரை|d[oó]nde|viaje|playa|vacaciones/i],
  ["time", /\b(when|last (year|month|week)|yesterday|ago|january|february|march|april|may|june|july|august|september|october|november|december|(19|20)\d\d)\b|कब|पिछले|पिछली|कधी|गेल्या|மாதம்|எப்போது|கடந்த|cu[aá]ndo|a[nñ]o pasado|ayer/i],
  ["people", /\bwith\b|\bmom\b|\bdad\b|mother|father|friend|family|wife|husband|kids?\b|baby|पापा|माँ|मम्मी|दोस्त|परिवार|आई|बाबा|मित्र|अप्पा|அப்பா|அம்மா|நண்பர்|குடும்ப|mam[aá]|pap[aá]|amig|familia/i],
  ["photo", /\b(photos?|pictures?|pics?|images?|selfies?|snaps?)\b|फ़ोटो|फोटो|तस्वीर|चित्र|புகைப்பட|படம்|foto|imagen/i],
];

function topicOf(q: string) {
  for (const [k, re] of TOPICS) if (re.test(q)) return k;
  return "any";
}

/** Shown while the answer is on its way: a few playful lines that fit the question, then general ones,
 *  each fading in, until the first words of the answer arrive. */
export default function ThinkingLine({ ask = "", compact }: { ask?: string; compact?: boolean }) {
  const { t } = useI18n();
  const lines = useMemo(() => {
    const topic = topicOf(ask);
    const own = t(`think.${topic}`).split("|");
    const general = topic === "any" || topic === "chat" ? [] : t("think.any").split("|");
    return [...own, ...general].filter(Boolean);
  }, [ask, t]);
  const [i, setI] = useState(0);
  useEffect(() => {
    setI(0);
    const id = setInterval(() => setI((n) => Math.min(n + 1, lines.length - 1)), 1900);
    return () => clearInterval(id);
  }, [lines]);
  if (compact) return <span key={i} className="inline-block animate-rise" role="status">{lines[i]}</span>;
  return (
    <span className="inline-flex items-center gap-2.5 py-1.5 text-ink-mute" role="status">
      <span className="inline-flex items-center gap-1" aria-hidden>
        {[0, 150, 300].map((d) => <span key={d} className="h-1.5 w-1.5 animate-pulse bg-tide" style={{ animationDelay: `${d}ms` }} />)}
      </span>
      <span key={i} className="animate-rise text-[14px] italic sm:text-[13px]">{lines[i]}</span>
    </span>
  );
}
