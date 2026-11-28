import { wrap } from "./i18n-dict";

export type Lang = "en" | "th";

export const translate = (s: string, lang: Lang) => (lang === "th" ? wrap(s) ?? s : s);

export const hasThai = (s: string) => /[฀-๿]/.test(s);

export const thaiLang = (s: string) => (hasThai(s) ? "th" : undefined);

export const currentLang = (): Lang =>
  typeof document !== "undefined" && document.documentElement.lang === "th" ? "th" : "en";
