"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useNest } from "@/lib/nest";
import ProjectThemeDrawer from "@/components/ProjectThemeDrawer";
import {
  clearProjectTheme,
  defaultProjectTheme,
  ensureGoogleFont,
  loadSavedProjectTheme,
  saveProjectTheme,
  themeToCssVars,
  type ProjectTheme,
} from "@/lib/project-theme";
import { works, tiers, type Work } from "@/lib/data/works";
import { SampleDetails } from "@/lib/data/details";
import { draw } from "@/lib/art";
import { brandOf, brandIcon } from "@/lib/brands";
import { icHtml } from "@/lib/icons";
import { Paths, BASE, asset } from "@/lib/paths";
import { Back } from "@/lib/back";
import { NestHistory } from "@/lib/history";
import { hue } from "@/lib/session";
import { myPic } from "@/components/atoms";
import { hasThai } from "@/lib/i18n";
import { routeLinks } from "@/lib/route-links";
import { motionOn, fwd, E, D } from "@/lib/motion";
import { takeMorph } from "@/lib/morph";
import { cardHtml } from "@/lib/card-html";
import { wireCards } from "@/lib/card-plate";
import { renderRichText } from "@/lib/rich-text";

type T = (s: string) => string;
type Ctx = { t: T; userName: string; pic: [string, boolean] };
type Preview = { start(): Promise<boolean> | void; stop(): void; progress(): number };

const GENERIC = "Project - Hamster Nest";
const MAX_MEDIA = 7;
const slidesFor = (w: Work) =>
  Array.from({ length: Math.max(1, Math.min(MAX_MEDIA, w.frames || 1)) }, (_, i) => ({ clip: i === 0, frame: i }));

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const wb = (s: string) => esc(s).replace(s.includes("@") ? /@/ : /([\/.])/g, s.includes("@") ? "@<wbr>" : "$1<wbr>");
const th = (s: string) => (hasThai(s) ? ' lang="th"' : "");
const ic = (k: Parameters<typeof icHtml>[0]) => icHtml(k);
const calmNow = () => !motionOn();
const rankIcon = (id: string, size = 18) =>
  `<img class="rki" data-tier="${id}" src="${asset(`/img/rank-${id}.png`)}" srcset="${asset(`/img/rank-${id}@2x.png`)} 2x" width="${size}" height="${size}" alt="" decoding="async">`;
const href = (p: string) => esc(BASE + p);

