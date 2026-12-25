"use client";

type FormatItem = {
  code: string;
  en: string;
  th: string;
};

const MD_ITEMS: readonly FormatItem[] = [
  { code: "**bold**", en: "Bold", th: "ตัวหนา" },
  { code: "*italic*", en: "Italic", th: "ตัวเอียง" },
  { code: "__underline__", en: "Underline", th: "ขีดเส้นใต้" },
  { code: "~~strike~~", en: "Strike", th: "ขีดฆ่า" },
  { code: "||spoiler||", en: "Spoiler", th: "ซ่อนสปอยล์" },
  { code: "`code`", en: "Inline code", th: "โค้ดสั้น" },
  { code: "# heading", en: "Heading", th: "หัวข้อ" },
  { code: "> quote", en: "Quote", th: "คำพูด" },
  { code: "- item", en: "List", th: "รายการ" },
  { code: "[label](url)", en: "Link", th: "ลิงก์" },
];

const HTML_ITEMS: readonly FormatItem[] = [
  { code: "<b>...</b>", en: "Bold", th: "ตัวหนา" },
  { code: "<i>...</i>", en: "Italic", th: "ตัวเอียง" },
  { code: "<u>...</u>", en: "Underline", th: "ขีดเส้นใต้" },
  { code: "<br>", en: "Line break", th: "ขึ้นบรรทัดใหม่" },
  { code: '<a href="...">', en: "Link", th: "ลิงก์" },
];

type Props = {
  id: string;
  lang: "en" | "th";
};

export default function DescriptionFormatGuide({ id, lang }: Props) {
  const isTh = lang === "th";
  return (
    <details className="up-fmt-guide" id={id}>
      <summary className="up-fmt-guide__sum">
        <span>{isTh ? "คู่มือจัดรูปแบบ (Markdown / HTML)" : "Formatting guide (Markdown / HTML)"}</span>
        <svg
          className="up-fmt-guide__chev"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div className="up-fmt-guide__body">
        <div className="up-fmt-guide__grp">
          <span className="up-fmt-guide__grp-lbl">Discord / Markdown</span>
          <div className="up-fmt-guide__grid">
            {MD_ITEMS.map((it) => (
              <span key={it.code} className="up-fmt-chip">
                <code>{it.code}</code>
                <span>{isTh ? it.th : it.en}</span>
              </span>
            ))}
          </div>
        </div>
        <div className="up-fmt-guide__grp">
          <span className="up-fmt-guide__grp-lbl">HTML</span>
          <div className="up-fmt-guide__grid">
            {HTML_ITEMS.map((it) => (
              <span key={it.code} className="up-fmt-chip">
                <code>{it.code}</code>
                <span>{isTh ? it.th : it.en}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </details>
  );
}
