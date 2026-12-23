import { Store, emit } from "./store";
import type { Lang } from "./i18n";
import { viewTransition } from "./motion";

const root = () => document.documentElement;
const darkMQ = () => matchMedia("(prefers-color-scheme: dark)");
let themeMem: "dark" | "light" | null = null;

export type ThemePick = "device" | "light" | "dark";

export const theme = {
  get dark() { return root().dataset.theme === "dark"; },
  get pick(): ThemePick {
    try { const v = localStorage.getItem("nest-theme"); return v === "dark" || v === "light" ? v : "device"; } catch { return themeMem || "device"; }
  },
  get device(): "dark" | "light" { return darkMQ().matches ? "dark" : "light"; },
  paint(dark: boolean) {
    const pick = this.pick;
    if ((root().dataset.theme === "dark") === dark) return emit("nest:theme", { pick, dark });
    viewTransition(() => {
      root().classList.add("theme-swap");
      root().dataset.theme = dark ? "dark" : "light";
      emit("nest:theme", { pick, dark });
      requestAnimationFrame(() => requestAnimationFrame(() => root().classList.remove("theme-swap")));
    }, "theme");
  },
  set(dark: boolean) {
    themeMem = dark ? "dark" : "light";
    try { localStorage.setItem("nest-theme", themeMem); } catch {}
    this.paint(dark);
  },
  choose(v: ThemePick) {
    if (v !== "device") return this.set(v === "dark");
    themeMem = null;
    try { localStorage.removeItem("nest-theme"); } catch {}
    this.paint(darkMQ().matches);
  },
};

export const motion = {
  get reduced() { return matchMedia("(prefers-reduced-motion: reduce)").matches; },
  get on() { const v = Store.get("nest-motion"); return v === null ? !this.reduced : v === "on"; },
  apply() {
    const on = this.on;
    root().classList.toggle("calm", !on);
    emit("nest:motion", { on });
  },
  toggle() { Store.set("nest-motion", this.on ? "off" : "on"); this.apply(); },
};

export const lang = {
  get cur(): Lang { return root().lang === "th" ? "th" : "en"; },
  set(l: Lang) {
    try { localStorage.setItem("nest-lang", l); } catch {}
    root().lang = l;
    emit("nest:lang", { lang: l });
  },
};
