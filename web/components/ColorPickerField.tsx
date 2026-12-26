"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { contrastRatio } from "@/lib/project-theme";

type Format = "hex" | "rgb" | "hsl";
type RGB = [number, number, number];
type HSV = [number, number, number];
type HSL = [number, number, number];

type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> };

const RECENT_KEY = "hamsterNest.recentColors";
const PRESETS = [
  "#0F0F0F", "#1F1B16", "#57504A", "#F7F4EE", "#FFFFFF", "#ECE7DF",
  "#A63B00", "#FF9248", "#D13447", "#1F5B8F", "#3E6614", "#7A0BB5",
];

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function normHex(raw: string): string | null {
  const s = raw.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(s)) {
    return `#${s[0]}${s[0]}${s[1]}${s[1]}${s[2]}${s[2]}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(s)) return `#${s}`.toUpperCase();
  return null;
}

function hexToRgb(hex: string): RGB {
  const h = normHex(hex) || "#000000";
  return [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ];
}

function rgbToHex([r, g, b]: RGB): string {
  const p = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return `#${p(r)}${p(g)}${p(b)}`.toUpperCase();
}

function rgbToHsv([r, g, b]: RGB): HSV {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return [h, s, max];
}

function hsvToRgb([h, s, v]: HSV): RGB {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let rp = 0, gp = 0, bp = 0;
  if (h < 60) [rp, gp, bp] = [c, x, 0];
  else if (h < 120) [rp, gp, bp] = [x, c, 0];
  else if (h < 180) [rp, gp, bp] = [0, c, x];
  else if (h < 240) [rp, gp, bp] = [0, x, c];
  else if (h < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];
  return [Math.round((rp + m) * 255), Math.round((gp + m) * 255), Math.round((bp + m) * 255)];
}

function rgbToHsl([r, g, b]: RGB): HSL {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, Math.round(l * 100)];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (max === rn) h = ((gn - bn) / d) % 6;
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  h = Math.round(h * 60);
  if (h < 0) h += 360;
  return [h, Math.round(s * 100), Math.round(l * 100)];
}

function hslToRgb([h, s, l]: HSL): RGB {
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;
  let rp = 0, gp = 0, bp = 0;
  if (h < 60) [rp, gp, bp] = [c, x, 0];
  else if (h < 120) [rp, gp, bp] = [x, c, 0];
  else if (h < 180) [rp, gp, bp] = [0, c, x];
  else if (h < 240) [rp, gp, bp] = [0, x, c];
  else if (h < 300) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];
  return [Math.round((rp + m) * 255), Math.round((gp + m) * 255), Math.round((bp + m) * 255)];
}

function loadRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string" && normHex(x)).slice(0, 6) : [];
  } catch {
    return [];
  }
}

