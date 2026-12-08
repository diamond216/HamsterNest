"use client";

import { I, SIL, type IconName } from "@/lib/icons";
import { asset } from "@/lib/paths";
import { byId, type TierId } from "@/lib/data/works";
import { draw } from "@/lib/art";
import { hue, type MeData } from "@/lib/session";
import { useNest } from "@/lib/nest";

export const AVATAR_WORK = "cheek-pouch";

export function Ico({ k, cls = "ico", style }: { k: IconName; cls?: string; style?: React.CSSProperties }) {
  return <svg className={cls} viewBox="0 0 24 24" aria-hidden="true" style={style} dangerouslySetInnerHTML={{ __html: I[k] }} />;
}

const LAYERS = ["box-back", "cat-grey", "cat-calico", "cat-peach", "box-front", "cat-peach-paw"];

export function Mark() {
  return (
    <span className="logo logo--stack">
      {LAYERS.map((n, i) => (
        <img key={n} className={i > 0 && i < 4 ? "logo__cat" : i === 5 ? "logo__cat logo__cat--paw" : undefined} src={asset(`/img/logo/${n}.png`)} srcSet={`${asset(`/img/logo/${n}@2x.png`)} 2x`} width={45} height={36} alt="" decoding="async" />
      ))}
    </span>
  );
}

export function RankIcon({ id, size = 16 }: { id: TierId; size?: number }) {
  return <img className="rki" data-tier={id} src={asset(`/img/rank-${id}.png`)} srcSet={`${asset(`/img/rank-${id}@2x.png`)} 2x`} width={size} height={size} alt="" decoding="async" />;
}

export function Html({ html, as: Tag = "span", ...rest }: { html: string; as?: "span" | "div" } & React.HTMLAttributes<HTMLElement>) {
  return <Tag {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
}

export const myPic = (me: MeData): [string, boolean] => {
  if (me.pic === "none") return [SIL, true];
  if (me.pic) return [`<img src="${String(me.pic).replace(/"/g, "&quot;")}" alt="">`, false];
  const w = byId(AVATAR_WORK);
  return w ? [draw(w, 0), false] : [SIL, true];
};

export function Avatar({ size, label = "" }: { size: 32 | 40 | 96; label?: string }) {
  const { me } = useNest();
  const [pic, none] = myPic(me);
  return (
    <span
      className={`av av--${size}${none ? " av--none" : ""}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      dangerouslySetInnerHTML={{ __html: pic }}
    />
  );
}

export function Face({ name }: { name: string }) {
  const { me, user } = useNest();
  if (name === user.name) {
    const [pic, none] = myPic(me);
    return <span className={`face${none ? " av--none" : ""}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: pic }} />;
  }
  return <span className="face face--i" style={{ ["--h" as string]: hue(name) }} aria-hidden="true">{String(name)[0] || ""}</span>;
}

export function Art({ id, frame = 0, className }: { id: string; frame?: number; className?: string }) {
  const w = byId(id);
  return <span className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: w ? draw(w, frame) : "" }} />;
}

export function LangGroup() {
  const { lang, t } = useNest();
  return (
    <div className="lang" role="group" aria-label={t("Language")}>
      <button type="button" data-lang="en" aria-pressed={lang === "en"}>EN</button>
      <button type="button" data-lang="th" aria-pressed={lang === "th"} lang="th">ไทย</button>
    </div>
  );
}
