"use client";
import { useCallback, useEffect, useState } from "react";

/** Two themes, dark by default. Anything else saved earlier (an old "system" choice) counts as dark. */
export type ThemePref = "light" | "dark";
// Stored under the app's earlier name so existing sign-ins and preferences carry over.
const KEY = "smriti.theme";
const read = (v: string | null): ThemePref => (v === "light" ? "light" : "dark");

/** Runs before first paint (inlined in <head>) so the page never flashes the wrong theme. */
export const themeScript = `(function(){try{var p=localStorage.getItem("${KEY}");document.documentElement.dataset.theme=p==="light"?"light":"dark";}catch(e){document.documentElement.dataset.theme="dark";}})();`;

function apply(pref: ThemePref) { document.documentElement.dataset.theme = pref; }

export function useTheme() {
  const [pref, setPref] = useState<ThemePref>("dark");
  useEffect(() => {
    let p: ThemePref = "dark";
    try { p = read(localStorage.getItem(KEY)); localStorage.setItem(KEY, p); } catch { /* storage unavailable */ }
    setPref(p);
    apply(p);
  }, []);
  const set = useCallback((p: ThemePref) => { setPref(p); try { localStorage.setItem(KEY, p); } catch { /* ignore */ } apply(p); }, []);
  const cycle = useCallback(() => set(pref === "dark" ? "light" : "dark"), [pref, set]);
  return { pref, set, cycle };
}