function safeExt(raw: string): string | null {
  try {
    const u = new URL(raw);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}

function face(name: string, c: Ctx) {
  if (name === c.userName) {
    const [pic, none] = c.pic;
    return `<span class="face${none ? " av--none" : ""}" aria-hidden="true">${pic}</span>`;
  }
  return `<span class="face face--i" style="--h:${hue(name)}" aria-hidden="true">${esc(String(name)[0] || "")}</span>`;
}

function previewFor(box: HTMLElement, work: Work): Preview {
  if (work.id === "re-slash" && !work.video) {
    return {
      start: () => Promise.resolve(false),
      stop: () => {},
      progress: () => 0,
    };
  }
  if (work.video) {
    const v = Object.assign(document.createElement("video"), { src: work.video, muted: true, loop: true, playsInline: true, preload: "none", className: "pv" });
    box.appendChild(v);
    return {
      start: () => { v.classList.add("pv--on"); return calmNow() ? Promise.resolve(false) : v.play().then(() => true, () => false); },
      stop: () => { v.pause(); v.classList.remove("pv--on"); },
      progress: () => (v.duration ? Math.min(1, v.currentTime / v.duration) : 0),
    };
  }
  const layer = document.createElement("div");
  layer.className = "pv";
  box.appendChild(layer);
  let i = 0, timer = 0, t = 0;
  return {
    start() {
      if (calmNow()) { layer.innerHTML = draw(work, 1); layer.classList.add("pv--on"); return; }
      const step = () => { i = (i % (work.frames - 1)) + 1; t = performance.now(); layer.innerHTML = draw(work, i); layer.classList.add("pv--on"); };
      step(); timer = window.setInterval(step, 700);
    },
    stop() { clearInterval(timer); layer.classList.remove("pv--on"); i = 0; },
    progress() { const n = work.frames - 1; return n > 0 && i ? Math.min(1, (i - 1 + Math.min(1, (performance.now() - t) / 700)) / n) : 0; },
  };
}

function similar(w: Work) {
  const score = (x: Work) => (x.room === w.room ? 4 : 0) + (x.genre === w.genre ? 3 : 0) + x.platforms.filter((p) => w.platforms.includes(p)).length;
  const ti = (x: Work) => tiers.findIndex((t) => t.id === x.tier);
  return works.filter((x) => x.id !== w.id).map((x): [Work, number] => [x, score(x)]).sort((a, b) => b[1] - a[1] || ti(a[0]) - ti(b[0])).map(([x]) => x);
}

function resolveSource(w: Work): { label: string; meta?: string } | null {
  if (typeof w.source === "string" && w.source.trim()) return { label: w.source.trim() };
  if (w.source && typeof w.source === "object" && w.source.label?.trim()) {
    return { label: w.source.label.trim(), meta: w.source.meta };
  }
  const origin = w.originSubtitle || w.event;
  if (origin?.trim()) return { label: origin.trim() };
  return null;
}

function linkBrandFor(url: string, label: string): string {
  const host = (() => {
    try {
      return new URL(url).hostname.toLowerCase();
    } catch {
      return "";
    }
  })();
  const lbl = label.toLowerCase();
  if (host.includes("itch.io") || lbl.includes("itch")) return "itch";
  if (host.includes("steampowered.com") || host.includes("steamcommunity.com") || lbl.includes("steam")) return "steam";
  if (host.includes("github.com") || lbl.includes("github")) return "github";
  if (host.includes("youtube.com") || host.includes("youtu.be") || lbl.includes("youtube")) return "youtube";
  if (host.includes("discord.gg") || host.includes("discord.com") || lbl.includes("discord")) return "discord";
  if (host.includes("line.me") || lbl === "line") return "line";
  if (host.includes("x.com") || host.includes("twitter.com") || lbl === "x" || lbl.includes("twitter")) return "x";
  if (host.includes("figma.com") || lbl.includes("figma")) return "figma";
  if (host.includes("play.google.com") || lbl.includes("google play")) return "play";
  if (host.includes("apps.apple.com") || lbl.includes("app store")) return "appstore";
  return "";
}

const renderFrame = (w: Work, frame: number) => {
  if (w.id === "re-slash" && frame === 0) {
    return `<img src="${asset("/hero/reslash/reslash-1920.jpg")}" alt="${esc(w.name)}" style="width:100%;height:100%;object-fit:cover;display:block">`;
  }
  return draw(w, frame);
};

function markup(w: Work, c: Ctx) {
  const { t } = c;
  const isTh = typeof document !== "undefined" && document.documentElement.lang === "th";
  const lbl = (en: string, thText: string) => (isTh ? thText : t(en));
  const d = new SampleDetails(w);
  const tier = tiers.find((x) => x.id === w.tier)!;
  const place = tiers.indexOf(tier) * 10 + w.place;
  const team = d.team();
  const links = d.links();
  const src = resolveSource(w);
  const ch = d.contact().filter(([k]) => k !== "phone");
  const more = similar(w).slice(0, 4);
  const bare = { ...w, scribble: "" };
  const backLabel = t(Back.label() || "Back to Home");
  const backHref = Back.prev() ?? Paths.home();
  const when = w.update.when[0].toUpperCase() + w.update.when.slice(1);
  const subtitle = t(w.shortDescription || w.subtitle || w.blurb);
  const periodLabel = w.period ? (w.period.to ? `${w.period.from} – ${w.period.to}` : w.period.from) : "";
  const slides = slidesFor(w);

  // Rich description (NO Formatting guide / guideline UI)
  const descRaw = w.description
    ? w.description
    : d.description().map((p) => t(p)).join("\n\n");
  const descHtml = renderRichText(descRaw);

  // 1. Name, 2. Subtitle, 3. Category, 4. Rank, 5. Updated (+ Runs on)
  const head = `<div class="back-row">
      <a class="backl" href="${href(backHref)}">${ic("back")}<span>${esc(backLabel)}</span></a>
    </div>
    <section class="phead-v2" aria-labelledby="proj-title">
      <div class="wt">
        <h1 id="proj-title"${th(w.name)}>${esc(w.name)}</h1>
        <span class="tag" data-room="${esc(w.room)}">${esc(t(w.room))}</span>
      </div>
      ${subtitle ? `<p class="pitch"${th(subtitle)}>${esc(subtitle)}</p>` : ""}
      <div class="meta-strip">
        <span class="meta-item">
          <span class="meta-label">${esc(lbl("Rank", "อันดับ"))}</span>
          ${rankIcon(w.tier, 18)}
          <span class="meta-val">${esc(isTh ? `${tier.name} #${place} จาก ${works.length}` : t(`${tier.name} #${place} of ${works.length}`))}</span>
        </span>
        <span class="meta-sep" aria-hidden="true"></span>
        <span class="meta-item">
          <span class="meta-label">${esc(lbl("Updated", "อัปเดต"))}</span>
          <time class="meta-val meta-mono" datetime="${esc(w.posted)}">${esc(t(when))}</time>
        </span>
        ${periodLabel ? `<span class="meta-sep" aria-hidden="true"></span>
        <span class="meta-item meta-period">
          <span class="meta-label">${esc(lbl("Period", "ช่วงเวลา"))}</span>
          <span class="meta-val meta-mono">${esc(periodLabel)}</span>
        </span>` : ""}
      </div>
    </section>`;

  // 6. Video + pictures (max 5 total)
  const gal = `<section class="gal-section" aria-label="${esc(t("Project media"))}">
    <div class="gal" role="region" aria-label="${esc(t(`Clip and pictures of ${w.name}`))}" tabindex="0">
      <span class="gal__art"></span>
      <button type="button" class="gal__play" aria-pressed="false" aria-label="${esc(t(`Play the clip of ${w.name}`))}" style="border:0;cursor:pointer">${ic("play")}</button>
      <button type="button" class="gal__nav" data-go="-1" style="left:12px;border:0;cursor:pointer" aria-label="${esc(t("Previous picture"))}">${ic("back")}</button>
      <button type="button" class="gal__nav" data-go="1" style="right:12px;border:0;cursor:pointer" aria-label="${esc(t("Next picture"))}">${ic("next")}</button>
      <span class="gal__count"></span>
      <span class="gal__prog" aria-hidden="true" hidden><i></i></span>
    </div>
    <div class="thumbs-v2" role="group" aria-label="${esc(t("Pictures"))}">
      ${slides.map((s, i) => `<button type="button" data-i="${i}" aria-label="${esc(t(i ? `Picture ${i + 1} of ${slides.length}` : `Clip, 1 of ${slides.length}`))}"><span class="thumb-v2__frame">${renderFrame(bare, s.frame)}<span class="thumb-v2__num">${String(i + 1).padStart(2, "0")}</span></span></button>`).join("")}
    </div>
  </section>`;

  // 7. Description (no formatting guide)
  const desc = descHtml
    ? `<section class="desc-sec" aria-labelledby="desc-h">
        <div class="desc-head"><h2 id="desc-h">${esc(lbl("Description", "รายละเอียด"))}</h2></div>
        <div class="desc-body"${th(descRaw)}>${descHtml}</div>
      </section>`
    : "";

  // 8. Links (filter unsafe URLs, dedupe, preserve custom labels)
  const seenUrls = new Set<string>();
  const validLinks = links.reduce<{ label: string; url: string; host: string; brand: ReturnType<typeof brandOf> }[]>((acc, [k, u]) => {
    const safe = safeExt(u);
    if (!safe || seenUrls.has(safe)) return acc;
    seenUrls.add(safe);
    const brand = brandOf(safe);
    const host = new URL(safe).hostname.replace(/^www\./, "");
    const rawLabel = (k || "").trim();
    const label = rawLabel ? t(rawLabel) : brand ? brand.name : host;
    acc.push({ label, url: safe, host, brand });
    return acc;
  }, []);
  const linksHtml = validLinks.length
    ? `<section class="box links-box"><h2>${esc(t("Links"))}</h2><div class="cta-stack">${validLinks.map((lk, i) => {
        const brandKey = linkBrandFor(lk.url, lk.label);
        const brandAttr = brandKey ? ` data-link-brand="${brandKey}"` : "";
        return `<a class="btn ${i === 0 ? "btn--acc" : "btn--line"} pj-link-btn"${brandAttr} href="${esc(lk.url)}" target="_blank" rel="noopener noreferrer">${lk.brand && lk.brand.path ? brandIcon(lk.brand) : ic("link")}<span class="btn-lbl">${esc(lk.label)}</span>${i > 0 ? `<span class="btn-meta">${esc(lk.host)}</span>` : ""}</a>`;
      }).join("")}</div></section>`
    : "";

  // 9. Source (event / course / origin)
  const sourceHtml = src
    ? `<section class="box src-box"><h2>${esc(lbl("Source", "ที่มา"))}</h2><div class="src-link"><span class="src-ico">${ic("logs")}</span><span class="src-text"><b${th(src.label)}>${esc(t(src.label))}</b>${src.meta ? `<span>${esc(src.meta === "Event" ? lbl("Event", "กิจกรรม") : t(src.meta))}</span>` : ""}</span></div></section>`
    : "";

  // 10. Team
  const leaderKey = w.leader?.toLowerCase() || "";
  const teamHtml = team.length
    ? `<section class="box"><h2>${esc(t("Team"))}</h2>${w.teamName ? `<p class="team-name"${th(w.teamName)}>${esc(w.teamName)}</p>` : ""}<div class="team-list">${team.map(([n, r]) => {
        const isLead = !!leaderKey && n.toLowerCase() === leaderKey;
        return `<div class="tm tm--av">${face(n, c)}<span class="tmw"><span class="tm-row"><a class="tmn" href="${href(Paths.profile(n.toLowerCase()))}" data-go="${esc(Paths.profile(n.toLowerCase()))}"${th(n)}>${esc(n)}</a>${isLead ? `<span class="tm-lead">${esc(lbl("Leader", "หัวหน้าทีม"))}</span>` : ""}</span>${r ? `<span class="tm-role">${esc(t(r))}</span>` : ""}</span></div>`;
      }).join("")}</div></section>`
    : "";

  // 11. Contact
  const contactHtml = ch.length
    ? `<section class="box cbox" id="contact" aria-labelledby="contact-h"><h2 id="contact-h">${esc(t("Contact"))}</h2>${ch.map(([, k, v]) => `<div class="crow"><b>${esc(t(k))}</b><span class="cval">${wb(v)}</span><button type="button" class="cp" data-v="${esc(v)}">${ic("copy")}<span>${esc(t("Copy"))}</span></button></div>`).join("")}<span class="sr-live" aria-live="polite"></span></section>`
    : "";

  // 12. More projects (Hamster Nest cards with notched tickets + flat frosted hover)
  const moreHtml = more.length
    ? `<section class="more-sec" aria-labelledby="more-h">
        <div class="sh"><h2 id="more-h">${esc(t("More projects"))}</h2><a href="${href(Paths.home())}">${esc(t("All projects"))}</a></div>
        <div class="grid more-grid">${more.map((x, i) => cardHtml(x, i, t).replace(/\s*·\s*/g, ", ")).join("")}</div>
      </section>`
    : "";

  return `${head}
    <div class="watch-v2">
      <div>${gal}${desc}</div>
      <aside class="rail">${linksHtml}${sourceHtml}${teamHtml}${contactHtml}</aside>
    </div>
    ${moreHtml}`;
}

class ProjectPage {
  preview: Preview | null = null;
  at = 0;
  userPaused = false;
  w: Work | null = null;
  cards: ReturnType<typeof wireCards> | null = null;
  off: (() => void)[] = [];
  constructor(public root: HTMLElement) {}

  render(w: Work, c: Ctx, keep = false) {
    const same = keep && this.w?.id === w.id;
    if (!same) { this.at = 0; this.userPaused = false; }
    this.w = w;
    this.cards?.destroy();
    this.cards = null;
    this.root.innerHTML = markup(w, c);
    this.gallery(w, c.t, this.at);
    const moreGrid = this.root.querySelector<HTMLElement>(".more-grid");
    if (moreGrid) this.cards = wireCards(moreGrid);
  }

  gallery(w: Work, t: T, start: number) {
    const $ = <E extends Element = HTMLElement>(s: string, r: ParentNode = this.root) => r.querySelector(s) as E;
    const sec = $(".gal-section"), gal = $(".gal", sec), art = $(".gal__art", gal), play = $(".gal__play", gal);
    const slides = slidesFor(w);
    const thumbs = [...sec.querySelectorAll<HTMLElement>(".thumbs-v2 button")], bare = { ...w, scribble: "" };
    const still = calmNow();
    let looping = false;
    const prog = $(".gal__prog", gal), bar = prog.firstElementChild as HTMLElement;
    const loop = () => {
      const p = this.preview, on = !!p && play.getAttribute("aria-pressed") === "true" && !calmNow() && gal.isConnected;
      prog.hidden = !on;
      if (!on || !p) { looping = false; return; }
      bar.style.transform = `scaleX(${p.progress()})`;
      requestAnimationFrame(loop);
    };
    const setPlay = (on: boolean) => {
      play.setAttribute("aria-pressed", String(on));
      play.setAttribute("aria-label", t(`${on ? "Pause" : "Play"} the clip of ${w.name}`));
      play.innerHTML = ic(on ? "pause" : "play");
      if (on && !looping) { looping = true; requestAnimationFrame(loop); }
      if (!this.preview) return;
      if (!on) return this.preview.stop();
      const p = this.preview, r = p.start();
      if (r && r.then) r.then((ok) => { if (!ok && this.preview === p) setPlay(false); });
    };
    const go = (i: number) => {
      if (this.preview) { this.preview.stop(); this.preview = null; }
      gal.querySelectorAll(":scope > :not(.gal__art):not(.gal__play):not(.gal__nav):not(.gal__count):not(.gal__prog)").forEach((e) => e.remove());
      this.at = slides.length > 0 ? ((i % slides.length) + slides.length) % slides.length : 0;
      const s = slides[this.at];
      const old = art.childElementCount && !calmNow() ? (art.cloneNode(true) as HTMLElement) : null;
      art.innerHTML = renderFrame(bare, s.frame);
      if (old) {
        old.className = "gal__old";
        art.after(old);
        old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D.medium, easing: E.soft, fill: "forwards" }).finished.then(() => old.remove(), () => {});
      }
      play.hidden = !s.clip;
      if (s.clip) {
        const prevLast = gal.lastElementChild;
        this.preview = previewFor(gal, bare);
        if (gal.lastElementChild && gal.lastElementChild !== prevLast) {
          (gal.lastElementChild as HTMLElement).className = "gal__clip";
        }
        gal.append(play, ...gal.querySelectorAll(".gal__nav, .gal__count, .gal__prog"));
        setPlay(!still && !this.userPaused);
      }
      const countEl = gal.querySelector<HTMLElement>(".gal__count");
      if (countEl) countEl.textContent = `${this.at + 1} / ${slides.length}`;
      thumbs.forEach((b, k) => (k === this.at ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
    };
    const flash = (on: boolean) => {
      gal.querySelector(".vflash")?.remove();
      if (calmNow()) return;
      gal.insertAdjacentHTML("beforeend", `<span class="vflash" aria-hidden="true">${ic(on ? "play" : "pause")}</span>`);
      const f = $(".vflash", gal);
      f.addEventListener("animationend", () => f.remove(), { once: true });
    };
    const toggle = () => {
      if (!this.preview || play.hidden) return false;
      const on = play.getAttribute("aria-pressed") !== "true";
      this.userPaused = !on; setPlay(on); flash(on);
      return true;
    };
    gal.addEventListener("click", (e) => {
      const el = e.target as Element, n = el.closest<HTMLElement>("[data-go]");
      if (n) return go(this.at + +n.dataset.go!);
      if (!el.closest(".gal__nav")) toggle();
    });
    let tapT = 0, reveal = false;
    gal.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") return;
      reveal = !gal.classList.contains("gal--tap");
      gal.classList.add("gal--tap"); clearTimeout(tapT); tapT = window.setTimeout(() => gal.classList.remove("gal--tap"), 3000);
    });
    gal.addEventListener("click", (e) => { if (reveal) { e.preventDefault(); e.stopImmediatePropagation(); } reveal = false; }, true);
    // Attach arrow-key navigation on the section wrapper so keys work after clicking a thumbnail too.
    sec.addEventListener("keydown", (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowRight") { e.preventDefault(); go(this.at + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(this.at - 1); }
      else if ((e.key === " " && e.target === gal) || e.key === "k" || e.key === "K") { if (toggle()) e.preventDefault(); }
    });
    thumbs.forEach((b, i) => { b.addEventListener("click", () => go(i)); b.addEventListener("focus", () => b.scrollIntoView({ block: "nearest", inline: "nearest" })); });
    go(start);
  }

  wire(t: () => T, push: (p: string) => void) {
    const click = (e: MouseEvent) => {
      const el = e.target as Element;
      const spoiler = el.closest<HTMLButtonElement>("button.spoiler");
      if (spoiler) {
        const open = spoiler.getAttribute("aria-expanded") !== "true";
        spoiler.setAttribute("aria-expanded", String(open));
        return;
      }
      const go = el.closest<HTMLAnchorElement>("a.tmn[data-go]");
      if (go) {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault(); push(go.dataset.go!); return;
      }
      const b = el.closest<HTMLElement>(".cp");
      if (!b) return;
      const label = b.querySelector("span")!;
      const live = this.root.querySelector<HTMLElement>(".cbox .sr-live");
      const done = () => {
        label.textContent = t()("Copied");
        b.classList.add("is-copied");
        if (live) live.textContent = t()("Copied");
        setTimeout(() => {
          if (b.isConnected) {
            label.textContent = t()("Copy");
            b.classList.remove("is-copied");
          }
        }, 1600);
      };
      (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.v!) : Promise.reject()).then(done, done);
    };
    this.root.addEventListener("click", click);
    this.off.push(() => this.root.removeEventListener("click", click));
  }

  stop() { this.preview?.stop(); this.cards?.hide(); }
  destroy() { this.stop(); this.preview = null; this.cards?.destroy(); this.cards = null; this.off.forEach((f) => f()); this.off = []; }
}

const parse = () => {
  const [id, part] = decodeURIComponent(location.hash.slice(1)).split("&");
  return { w: works.find((x) => x.id === id) || works[0], part };
};

export default function Project() {
  const ref = useRef<HTMLDivElement>(null);
  const page = useRef<ProjectPage | null>(null);
  const shown = useRef<string | null>(null);
  const title = useRef("");
  const router = useRouter();
  const { t, lang, user, me, ready } = useNest();
  const ctx = useRef<Ctx>({ t, userName: user.name, pic: myPic(me) });
  ctx.current = { t, userName: user.name, pic: myPic(me) };
  const pic = ctx.current.pic.join("|");

  useLayoutEffect(() => {
    const p = new ProjectPage(ref.current!);
    page.current = p;
    p.wire(() => ctx.current.t, (to) => router.push(to, { transitionTypes: fwd() }));
    const unroute = routeLinks(ref.current!, (to) => router.push(to, { transitionTypes: fwd() }));
    const show = () => {
      if (shown.current === location.hash) return;
      shown.current = location.hash;
      const { w, part } = parse();
      p.stop(); p.render(w, ctx.current); NestHistory.add(w.id);
      title.current = `${w.name} - Hamster Nest`;
      document.title = title.current;
      const target = part === "updates" ? document.getElementById("updates") : null;
      scrollTo({ top: target ? target.getBoundingClientRect().top + scrollY - 72 : 0, behavior: "auto" });
      takeMorph(ref.current!.querySelector<HTMLElement>(".gal"));
    };
    const later = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.pathname !== location.pathname) return;
      [0, 60, 200].forEach((ms) => setTimeout(show, ms));
    };
    const keepTitle = new MutationObserver(() => { if (title.current && document.title === GENERIC) document.title = title.current; });
    keepTitle.observe(document.head, { childList: true, subtree: true, characterData: true });
    show();
    addEventListener("hashchange", show);
    addEventListener("popstate", show);
    document.addEventListener("click", later);
    return () => {
      removeEventListener("hashchange", show);
      removeEventListener("popstate", show);
      document.removeEventListener("click", later);
      unroute();
      keepTitle.disconnect();
      title.current = "";
      p.destroy();
      page.current = null;
      shown.current = null;
    };
  }, [router]);

  useEffect(() => {
    const p = page.current;
    if (!ready || !p || !p.w || shown.current === null) return;
    p.stop();
    p.render(p.w, ctx.current, true);
  }, [lang, user.name, pic, ready]);

  const [slug, setSlug] = useState<string>(() => works[0]?.id || "re-slash");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [visitorPreview, setVisitorPreview] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [hasCustomTheme, setHasCustomTheme] = useState(false);
  const [theme, setTheme] = useState<ProjectTheme>(() => defaultProjectTheme("dark"));
  const savedThemeRef = useRef<ProjectTheme | null>(null);
  const manageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mode = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    const base = defaultProjectTheme(mode);
    const saved = loadSavedProjectTheme(slug);
    const merged = saved ? { ...base, ...saved } : base;
    setHasCustomTheme(!!saved);
    setTheme(merged);
    savedThemeRef.current = merged;
  }, [slug]);

  useEffect(() => {
    const obs = new MutationObserver(() => {
      if (hasCustomTheme) return;
      const mode = document.documentElement.dataset.theme === "light" ? "light" : "dark";
      const fresh = defaultProjectTheme(mode);
      setTheme(fresh);
      savedThemeRef.current = fresh;
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, [hasCustomTheme]);

  useEffect(() => {
    if (!hasCustomTheme) return;
    ensureGoogleFont(theme.fontDisp);
    ensureGoogleFont(theme.fontBody);
  }, [hasCustomTheme, theme.fontDisp, theme.fontBody]);

  useEffect(() => {
    const onHash = () => {
      const { w } = parse();
      setSlug(w.id);
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (!manageOpen) return;
    const onDown = (ev: Event) => {
      if (manageRef.current && !manageRef.current.contains(ev.target as Node)) setManageOpen(false);
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setManageOpen(false);
    };
    document.addEventListener("pointerdown", onDown, true);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("keydown", onKey);
    };
  }, [manageOpen]);

  const isTh = lang === "th";
  const editHref = `${BASE}${Paths.edit(slug)}`;
  const activeWork = works.find((x) => x.id === slug) || works[0];

  const handlePatchTheme = (patch: Partial<ProjectTheme>) => {
    setHasCustomTheme(true);
    setTheme((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveTheme = () => {
    saveProjectTheme(slug, theme);
    savedThemeRef.current = theme;
    setHasCustomTheme(true);
    setDrawerOpen(false);
  };

  const handleCancelTheme = () => {
    if (savedThemeRef.current) setTheme(savedThemeRef.current);
    setHasCustomTheme(!!loadSavedProjectTheme(slug));
    setDrawerOpen(false);
  };

  const handleResetTheme = () => {
    clearProjectTheme(slug);
    setHasCustomTheme(false);
    const mode = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    const fresh = defaultProjectTheme(mode);
    setTheme(fresh);
    savedThemeRef.current = fresh;
  };

  return (
    <div
      className={`pj-v6${drawerOpen && !visitorPreview ? " is-drawer-open" : ""}`}
      style={hasCustomTheme ? themeToCssVars(theme) : undefined}
    >
      <div className="pj-bg-layer" aria-hidden="true" />
      <div className="pj-bg-halo" aria-hidden="true" />
      {theme.bgImg && (
        <div
          className={`pj-bg-custom is-on${theme.bgFit === "tile" ? " is-tile" : ""}${theme.bgScroll === "scroll" ? " is-scroll" : ""}`}
          style={{ backgroundImage: `url(${theme.bgImg})` }}
          aria-hidden="true"
        />
      )}

      {drawerOpen && !visitorPreview && (
        <ProjectThemeDrawer
          lang={isTh ? "th" : "en"}
          theme={theme}
          onChange={handlePatchTheme}
          onSave={handleSaveTheme}
          onCancel={handleCancelTheme}
          onReset={handleResetTheme}
          onPreviewVisitor={() => {
            setVisitorPreview(true);
            setDrawerOpen(false);
          }}
          onClose={handleCancelTheme}
        />
      )}

      <div className="pj-shell">
        <div className="pj-wrap">
          {!visitorPreview && (
            <div className="pj-topbar">
              <span />
              <div className="pj-owner-actions">
                <a className="pj-owner-btn pj-owner-btn--ghost" href={editHref}>
                  {isTh ? "แก้ไขเกม" : "Edit game"}
                </a>
                <button
                  type="button"
                  className="pj-owner-btn"
                  onClick={() => setDrawerOpen((v) => !v)}
                >
                  {isTh ? "แก้ไขธีม" : "Edit theme"}
                </button>
              </div>
              <div className="pj-manage-wrap" ref={manageRef}>
                <button
                  type="button"
                  className="pj-owner-btn pj-manage-trig"
                  aria-expanded={manageOpen}
                  onClick={() => setManageOpen((v) => !v)}
                >
                  {isTh ? "จัดการ" : "Manage"}
                </button>
                {manageOpen && (
                  <div className="pj-manage-pop" role="menu">
                    <a className="pj-manage-item" href={editHref} role="menuitem">
                      {isTh ? "แก้ไขเกม" : "Edit game"}
                    </a>
                    <button
                      type="button"
                      className="pj-manage-item"
                      role="menuitem"
                      onClick={() => {
                        setManageOpen(false);
                        setDrawerOpen(true);
                      }}
                    >
                      {isTh ? "แก้ไขธีม" : "Edit theme"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {theme.wideBanner && (
            <div className="pj-hero-banner">
              {theme.bannerImg && <img src={theme.bannerImg} alt="" />}
              <div className="pj-hero-banner__in">
                <div className="pj-title-row">
                  <h2 className="pj-title" style={{ margin: 0 }}>{activeWork.name}</h2>
                  <span className="pj-rank-badge">
                    <img
                      src={asset(`/img/rank-${activeWork.tier}.png`)}
                      width={18}
                      height={18}
                      alt=""
                    />
                    <span>{tiers.find((x) => x.id === activeWork.tier)?.name}</span>
                  </span>
                </div>
              </div>
            </div>
          )}

          <div id="proj" ref={ref} />
        </div>
      </div>

      {visitorPreview && (
        <button
          type="button"
          className="pj-exit-pv"
          onClick={() => {
            setVisitorPreview(false);
            setDrawerOpen(true);
          }}
        >
          {isTh ? "ออกจากมุมมองผู้เยี่ยมชม" : "Exit preview"}
        </button>
      )}
    </div>
  );
}
