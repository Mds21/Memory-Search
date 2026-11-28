"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { Moment } from "@/lib/types";
import { useUploads } from "@/lib/uploads";
import MomentCard from "./MomentCard";
import SectionBand from "./SectionBand";

/** "Moments for you" on Home: a swipeable row of story cards, best first. Hidden until there is at least one. */
export default function MomentsRow() {
  const { t } = useI18n();
  const { tick } = useUploads();
  const [items, setItems] = useState<Moment[] | null>(null);
  useEffect(() => { api.get<{ items: Moment[] }>("/moments").then((r) => setItems(r.items)).catch(() => setItems([])); }, [tick]);
  if (!items?.length) return null;

  return (
    <section className="mt-16">
      <SectionBand title={t("mo.for")} count={items.length} href="/moments" link={t("mo.all")} />
      <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 sm:-mx-8 sm:px-8">
        {items.slice(0, 10).map((m) => <MomentCard key={m.id} m={m} />)}
      </div>
    </section>
  );
}
