"use client";

import Link from "@/components/NestLink";
import { useEffect, useRef } from "react";
import { useNest } from "@/lib/nest";
import { theme, lang as langPref, type ThemePick } from "@/lib/prefs";
import { Store } from "@/lib/store";
import { Session } from "@/lib/session";
import { toast } from "@/lib/toast";
import { Paths } from "@/lib/paths";
import { thaiLang, type Lang } from "@/lib/i18n";
import { Avatar, Ico } from "@/components/atoms";

type Opt = [value: string, label: string, lang?: string];

function Seg({ lab, name, opts, cur, onPick }: { lab: string; name: string; opts: Opt[]; cur: string; onPick: (v: string) => void }) {
  const { t } = useNest();
  const key = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
    if (!step) return;
    e.preventDefault();
    const all = [...(e.currentTarget.parentElement?.children || [])] as HTMLButtonElement[];
    const n = all[(all.indexOf(e.currentTarget) + step + all.length) % all.length];
    n.focus();
    onPick(n.dataset.v || "");
  };
  return (
    <div className="seg" role="radiogroup" aria-labelledby={lab} data-seg={name}>
      {opts.map(([v, l, lg]) => (
        <button key={v} type="button" className="chip" role="radio" data-v={v} aria-checked={v === cur} tabIndex={v === cur ? 0 : -1} lang={lg} onClick={() => onPick(v)} onKeyDown={key}>{lg ? l : t(l)}</button>
      ))}
    </div>
  );
}

export default function Settings() {
  const { t, pick, device, lang, motionOn, reduced, signedIn, user, me } = useNest();
  const host = useRef<HTMLDivElement>(null);
  const wasIn = useRef(signedIn);

  useEffect(() => {
    if (wasIn.current && !signedIn) {
      const a = document.activeElement;
      if (!a || a === document.body || !document.contains(a)) host.current?.querySelector<HTMLElement>("[data-in]")?.focus();
    }
    wasIn.current = signedIn;
  }, [signedIn]);

  const byDevice = reduced && Store.get("nest-motion") === null;
  const name = me.name || user.name;

  return (
    <div className="set" id="set" ref={host}>
      <h1>{t("Settings")}</h1>
      <p className="set__lead">{t("These settings are saved in this browser on this device.")}</p>
      <h2 id="h-disp">{t("Display")}</h2>
      <div className="set__box" role="group" aria-labelledby="h-disp">
        <div className="set__row stack">
          <div>
            <h3 id="l-th">{t("Theme")}</h3>
            <p>{pick === "device" ? <>{t("Follows your device.")} <b>{t(device === "dark" ? "Now dark." : "Now light.")}</b></> : t("Saved for this browser.")}</p>
          </div>
          <Seg lab="l-th" name="theme" opts={[["device", "Device"], ["light", "Light"], ["dark", "Dark"]]} cur={pick} onPick={(v) => theme.choose(v as ThemePick)} />
        </div>
        <div className="set__row stack">
          <div>
            <h3 id="l-lang">{t("Language")}</h3>
            <p>{t("Menus, buttons and labels. Project names and texts stay as their makers wrote them.")}</p>
          </div>
          <Seg lab="l-lang" name="lang" opts={[["en", "English"], ["th", "ไทย", "th"]]} cur={lang} onPick={(v) => langPref.set(v as Lang)} />
        </div>
        <div className="set__row">
          <div>
            <h3 id="l-anim">{t("Animations")}</h3>
            <p>{t("Home video, video on project cards, and fades.")} {byDevice ? <b>{t("Your device asks for less motion, so this started off.")}</b> : <span>{t("Starts off when your device asks for less motion.")}</span>}</p>
          </div>
          <button type="button" className="sw" data-sw="anim" role="switch" aria-checked={motionOn} aria-labelledby="l-anim"><i /></button>
        </div>
      </div>
      <h2 id="h-acct">{t("Account")}</h2>
      <div className="set__box" role="group" aria-labelledby="h-acct">
        {signedIn ? (
          <div className="set__row">
            <div className="set__who"><Avatar size={40} /><span><b lang={thaiLang(name)}>{name}</b><small>@{user.handle}</small></span></div>
            <div className="set__acts">
              <Link className="btn btn--line" href={Paths.profile(user.handle, "edit")}>{t("Edit profile")}</Link>
              <button type="button" className="btn btn--ghost" onClick={(e) => { e.currentTarget.blur(); Session.signOut(); toast("Logged out"); }}><Ico k="out" />{t("Log out")}</button>
            </div>
          </div>
        ) : (
          <div className="set__row">
            <div>
              <h3>{t("You are not logged in")}</h3>
              <p>{t("Log in to share what you build and edit your profile.")}</p>
            </div>
            <div className="set__acts">
              <button type="button" className="btn btn--line" data-in="">{t("Log in")}</button>
              <button type="button" className="btn btn--ink" data-in="">{t("Sign up")}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
