"use client";

type Props = {
  id: string;
  lang: "en" | "th";
};

export default function DescriptionFormatGuide({ id, lang }: Props) {
  return (
    <span className="up-desc-guide" id={id}>
      {lang === "th" ? "(รองรับรูปแบบ Markdown และ HTML)" : "(Supports markdown and html format)"}
    </span>
  );
}