function pushRecent(hex: string) {
  const clean = normHex(hex);
  if (!clean) return;
  const next = [clean, ...loadRecent().filter((c) => c !== clean)].slice(0, 6);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

function autoFixHex(color: string, compareHex: string): string {
  const ratio = contrastRatio(color, compareHex);
  if (ratio >= 4.5) return color;
  const [h, s, v] = rgbToHsv(hexToRgb(color));
  const targetDark = contrastRatio("#0F0F0F", compareHex) >= contrastRatio("#FFFFFF", compareHex);
  // Step value toward dark or light preserving hue/saturation
  for (let i = 1; i <= 20; i++) {
    const nextV = targetDark ? clamp(v - i * 0.05, 0, 1) : clamp(v + i * 0.05, 0, 1);
    const nextS = targetDark ? s : clamp(s - i * 0.04, 0, 1);
    const cand = rgbToHex(hsvToRgb([h, nextS, nextV]));
    if (contrastRatio(cand, compareHex) >= 4.6) return cand;
  }
  return targetDark ? "#141414" : "#FFFFFF";
}

type Props = {
  label: string;
  value: string;
  compareWith?: string;
  lang: "en" | "th";
  onChange: (hex: string) => void;
};

export default function ColorPickerField({ label, value, compareWith, lang, onChange }: Props) {
  const isTh = lang === "th";
  const instanceId = useId();
  const trigRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const svRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);

  const safeValue = normHex(value) || "#000000";
  const [open, setOpen] = useState(false);
  const [beforeHex, setBeforeHex] = useState(safeValue);
  const [hsv, setHsv] = useState<HSV>(() => rgbToHsv(hexToRgb(safeValue)));
  const [format, setFormat] = useState<Format>("hex");
  const [hexInput, setHexInput] = useState(safeValue);
  const [hexErr, setHexErr] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const [hasEyeDropper, setHasEyeDropper] = useState(false);

  useEffect(() => {
    setHasEyeDropper(typeof window !== "undefined" && "EyeDropper" in window);
  }, []);

  // Coordinate single open picker
  useEffect(() => {
    const onOther = (ev: Event) => {
      if ((ev as CustomEvent<string>).detail !== instanceId) setOpen(false);
    };
    window.addEventListener("hn:cp-open", onOther);
    return () => window.removeEventListener("hn:cp-open", onOther);
  }, [instanceId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        setOpen(false);
        trigRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const placePopover = useCallback(() => {
    if (!trigRef.current || typeof window === "undefined") return;
    if (window.innerWidth <= 599) {
      setPos(null);
      return;
    }
    const rect = trigRef.current.getBoundingClientRect();
    const popW = 312;
    const popH = 470;
    const left = Math.max(12, Math.min(rect.left - popW - 18, window.innerWidth - popW - 12));
    const top = Math.max(12, Math.min(rect.top - 24, window.innerHeight - popH - 12));
    setPos({ left, top });
  }, []);

  useEffect(() => {
    if (!open) return;
    placePopover();
    window.addEventListener("resize", placePopover);
    return () => window.removeEventListener("resize", placePopover);
  }, [open, placePopover]);

  const openPicker = () => {
    const cur = normHex(value) || "#000000";
    window.dispatchEvent(new CustomEvent("hn:cp-open", { detail: instanceId }));
    setBeforeHex(cur);
    setHsv(rgbToHsv(hexToRgb(cur)));
    setHexInput(cur);
    setHexErr(false);
    setRecent(loadRecent());
    setOpen(true);
  };

  const applyHex = useCallback(
    (nextHex: string, keepHue?: number) => {
      const clean = normHex(nextHex);
      if (!clean) return;
      const nextHsv = rgbToHsv(hexToRgb(clean));
      if (typeof keepHue === "number" && nextHsv[1] === 0) nextHsv[0] = keepHue;
      setHsv(nextHsv);
      setHexInput(clean);
      setHexErr(false);
      onChange(clean);
    },
    [onChange],
  );

  const updateFromHsv = useCallback(
    (next: HSV) => {
      const clamped: HSV = [clamp(next[0], 0, 360), clamp(next[1], 0, 1), clamp(next[2], 0, 1)];
      setHsv(clamped);
      const hex = rgbToHex(hsvToRgb(clamped));
      setHexInput(hex);
      setHexErr(false);
      onChange(hex);
    },
    [onChange],
  );

  const handleSvPointer = (clientX: number, clientY: number) => {
    const el = svRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const s = clamp((clientX - rect.left) / rect.width, 0, 1);
    const v = clamp(1 - (clientY - rect.top) / rect.height, 0, 1);
    updateFromHsv([hsv[0], s, v]);
  };

  const handleHuePointer = (clientX: number) => {
    const el = hueRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const h = Math.round(clamp((clientX - rect.left) / rect.width, 0, 1) * 360);
    updateFromHsv([h, hsv[1], hsv[2]]);
  };

  const startDrag = (onMove: (x: number, y: number) => void) => (e: React.PointerEvent) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    onMove(e.clientX, e.clientY);
    const move = (ev: PointerEvent) => onMove(ev.clientX, ev.clientY);
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const handleEyeDropper = async () => {
    try {
      const Ctor = (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper;
      if (!Ctor) return;
      const res = await new Ctor().open();
      if (res?.sRGBHex) applyHex(res.sRGBHex);
    } catch {
      // cancelled
    }
  };

  const handleDone = () => {
    pushRecent(safeValue);
    setOpen(false);
    trigRef.current?.focus();
  };

  const handleReset = () => {
    applyHex(beforeHex);
  };

  const currentRgb = hsvToRgb(hsv);
  const currentHsl = rgbToHsl(currentRgb);
  const hueHex = rgbToHex(hsvToRgb([hsv[0], 1, 1]));
  const ratio = compareWith ? contrastRatio(safeValue, compareWith) : null;
  const aaPass = ratio === null ? true : ratio >= 4.5;

  return (
    <div className="cp-root">
      <button
        ref={trigRef}
        type="button"
        className="cp-trig"
        aria-label={`${label}: ${safeValue}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openPicker())}
      >
        <span className="cp-trig__chip" style={{ background: safeValue }} aria-hidden="true" />
        <span className="cp-trig__hex">{safeValue}</span>
      </button>

      {open && (
        <>
          <div className="cp-scrim is-on" onClick={() => setOpen(false)} aria-hidden="true" />
          <div
            ref={popRef}
            className="cp-pop"
            role="dialog"
            aria-label={label}
            style={pos ? { left: pos.left, top: pos.top } : undefined}
          >
            <span className="cp-grab" aria-hidden="true" />

            <div className="cp-pop__head">
              <div className="cp-pop__title">
                <b>{label}</b>
              </div>
              <div className="cp-pop__tools">
                <div className="cp-split" title={isTh ? "ก่อน / หลัง" : "Before / After"}>
                  <button
                    type="button"
                    style={{ background: beforeHex }}
                    aria-label={isTh ? `คืนค่าสีเดิม ${beforeHex}` : `Revert to ${beforeHex}`}
                    onClick={handleReset}
                  />
                  <span style={{ background: safeValue }} aria-hidden="true" />
                </div>
                {hasEyeDropper && (
                  <button
                    type="button"
                    className="cp-ico-btn"
                    aria-label={isTh ? "ดูดสีจากหน้าจอ" : "Pick color from screen"}
                    onClick={handleEyeDropper}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m2 22 1-1h3l9-9" />
                      <path d="M3 21v-3l9-9" />
                      <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            <div
              ref={svRef}
              className="cp-sv"
              role="slider"
              tabIndex={0}
              aria-label={isTh ? "ความอิ่มตัวและความสว่าง" : "Saturation and brightness"}
              aria-valuetext={`${Math.round(hsv[1] * 100)}%, ${Math.round(hsv[2] * 100)}%`}
              style={{ ["--cp-hue-color" as string]: hueHex }}
              onPointerDown={startDrag(handleSvPointer)}
              onKeyDown={(e) => {
                const step = e.shiftKey ? 0.1 : 0.03;
                if (e.key === "ArrowLeft") { e.preventDefault(); updateFromHsv([hsv[0], hsv[1] - step, hsv[2]]); }
                else if (e.key === "ArrowRight") { e.preventDefault(); updateFromHsv([hsv[0], hsv[1] + step, hsv[2]]); }
                else if (e.key === "ArrowUp") { e.preventDefault(); updateFromHsv([hsv[0], hsv[1], hsv[2] + step]); }
                else if (e.key === "ArrowDown") { e.preventDefault(); updateFromHsv([hsv[0], hsv[1], hsv[2] - step]); }
              }}
            >
              <span
                className="cp-sv__thumb"
                style={{ left: `${hsv[1] * 100}%`, top: `${(1 - hsv[2]) * 100}%`, background: safeValue }}
                aria-hidden="true"
              />
            </div>

            <div
              ref={hueRef}
              className="cp-hue"
              role="slider"
              tabIndex={0}
              aria-label={isTh ? "เฉดสี" : "Hue"}
              aria-valuemin={0}
              aria-valuemax={360}
              aria-valuenow={Math.round(hsv[0])}
              onPointerDown={startDrag((x) => handleHuePointer(x))}
              onKeyDown={(e) => {
                const step = e.shiftKey ? 15 : 3;
                if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                  e.preventDefault();
                  updateFromHsv([hsv[0] - step, hsv[1], hsv[2]]);
                } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                  e.preventDefault();
                  updateFromHsv([hsv[0] + step, hsv[1], hsv[2]]);
                }
              }}
            >
              <span
                className="cp-hue__thumb"
                style={{ left: `${(hsv[0] / 360) * 100}%`, background: hueHex }}
                aria-hidden="true"
              />
            </div>

            <div className="cp-fmt-row">
              <div className="cp-fmt-seg" role="group" aria-label={isTh ? "รูปแบบรหัสสี" : "Color format"}>
                {(["hex", "rgb", "hsl"] as Format[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={format === f}
                    onClick={() => setFormat(f)}
                  >
                    {f.toUpperCase()}
                  </button>
                ))}
              </div>

              {format === "hex" && (
                <input
                  type="text"
                  className={`cp-in-single${hexErr ? " is-err" : ""}`}
                  value={hexInput}
                  aria-label="HEX"
                  aria-invalid={hexErr}
                  onChange={(e) => {
                    const v = e.target.value;
                    setHexInput(v);
                    const valid = normHex(v);
                    if (valid) {
                      setHexErr(false);
                      applyHex(valid, hsv[0]);
                    } else {
                      setHexErr(true);
                    }
                  }}
                />
              )}

              {format === "rgb" && (
                <div className="cp-in-tri">
                  {(["R", "G", "B"] as const).map((ch, idx) => (
                    <input
                      key={ch}
                      type="number"
                      min={0}
                      max={255}
                      aria-label={ch}
                      value={currentRgb[idx]}
                      onChange={(e) => {
                        const next: RGB = [...currentRgb] as RGB;
                        next[idx] = clamp(Number(e.target.value) || 0, 0, 255);
                        applyHex(rgbToHex(next), hsv[0]);
                      }}
                    />
                  ))}
                </div>
              )}

              {format === "hsl" && (
                <div className="cp-in-tri">
                  {(["H", "S", "L"] as const).map((ch, idx) => (
                    <input
                      key={ch}
                      type="number"
                      min={0}
                      max={idx === 0 ? 360 : 100}
                      aria-label={ch}
                      value={currentHsl[idx]}
                      onChange={(e) => {
                        const next: HSL = [...currentHsl] as HSL;
                        next[idx] = clamp(Number(e.target.value) || 0, 0, idx === 0 ? 360 : 100);
                        applyHex(rgbToHex(hslToRgb(next)), next[0]);
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            {format === "hex" && hexErr && (
              <p className="cp-hex-err" role="alert">
                {isTh ? "กรอกรหัสสี 6 หลัก เช่น #FF9248" : "Enter a valid hex color like #FF9248"}
              </p>
            )}

            {ratio !== null && (
              <div className={`cp-wcag ${aaPass ? "is-ok" : "is-low"}`}>
                <span>WCAG {aaPass ? "AA" : "LOW"} ({ratio.toFixed(1)}:1)</span>
                {!aaPass && (
                  <button
                    type="button"
                    className="cp-wcag__fix"
                    onClick={() => applyHex(autoFixHex(safeValue, compareWith!), hsv[0])}
                  >
                    {isTh ? "แก้อัตโนมัติ" : "Auto-fix"}
                  </button>
                )}
              </div>
            )}

            <div className="cp-sw-sec">
              <span className="cp-sw-lbl">{isTh ? "สีแนะนำ" : "Presets"}</span>
              <div className="cp-sw-grid">
                {PRESETS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className="cp-sw"
                    style={{ background: c }}
                    aria-label={c}
                    aria-pressed={safeValue === c}
                    onClick={() => applyHex(c)}
                  />
                ))}
              </div>
            </div>

            {recent.length > 0 && (
              <div className="cp-sw-sec">
                <span className="cp-sw-lbl">{isTh ? "สีล่าสุด" : "Recent"}</span>
                <div className="cp-sw-grid">
                  {recent.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className="cp-sw"
                      style={{ background: c }}
                      aria-label={c}
                      aria-pressed={safeValue === c}
                      onClick={() => applyHex(c)}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="cp-pop__foot">
              <button type="button" className="cp-btn cp-btn--secondary" onClick={handleReset}>
                {isTh ? "คืนค่าเดิม" : "Reset"}
              </button>
              <button type="button" className="cp-btn cp-btn--primary" onClick={handleDone}>
                {isTh ? "เสร็จสิ้น" : "Done"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
