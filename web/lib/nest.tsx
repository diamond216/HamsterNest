"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Session, Me, ME, type MeData, type User } from "./session";
import { NestHistory } from "./history";
import { theme, motion, lang as langPref, type ThemePick } from "./prefs";
import { translate, type Lang } from "./i18n";
import { wrap } from "./i18n-dict";
import { Store } from "./store";
import { initNav } from "./back";

export type NestState = {
  ready: boolean;
  dark: boolean;
  pick: ThemePick;
  device: "dark" | "light";
  lang: Lang;
  motionOn: boolean;
  reduced: boolean;
  signedIn: boolean;
  user: User;
  me: MeData;
  history: string[];
};

const initial: NestState = {
  ready: false, dark: false, pick: "device", device: "light", lang: "en", motionOn: true, reduced: false,
  signedIn: false, user: ME, me: {}, history: [],
};

type Ctx = NestState & { t: (s: string) => string };
const NestCtx = createContext<Ctx>({ ...initial, t: (s) => s });

const read = (): NestState => ({
  ready: true,
  dark: theme.dark,
  pick: theme.pick,
  device: theme.device,
  lang: langPref.cur,
  motionOn: motion.on,
  reduced: motion.reduced,
  signedIn: Session.signedIn,
  user: Session.user,
  me: Me.get(),
  history: NestHistory.list(),
});

let docTitle: { en: string; th: string } | null = null;
function paintTitle() {
  const v = document.title;
  const en = docTitle && (v === docTitle.th || v === docTitle.en) ? docTitle.en : v;
  const out = langPref.cur === "th" ? wrap(en) ?? en : en;
  docTitle = { en, th: out };
  if (v !== out) document.title = out;
}

export function NestProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<NestState>(initial);

  useEffect(() => {
    initNav();
    ["nest-follows", "nest-follow-people"].forEach((k) => Store.drop(k));
    try { if (localStorage.getItem("nest-lang") === "th") document.documentElement.lang = "th"; } catch {}
    motion.apply();
    const sync = () => setS(read());
    sync();
    const evs = ["nest:session", "nest:me", "nest:history", "nest:theme", "nest:lang", "nest:motion"];
    evs.forEach((e) => addEventListener(e, sync));
    const darkMQ = matchMedia("(prefers-color-scheme: dark)");
    const onDark = () => { if (theme.pick === "device") theme.paint(darkMQ.matches); else sync(); };
    darkMQ.addEventListener("change", onDark);
    const calmMQ = matchMedia("(prefers-reduced-motion: reduce)");
    const onCalm = () => { if (Store.get("nest-motion") === null) motion.apply(); else sync(); };
    calmMQ.addEventListener("change", onCalm);
    const onStorage = (e: StorageEvent) => {
      if (e.key === "nest-theme" || e.key === null) theme.paint(e.newValue === "dark" || (e.newValue !== "light" && darkMQ.matches));
      if (e.key === "nest-motion") motion.apply();
      if (e.key === "nest-lang" && e.newValue && e.newValue !== langPref.cur) langPref.set(e.newValue === "th" ? "th" : "en");
      if (e.key === Session.KEY || e.key === Me.KEY || e.key === NestHistory.KEY) sync();
    };
    addEventListener("storage", onStorage);
    const mo = new MutationObserver(paintTitle);
    mo.observe(document.head, { childList: true, subtree: true, characterData: true });
    paintTitle();
    return () => {
      evs.forEach((e) => removeEventListener(e, sync));
      darkMQ.removeEventListener("change", onDark);
      calmMQ.removeEventListener("change", onCalm);
      removeEventListener("storage", onStorage);
      mo.disconnect();
    };
  }, []);

  useEffect(() => { if (s.ready) paintTitle(); }, [s.lang, s.ready]);

  const t = useCallback((x: string) => translate(x, s.lang), [s.lang]);
  const value = useMemo(() => ({ ...s, t }), [s, t]);
  return <NestCtx.Provider value={value}>{children}</NestCtx.Provider>;
}

export const useNest = () => useContext(NestCtx);
