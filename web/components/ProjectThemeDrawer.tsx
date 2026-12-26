"use client";

import { useEffect, useState } from "react";
import SelectDropdown from "@/components/SelectDropdown";
import ColorPickerField from "@/components/ColorPickerField";
import {
  FONT_OPTIONS,
  PATTERN_OPTIONS,
  contrastRatio,
  ensureGoogleFont,
  type ProjectBgFit,
  type ProjectBgScroll,
  type ProjectTheme,
} from "@/lib/project-theme";

type Props = {
  lang: "en" | "th";
  theme: ProjectTheme;
  onChange: (patch: Partial<ProjectTheme>) => void;
  onSave: () => void;
  onCancel: () => void;
  onReset: () => void;
  onPreviewVisitor: () => void;
  onClose: () => void;
};

type Tab = "bg" | "type" | "color";

export default function ProjectThemeDrawer({
  lang,
  theme,
  onChange,
  onSave,
  onCancel,
  onReset,
  onPreviewVisitor,
  onClose,
}: Props) {
  const [tab, setTab] = useState<Tab>("bg");
  const isTh = lang === "th";
  const ratio = contrastRatio(theme.card, theme.t1);
  const aaPass = ratio >= 4.5;

  const fontItems = FONT_OPTIONS.map((f) => ({ id: f.id, label: f.label, fontFamily: f.stack }));

  useEffect(() => {
    ensureGoogleFont(theme.fontDisp);
    ensureGoogleFont(theme.fontBody);
  }, [theme.fontDisp, theme.fontBody]);

  // Preload Google Fonts when opening the Font tab so options preview in their own typeface
  useEffect(() => {
    if (tab !== "type") return;
    FONT_OPTIONS.forEach((f) => ensureGoogleFont(f.id));
  }, [tab]);

  const handleImageFile = (file: File | undefined, key: "bgImg" | "bannerImg") => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onChange({ [key]: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const handleAutoFixInk = () => {
    const dark = contrastRatio(theme.card, "#0F0F0F");
    const light = contrastRatio(theme.card, "#FFFFFF");
    if (dark >= light) onChange({ t1: "#1F1B16", t2: "#5C544B" });
    else onChange({ t1: "#ECE7DF", t2: "#A8A095" });
  };

  return (
    <aside className="pj-drawer" role="dialog" aria-label={isTh ? "แก้ไขธีม" : "Edit theme"}>
      <div className="pj-drawer__head">
        <b>{isTh ? "แก้ไขธีม" : "Edit theme"}</b>
        <button
          type="button"
          className="pj-drawer__close"
          aria-label={isTh ? "ปิด" : "Close"}
          onClick={onClose}
        >
          ×
        </button>
      </div>

      <div className="pj-drawer__tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "bg"} onClick={() => setTab("bg")}>
          {isTh ? "พื้นหลัง" : "Background"}
        </button>
        <button type="button" role="tab" aria-selected={tab === "type"} onClick={() => setTab("type")}>
          {isTh ? "ฟอนต์" : "Font"}
        </button>
        <button type="button" role="tab" aria-selected={tab === "color"} onClick={() => setTab("color")}>
          {isTh ? "สี" : "Color"}
        </button>
      </div>

      <div className="pj-drawer__body">
        {tab === "bg" && (
          <>
            <div className="pj-d-row">
              <span className="pj-d-lbl">{isTh ? "ลวดลาย" : "Pattern"}</span>
              <div className="pj-pat-grid">
                {PATTERN_OPTIONS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="pj-pat-btn"
                    aria-pressed={theme.pattern === p.id}
                    onClick={() => onChange({ pattern: p.id, patOp: p.id === "none" ? 0 : 0.08 })}
                  >
                    {isTh ? p.labelTh : p.labelEn}
                  </button>
                ))}
              </div>
            </div>

            <div className="pj-d-row">
              <label>
                <input
                  type="checkbox"
                  checked={theme.gradOp > 0}
                  onChange={(e) => onChange({ gradOp: e.target.checked ? 1 : 0 })}
                />{" "}
                {isTh ? "แสงฟุ้งสีเน้น" : "Accent glow"}
              </label>
            </div>

            <div className="pj-d-row">
              <span className="pj-d-lbl">{isTh ? "รูปพื้นหลัง" : "Background image"}</span>
              <label className="pj-d-btn pj-d-file">
                <span>{isTh ? "เลือกรูปพื้นหลัง" : "Choose image"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    handleImageFile(e.target.files?.[0], "bgImg");
                    e.target.value = "";
                  }}
                />
              </label>
              {theme.bgImg && (
                <button type="button" className="pj-d-btn" onClick={() => onChange({ bgImg: "" })}>
                  {isTh ? "ลบรูปพื้นหลัง" : "Remove image"}
                </button>
              )}
            </div>

            <div className="pj-d-row">
              <span className="pj-d-lbl">{isTh ? "การจัดวางรูป" : "Image fit"}</span>
              <SelectDropdown
                ariaLabel={isTh ? "การจัดวางรูป" : "Image fit"}
                value={theme.bgFit}
                placeholder={isTh ? "เลือก" : "Select"}
                groups={[
                  {
                    items: [
                      { id: "cover", label: isTh ? "เต็มจอ" : "Cover" },
                      { id: "tile", label: isTh ? "ปูกระเบื้อง" : "Tile" },
                    ],
                  },
                ]}
                onChange={(v) => onChange({ bgFit: v as ProjectBgFit })}
              />
            </div>

            <div className="pj-d-row">
              <span className="pj-d-lbl">{isTh ? "การเลื่อน" : "Scroll behavior"}</span>
              <SelectDropdown
                ariaLabel={isTh ? "การเลื่อน" : "Scroll behavior"}
                value={theme.bgScroll}
                placeholder={isTh ? "เลือก" : "Select"}
                groups={[
                  {
                    items: [
                      { id: "fixed", label: isTh ? "คงที่" : "Fixed" },
                      { id: "scroll", label: isTh ? "เลื่อนตามหน้า" : "Scroll" },
                    ],
                  },
                ]}
                onChange={(v) => onChange({ bgScroll: v as ProjectBgScroll })}
              />
            </div>

            <div className="pj-d-row">
              <label>
                <input
                  type="checkbox"
                  checked={theme.wideBanner}
                  onChange={(e) => onChange({ wideBanner: e.target.checked })}
                />{" "}
                {isTh ? "แบนเนอร์หัวข้อแบบกว้าง" : "Wide header banner"}
              </label>
              {theme.wideBanner && (
                <label className="pj-d-btn pj-d-file">
                  <span>{isTh ? "เลือกรูปแบนเนอร์" : "Choose banner"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      handleImageFile(e.target.files?.[0], "bannerImg");
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
            </div>
          </>
        )}

        {tab === "type" && (
          <>
            <div className="pj-d-row">
              <span className="pj-d-lbl">{isTh ? "ฟอนต์หัวข้อ" : "Display font"}</span>
              <SelectDropdown
                ariaLabel={isTh ? "ฟอนต์หัวข้อ" : "Display font"}
                value={theme.fontDisp}
                placeholder="Bai Jamjuree"
                groups={[{ items: fontItems }]}
                onChange={(v) => {
                  ensureGoogleFont(v);
                  onChange({ fontDisp: v });
                }}
              />
            </div>

            <div className="pj-d-row">
              <span className="pj-d-lbl">{isTh ? "ฟอนต์เนื้อหา" : "Body font"}</span>
              <SelectDropdown
                ariaLabel={isTh ? "ฟอนต์เนื้อหา" : "Body font"}
                value={theme.fontBody}
                placeholder="IBM Plex Sans Thai Looped"
                groups={[{ items: fontItems }]}
                onChange={(v) => {
                  ensureGoogleFont(v);
                  onChange({ fontBody: v });
                }}
              />
            </div>

            <div className="pj-d-row">
              <label htmlFor="pj-scale">
                {isTh ? "ขนาดตัวอักษร" : "Text scale"} ({Math.round(theme.scale * 100)}%)
              </label>
              <input
                id="pj-scale"
                type="range"
                min="0.9"
                max="1.2"
                step="0.05"
                value={theme.scale}
                onChange={(e) => onChange({ scale: Number(e.target.value) })}
              />
            </div>

            <div className="pj-d-row">
              <label htmlFor="pj-hscale">
                {isTh ? "ขนาดหัวข้อ" : "Heading scale"} ({Math.round(theme.hscale * 100)}%)
              </label>
              <input
                id="pj-hscale"
                type="range"
                min="0.85"
                max="1.25"
                step="0.05"
                value={theme.hscale}
                onChange={(e) => onChange({ hscale: Number(e.target.value) })}
              />
            </div>

            <div className="pj-d-row">
              <span className="pj-d-lbl">{isTh ? "ความกว้างหน้า" : "Content width"}</span>
              <SelectDropdown
                ariaLabel={isTh ? "ความกว้างหน้า" : "Content width"}
                value={String(theme.maxw)}
                placeholder="1240px"
                groups={[
                  {
                    items: [
                      { id: "1080", label: isTh ? "กะทัดรัด (1080px)" : "Compact (1080px)" },
                      { id: "1240", label: isTh ? "มาตรฐาน (1240px)" : "Standard (1240px)" },
                      { id: "1400", label: isTh ? "กว้าง (1400px)" : "Wide (1400px)" },
                    ],
                  },
                ]}
                onChange={(v) => onChange({ maxw: Number(v) })}
              />
            </div>
          </>
        )}

        {tab === "color" && (
          <>
            <div className="pj-color-row">
              <span className="pj-d-lbl">{isTh ? "พื้นหลังหน้า" : "Page ground"}</span>
              <ColorPickerField
                label={isTh ? "พื้นหลังหน้า" : "Page ground"}
                value={theme.page}
                compareWith={theme.t1}
                lang={lang}
                onChange={(hex) => onChange({ page: hex })}
              />
            </div>
            <div className="pj-color-row">
              <span className="pj-d-lbl">{isTh ? "พื้นหลังกล่อง" : "Panel surface"}</span>
              <ColorPickerField
                label={isTh ? "พื้นหลังกล่อง" : "Panel surface"}
                value={theme.card}
                compareWith={theme.t1}
                lang={lang}
                onChange={(hex) => onChange({ card: hex })}
              />
            </div>
            <div className="pj-color-row">
              <span className="pj-d-lbl">{isTh ? "ตัวอักษรหลัก" : "Primary ink"}</span>
              <ColorPickerField
                label={isTh ? "ตัวอักษรหลัก" : "Primary ink"}
                value={theme.t1}
                compareWith={theme.card}
                lang={lang}
                onChange={(hex) => onChange({ t1: hex })}
              />
            </div>
            <div className="pj-color-row">
              <span className="pj-d-lbl">{isTh ? "ตัวอักษรรอง" : "Muted ink"}</span>
              <ColorPickerField
                label={isTh ? "ตัวอักษรรอง" : "Muted ink"}
                value={theme.t2}
                compareWith={theme.card}
                lang={lang}
                onChange={(hex) => onChange({ t2: hex })}
              />
            </div>
            <div className="pj-color-row">
              <span className="pj-d-lbl">{isTh ? "สีลิงก์และเน้น" : "Link / accent"}</span>
              <ColorPickerField
                label={isTh ? "สีลิงก์และเน้น" : "Link / accent"}
                value={theme.acc}
                compareWith={theme.card}
                lang={lang}
                onChange={(hex) => onChange({ acc: hex })}
              />
            </div>

            <div className="pj-wcag">
              <span>
                WCAG {aaPass ? "AA PASS" : "LOW"} ({ratio.toFixed(1)}:1)
              </span>
              {!aaPass && (
                <button type="button" onClick={handleAutoFixInk}>
                  {isTh ? "แก้ไขอัตโนมัติ" : "Auto-fix ink"}
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <div className="pj-drawer__foot">
        <div className="pj-drawer__btns">
          <button type="button" className="pj-d-btn pj-d-btn--primary" onClick={onSave}>
            {isTh ? "บันทึก" : "Save"}
          </button>
          <button type="button" className="pj-d-btn" onClick={onCancel}>
            {isTh ? "ยกเลิก" : "Cancel"}
          </button>
        </div>
        <button type="button" className="pj-d-btn" onClick={onPreviewVisitor}>
          {isTh ? "ดูแบบผู้เยี่ยมชม" : "Preview as visitor"}
        </button>
        <button type="button" className="pj-d-btn" onClick={onReset}>
          {isTh ? "รีเซ็ตเป็นค่าเริ่มต้น" : "Reset to default"}
        </button>
      </div>
    </aside>
  );
}
