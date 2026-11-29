"use client";
import { Moon, Sun } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

/** Switches between dark (the default) and light. Works signed in or out, since the choice lives in this browser.
 *  The icon shows the theme you would switch to. */
export default function ThemeButton() {
  const { pref, cycle } = useTheme();
  const { t } = useI18n();
  const toLight = pref === "dark";
  const label = t(toLight ? "theme.light" : "theme.dark");
  const Icon = toLight ? Sun : Moon;
  return <button type="button" onClick={cycle} className="btn-ghost !h-9 !w-9 !p-0" aria-label={label} title={label}><Icon className="h-4 w-4" strokeWidth={1.5} /></button>;
}
