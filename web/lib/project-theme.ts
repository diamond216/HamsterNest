export type ProjectPattern = "none" | "dots" | "grid" | "diag" | "rings" | "horizon";
export type ProjectBgFit = "cover" | "tile";
export type ProjectBgScroll = "fixed" | "scroll";

export type ProjectTheme = {
  page: string;
  card: string;
  cardAlpha: number;
  t1: string;
  t2: string;
  acc: string;
  pattern: ProjectPattern;
  patOp: number;
  gradOp: number;
  bgImg: string;
  bgFit: ProjectBgFit;
  bgScroll: ProjectBgScroll;
  wideBanner: boolean;
  bannerImg: string;
  fontBody: string;
  fontDisp: string;
  scale: number;
  hscale: number;
  maxw: number;
};

export type FontOption = {
  id: string;
  label: string;
  stack: string;
  googleQuery?: string;
};

export const FONT_OPTIONS: readonly FontOption[] = [
  // Default & Thai-safe fonts
  { id: "ibm", label: "IBM Plex Sans Thai Looped", stack: '"IBM Plex Sans Thai Looped","Noto Sans Thai",system-ui,-apple-system,"Segoe UI",sans-serif' },
  { id: "bai", label: "Bai Jamjuree", stack: '"Bai Jamjuree","IBM Plex Sans Thai Looped","Noto Sans Thai",system-ui,sans-serif' },
  { id: "noto", label: "Noto Sans Thai", stack: '"Noto Sans Thai","IBM Plex Sans Thai Looped",system-ui,-apple-system,sans-serif', googleQuery: "Noto+Sans+Thai:wght@400;500;600;700" },
  { id: "kanit", label: "Kanit", stack: '"Kanit","IBM Plex Sans Thai Looped",system-ui,sans-serif', googleQuery: "Kanit:wght@400;500;600;700" },
  { id: "sarabun", label: "Sarabun", stack: '"Sarabun","IBM Plex Sans Thai Looped",system-ui,sans-serif', googleQuery: "Sarabun:wght@400;500;600;700" },
  // itch.io creator & game fonts
  { id: "lato", label: "Lato (itch.io default)", stack: '"Lato","IBM Plex Sans Thai Looped",system-ui,sans-serif', googleQuery: "Lato:wght@400;700" },
  { id: "roboto", label: "Roboto", stack: '"Roboto","IBM Plex Sans Thai Looped",system-ui,sans-serif', googleQuery: "Roboto:wght@400;500;700" },
  { id: "open-sans", label: "Open Sans", stack: '"Open Sans","IBM Plex Sans Thai Looped",system-ui,sans-serif', googleQuery: "Open+Sans:wght@400;600;700" },
  { id: "source-sans", label: "Source Sans 3", stack: '"Source Sans 3","IBM Plex Sans Thai Looped",system-ui,sans-serif', googleQuery: "Source+Sans+3:wght@400;600;700" },
  { id: "raleway", label: "Raleway", stack: '"Raleway","IBM Plex Sans Thai Looped",system-ui,sans-serif', googleQuery: "Raleway:wght@400;600;700" },
  { id: "montserrat", label: "Montserrat", stack: '"Montserrat","IBM Plex Sans Thai Looped",system-ui,sans-serif', googleQuery: "Montserrat:wght@400;600;700" },
  { id: "ubuntu", label: "Ubuntu", stack: '"Ubuntu","IBM Plex Sans Thai Looped",system-ui,sans-serif', googleQuery: "Ubuntu:wght@400;500;700" },
  { id: "space-grotesk", label: "Space Grotesk", stack: '"Space Grotesk","IBM Plex Sans Thai Looped",system-ui,sans-serif', googleQuery: "Space+Grotesk:wght@400;500;700" },
  { id: "fredoka", label: "Fredoka", stack: '"Fredoka","IBM Plex Sans Thai Looped",system-ui,sans-serif', googleQuery: "Fredoka:wght@400;500;600;700" },
  { id: "chakra-petch", label: "Chakra Petch", stack: '"Chakra Petch","IBM Plex Sans Thai Looped",system-ui,sans-serif', googleQuery: "Chakra+Petch:wght@400;600;700" },
  { id: "orbitron", label: "Orbitron", stack: '"Orbitron","IBM Plex Sans Thai Looped",system-ui,sans-serif', googleQuery: "Orbitron:wght@500;700" },
  { id: "bangers", label: "Bangers", stack: '"Bangers","IBM Plex Sans Thai Looped",system-ui,sans-serif', googleQuery: "Bangers" },
  { id: "merriweather", label: "Merriweather", stack: '"Merriweather","IBM Plex Sans Thai Looped",Georgia,serif', googleQuery: "Merriweather:wght@400;700" },
  { id: "lora", label: "Lora", stack: '"Lora","IBM Plex Sans Thai Looped",Georgia,serif', googleQuery: "Lora:wght@400;600;700" },
  { id: "eb-garamond", label: "EB Garamond", stack: '"EB Garamond","IBM Plex Sans Thai Looped",Georgia,serif', googleQuery: "EB+Garamond:wght@400;600;700" },
  { id: "playfair", label: "Playfair Display", stack: '"Playfair Display","IBM Plex Sans Thai Looped",Georgia,serif', googleQuery: "Playfair+Display:wght@500;700" },
  { id: "mono", label: "IBM Plex Mono", stack: '"IBM Plex Mono","IBM Plex Sans Thai Looped",ui-monospace,SFMono-Regular,Menlo,monospace' },
  { id: "anonymous-pro", label: "Anonymous Pro", stack: '"Anonymous Pro","IBM Plex Sans Thai Looped",ui-monospace,monospace', googleQuery: "Anonymous+Pro:wght@400;700" },
  { id: "inconsolata", label: "Inconsolata", stack: '"Inconsolata","IBM Plex Sans Thai Looped",ui-monospace,monospace', googleQuery: "Inconsolata:wght@400;600;700" },
  { id: "pixelify", label: "Pixelify Sans", stack: '"Pixelify Sans","IBM Plex Sans Thai Looped",monospace', googleQuery: "Pixelify+Sans:wght@400;600;700" },
  { id: "press-start", label: "Press Start 2P", stack: '"Press Start 2P","IBM Plex Sans Thai Looped",monospace', googleQuery: "Press+Start+2P" },
  { id: "silkscreen", label: "Silkscreen", stack: '"Silkscreen","IBM Plex Sans Thai Looped",monospace', googleQuery: "Silkscreen:wght@400;700" },
  { id: "vt323", label: "VT323", stack: '"VT323","IBM Plex Sans Thai Looped",monospace', googleQuery: "VT323" },
];

