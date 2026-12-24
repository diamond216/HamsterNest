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

export const FONT_OPTIONS = [
  {
    id: "ibm",
    label: "IBM Plex Sans Thai Looped",
    stack: '"IBM Plex Sans Thai Looped","Noto Sans Thai",system-ui,-apple-system,"Segoe UI",sans-serif',
  },
  {
    id: "bai",
    label: "Bai Jamjuree",
    stack: '"Bai Jamjuree","IBM Plex Sans Thai Looped","Noto Sans Thai",system-ui,sans-serif',
  },
  {
    id: "noto",
    label: "Noto Sans Thai",
    stack: '"Noto Sans Thai","IBM Plex Sans Thai Looped",system-ui,-apple-system,sans-serif',
  },
  {
    id: "mono",
    label: "IBM Plex Mono",
    stack: '"IBM Plex Mono","IBM Plex Sans Thai Looped",ui-monospace,SFMono-Regular,Menlo,monospace',
  },
] as const;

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