export function ensureGoogleFont(id: string): void {
  if (typeof document === "undefined") return;
  const font = FONT_OPTIONS.find((f) => f.id === id);
  if (!font?.googleQuery) return;
  const linkId = `hn-gfont-${font.id}`;
  if (document.getElementById(linkId)) return;
  const link = document.createElement("link");
  link.id = linkId;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${font.googleQuery}&display=swap`;
  document.head.appendChild(link);
}

export const PATTERN_OPTIONS: { id: ProjectPattern; labelEn: string; labelTh: string; css: string; size: string; repeat: string }[] = [
  { id: "none", labelEn: "None", labelTh: "ไม่มี", css: "none", size: "auto", repeat: "no-repeat" },
  {
    id: "dots",
    labelEn: "Dots",
    labelTh: "จุด",
    css: "radial-gradient(circle, currentColor 1px, transparent 1.2px)",
    size: "24px 24px",
    repeat: "repeat",
  },
  {
    id: "grid",
    labelEn: "Grid",
    labelTh: "ตาราง",
    css: "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
    size: "36px 36px",
    repeat: "repeat",
  },
  {
    id: "diag",
    labelEn: "Diagonal",
    labelTh: "เส้นเฉียง",
    css: "repeating-linear-gradient(45deg, currentColor 0, currentColor 1px, transparent 1px, transparent 16px)",
    size: "auto",
    repeat: "repeat",
  },
  {
    id: "rings",
    labelEn: "Rings",
    labelTh: "วงกลม",
    css: "radial-gradient(circle at 50% 50%, transparent 18px, currentColor 18.5px, transparent 19.5px)",
    size: "52px 52px",
    repeat: "repeat",
  },
  {
    id: "horizon",
    labelEn: "Lines",
    labelTh: "เส้นนอน",
    css: "linear-gradient(to bottom, currentColor 1px, transparent 1px)",
    size: "100% 22px",
    repeat: "repeat",
  },
];

export function defaultProjectTheme(mode: "dark" | "light"): ProjectTheme {
  if (mode === "light") {
    return {
      page: "#F7F4EE",
      card: "#FFFFFF",
      cardAlpha: 1,
      t1: "#1F1B16",
      t2: "#5C544B",
      acc: "#1F1B16",
      pattern: "none",
      patOp: 0,
      gradOp: 0,
      bgImg: "",
      bgFit: "cover",
      bgScroll: "fixed",
      wideBanner: false,
      bannerImg: "",
      fontBody: "ibm",
      fontDisp: "bai",
      scale: 1,
      hscale: 1,
      maxw: 1240,
    };
  }
  return {
    page: "#0F0F0F",
    card: "#181818",
    cardAlpha: 1,
    t1: "#ECE7DF",
    t2: "#A8A095",
    acc: "#ECE7DF",
    pattern: "none",
    patOp: 0,
    gradOp: 0,
    bgImg: "",
    bgFit: "cover",
    bgScroll: "fixed",
    wideBanner: false,
    bannerImg: "",
    fontBody: "ibm",
    fontDisp: "bai",
    scale: 1,
    hscale: 1,
    maxw: 1240,
  };
}

export function themeStorageKey(slug: string): string {
  return `hamsterNest.projectTheme.${slug}`;
}

export function loadSavedProjectTheme(slug: string): Partial<ProjectTheme> | null {
  try {
    const raw = localStorage.getItem(themeStorageKey(slug));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function saveProjectTheme(slug: string, theme: ProjectTheme): void {
  try {
    localStorage.setItem(themeStorageKey(slug), JSON.stringify(theme));
  } catch {
    // ignore storage quota errors
  }
}

export function clearProjectTheme(slug: string): void {
  try {
    localStorage.removeItem(themeStorageKey(slug));
  } catch {
    // ignore
  }
}

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if ([r, g, b].some(Number.isNaN)) return null;
    return [r, g, b];
  }
  return null;
}

function luminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (!a || !b) return 21;
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function bestOnColor(bgHex: string): string {
  return contrastRatio(bgHex, "#0F0F0F") >= contrastRatio(bgHex, "#FFFFFF") ? "#0F0F0F" : "#FFFFFF";
}

export function fontStackById(id: string): string {
  return FONT_OPTIONS.find((f) => f.id === id)?.stack ?? FONT_OPTIONS[0].stack;
}

export function themeToCssVars(t: ProjectTheme): React.CSSProperties {
  const pat = PATTERN_OPTIONS.find((p) => p.id === t.pattern) ?? PATTERN_OPTIONS[0];
  const onAcc = bestOnColor(t.acc);
  return {
    "--pj-page": t.page,
    "--pj-card": t.card,
    "--pj-card-alpha": String(t.cardAlpha),
    "--pj-t1": t.t1,
    "--pj-t2": t.t2,
    "--pj-acc": t.acc,
    "--pj-on-acc": onAcc,
    "--pj-pat-img": pat.css,
    "--pj-pat-size": pat.size,
    "--pj-pat-repeat": pat.repeat,
    "--pj-pat-op": t.pattern === "none" ? "0" : String(t.patOp || 0.08),
    "--pj-grad-op": String(t.gradOp),
    "--pj-f": fontStackById(t.fontBody),
    "--pj-disp": fontStackById(t.fontDisp),
    "--pj-scale": String(t.scale),
    "--pj-hscale": String(t.hscale),
    "--pj-maxw": `${t.maxw}px`,
  } as React.CSSProperties;
}
