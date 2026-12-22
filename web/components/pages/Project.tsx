"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useNest } from "@/lib/nest";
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

type T = (s: string) => string;
type Ctx = { t: T; userName: string; pic: [string, boolean] };
type Preview = { start(): Promise<boolean> | void; stop(): void; progress(): number };

const DAYS: Record<string, number> = { today: 0, yesterday: 1, "2 days ago": 2, "3 days ago": 3, "4 days ago": 4, "5 days ago": 5, "6 days ago": 6, "last week": 7, "1 week ago": 8, "2 weeks ago": 14, "3 weeks ago": 21, "last month": 30, "2 months ago": 60 };
const FIG = [0, 2, 3, 6];
const GENERIC = "Project · Hamster Nest";
const SLIDES =[{ clip: true, frame: 0 }, ...[1, 2, 3, 4].map((f) => ({ clip: false, frame: f }))];

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const wb = (s: string) => esc(s).replace(s.includes("@") ? /@/ : /([\/.])/g, s.includes("@") ? "@<wbr>" : "$1<wbr>");
const th = (s: string) => (hasThai(s) ? ' lang="th"' : "");
const ic = (k: Parameters<typeof icHtml>[0]) => icHtml(k);
const isPhone = () => innerWidth < 900;
const calmNow = () => !motionOn();
const dday = (when: string) => { if (!(when in DAYS)) return ""; const d = new Date(); d.setDate(d.getDate() - DAYS[when]); return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }); };
const rankIcon = (id: string, size = 16) => `<img class="rki" data-tier="${id}" src="${asset(`/img/rank-${id}.png`)}" srcset="${asset(`/img/rank-${id}@2x.png`)} 2x" width="${size}" height="${size}" alt="" decoding="async">`;
const href = (p: string) => esc(BASE + p);

function face(name: string, c: Ctx) {
  if (name === c.userName) { const [pic, none] = c.pic; return `<span class="face${none ? " av--none" : ""}" aria-hidden="true">${pic}</span>`; }
  return `<span class="face face--i" style="--h:${hue(name)}" aria-hidden="true">${esc(String(name)[0] || "")}</span>`;
}

function previewFor(box: HTMLElement, work: Work): Preview {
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

function markup(w: Work, c: Ctx) {
  const { t } = c;
  const d = new SampleDetails(w), ups = d.updates(), tier = tiers.find((x) => x.id === w.tier)!;
  const place = tiers.indexOf(tier) * 10 + w.place, team = d.team(), links = d.links(), ch = d.contact().filter(([k]) => k !== "phone");
  const ph = isPhone(), more = similar(w).slice(0, ph ? 4 : 10);
  const bare = { ...w, scribble: "" };
  const backLabel = t(Back.label() || "Back to Home"), backHref = Back.prev() ?? Paths.home();
  const when = w.update.when[0].toUpperCase() + w.update.when.slice(1);
  const pitch = t(w.blurb);
  const head = `<div class="phead"><div><a class="backl" href="${href(backHref)}">${ic("back")}${esc(backLabel)}</a><span class="pmeta">${esc(t(w.genre))} / ${w.platforms.map((p) => esc(t(p))).join(" / ")}</span><div class="wt"><h1${th(w.name)}>${esc(w.name)}</h1><span class="tag" data-room="${esc(w.room)}">${esc(t(w.room))}</span></div><p class="pitch"${th(pitch)}>${esc(pitch)}</p></div>
    <div class="owner sumbox"><dl><div><dt>${esc(t("Rank"))}</dt><dd>${rankIcon(w.tier, 18)}${esc(t(`${tier.name} · #${place} of ${works.length}`))}</dd></div><div><dt>${esc(t("Updated"))}</dt><dd>${esc(t(when))}</dd></div><div><dt>${esc(t("Made by"))}</dt><dd>${team.map(([n]) => esc(n)).join(", ")}</dd></div><div><dt>${esc(t("Runs on"))}</dt><dd>${esc(w.platforms.map(t).join(", "))}</dd></div></dl></div></div>`;
  const gal = `<div class="galw"><div class="gal" role="region" aria-label="${esc(t(`Clip and pictures of ${w.name}`))}" tabindex="0"><span class="gal__art"></span><button type="button" class="gal__play" aria-pressed="false" aria-label="${esc(t(`Play the clip of ${w.name}`))}" style="border:0;cursor:pointer">${ic("play")}</button><button type="button" class="gal__nav" data-go="-1" style="left:12px;border:0;cursor:pointer" aria-label="${esc(t("Previous picture"))}">${ic("back")}</button><button type="button" class="gal__nav" data-go="1" style="right:12px;border:0;cursor:pointer" aria-label="${esc(t("Next picture"))}">${ic("next")}</button><span class="gal__count"></span><span class="gal__prog" aria-hidden="true" hidden><i></i></span></div>
    <div class="thumbs" role="group" aria-label="${esc(t("Pictures"))}">${SLIDES.map((s, i) => `<button type="button" data-i="${i}" aria-label="${esc(t(i ? `Picture ${i + 1} of 5` : "Clip, 1 of 5"))}"><span>${draw(bare, s.frame)}</span></button>`).join("")}</div></div>`;
  const desc = `<div class="desc">${d.description().map((p) => `<p>${esc(t(p))}</p>`).join("")}</div>`;
  const upsHtml = `<section class="ups" id="updates" aria-labelledby="ups-h"><h2 id="ups-h">${esc(t("Updates"))} <span class="cnt">${ups.length}</span></h2><div class="upsbox"${ph ? "" : ` tabindex="0" role="region" aria-label="${esc(t("Updates, newest first"))}"`}><ol>${ups.map(([wh, what, note], i) => `<li${ph && i > 2 ? " hidden" : ""}><span>${i ? "" : `<span class="new">${esc(t("new"))}</span>`}<time><span class="dd">${dday(wh)}</span>${esc(t(wh))}</time></span><div><b>${esc(t(what))}</b><p>${esc(t(note))}</p>${FIG.includes(i) ? `<figure><img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(draw(bare, i + 1))}" alt="${esc(`${t(what)}, ${t("image")}`)}" width="168" height="95"${i ? ' loading="lazy"' : ""} decoding="async" style="display:block;width:100%;height:100%;object-fit:cover"></figure>` : ""}</div></li>`).join("")}</ol></div>${ph && ups.length > 3 ? `<button type="button" class="btn btn--line showall" data-act="allups">${esc(t(`Show all ${ups.length} updates`))}</button>` : ""}</section>`;
  const linksHtml = links.length ? `<section class="box"><h3>${esc(t("Links"))}</h3>${links.map(([k, u]) => { const br = brandOf(u); return `<a class="lk" href="${esc(u)}" target="_blank" rel="noopener"><span class="li">${br && br.path ? brandIcon(br) : ic("link")}</span><span><b>${esc(br ? br.name : t(k))}</b><span>${wb(u.replace(/^https?:\/\//, ""))}</span></span></a>`; }).join("")}</section>` : "";
  const teamHtml = `<section class="box"><h3>${esc(t("Team"))}</h3>${team.map(([n, r]) => `<div class="tm tm--av">${face(n, c)}<span class="tmw"><a class="tmn" href="${href(Paths.profile(n.toLowerCase()))}" data-go="${esc(Paths.profile(n.toLowerCase()))}"${th(n)}>${esc(n)}</a><span>${esc(t(r))}</span></span></div>`).join("")}</section>`;
  const contactHtml = ch.length ? `<section class="box cbox" id="contact" aria-labelledby="contact-h"><h3 id="contact-h">${esc(t("Contact"))}</h3>${ch.map(([, k, v]) => `<div class="crow"><b>${esc(t(k))}</b><span>${wb(v)}</span><button type="button" class="cp" data-v="${esc(v)}">${ic("copy")}<span>${esc(t("Copy"))}</span></button></div>`).join("")}</section>` : "";
  const awardsHtml = `<section class="box"><h3>${esc(t("Awards"))}</h3>${d.awards().map(([a, s]) => `<div class="tm" style="display:block"><b>${esc(t(a))}</b><br><span>${esc(t(s))}</span></div>`).join("")}</section>`;
  const moreHtml = `<div class="side-list"><h3>${esc(t("More projects"))}</h3>${more.map((x, i) => `<a class="sl" data-id="${esc(x.id)}" href="${href(Paths.project(x.id))}"><span class="p" aria-hidden="true">${draw(x, i % 7)}</span><span><span class="slr"><b${th(x.name)}>${esc(x.name)}</b><span class="tag" data-room="${esc(x.room)}">${esc(t(x.room))}</span></span><span>${esc(x.maker)}</span><span>${esc(t(`Updated ${x.update.when}`))}</span></span></a>`).join("")}</div>`;
  return `${head}
    <div class="watch"><div>
      ${gal}
      ${desc}
      ${upsHtml}
    </div><aside>
      ${linksHtml}
      ${teamHtml}
      ${contactHtml}
      ${awardsHtml}
      ${moreHtml}
    </aside></div>`;
}

class ProjectPage {
  preview: Preview | null = null;
  at = 0;
  userPaused = false;
  w: Work | null = null;
  sideStop: (() => void) | null = null;
  off: (() => void)[] = [];
  constructor(public root: HTMLElement) {}

  render(w: Work, c: Ctx, keep = false) {
    const same = keep && this.w?.id === w.id;
    if (!same) { this.at = 0; this.userPaused = false; }
    this.w = w;
    this.root.innerHTML = markup(w, c);
    this.gallery(w, c.t, this.at);
  }

  gallery(w: Work, t: T, start: number) {
    const $ = <E extends Element = HTMLElement>(s: string, r: ParentNode = this.root) => r.querySelector(s) as E;
    const gal = $(".gal"), art = $(".gal__art", gal), play = $(".gal__play", gal);
    const thumbs = [...this.root.querySelectorAll<HTMLElement>(".thumbs button")], bare = { ...w, scribble: "" };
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
      this.at = Math.max(0, Math.min(SLIDES.length - 1, i));
      const s = SLIDES[this.at];
      const old = art.childElementCount && !calmNow() ? (art.cloneNode(true) as HTMLElement) : null;
      art.innerHTML = draw(bare, s.frame);
      if (old) {
        old.className = "gal__old";
        art.after(old);
        old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D.medium, easing: E.soft, fill: "forwards" }).finished.then(() => old.remove(), () => {});
      }
      play.hidden = !s.clip;
      if (s.clip) {
        this.preview = previewFor(gal, bare);
        (gal.lastElementChild as HTMLElement).className = "gal__clip";
        gal.append(play, ...gal.querySelectorAll(".gal__nav, .gal__count, .gal__prog"));
        setPlay(!still && !this.userPaused);
      }
      $(".gal__count", gal).textContent = `${this.at + 1} / ${SLIDES.length}`;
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
    gal.addEventListener("keydown", (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowRight") { e.preventDefault(); go(this.at + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(this.at - 1); }
      else if ((e.key === " " && e.target === gal) || e.key === "k" || e.key === "K") { if (toggle()) e.preventDefault(); }
    });
    thumbs.forEach((b, i) => { b.addEventListener("click", () => go(i)); b.addEventListener("focus", () => b.scrollIntoView({ block: "nearest", inline: "nearest" })); });
    go(start);
  }

  side() {
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    let cur: HTMLElement | null = null, t = 0, vid: HTMLVideoElement | null = null;
    const stop = () => {
      clearTimeout(t);
      if (vid) { vid.pause(); vid.removeAttribute("src"); vid.load(); vid.remove(); vid = null; }
      cur?.querySelector(".sl__prog")?.remove();
      cur = null;
    };
    const start = (a: HTMLElement) => {
      if (a === cur) return;
      stop(); cur = a;
      const x = works.find((w) => w.id === a.dataset.id);
      if (!x || !x.video) return;
      const src = x.video;
      t = window.setTimeout(() => {
        if (cur !== a || calmNow()) return;
        const pic = a.querySelector(".p") as HTMLElement, v = document.createElement("video");
        vid = v; v.className = "pc__vid"; v.muted = true; v.playsInline = true; v.preload = "auto";
        v.setAttribute("disablepictureinpicture", ""); v.setAttribute("aria-hidden", "true"); v.src = src;
        pic.append(v);
        v.addEventListener("playing", () => {
          if (v !== vid) return;
          v.classList.add("on");
          pic.insertAdjacentHTML("beforeend", '<span class="sl__prog" aria-hidden="true"><i></i></span>');
          const bar = pic.querySelector(".sl__prog i") as HTMLElement;
          const tick = () => { if (v !== vid) return; if (v.duration) bar.style.transform = `scaleX(${Math.min(1, v.currentTime / v.duration)})`; requestAnimationFrame(tick); };
          tick();
        }, { once: true });
        v.play().catch(() => {});
      }, 300);
    };
    const r = this.root;
    const over = (e: PointerEvent) => { const a = (e.target as Element).closest<HTMLElement>(".sl"); if (a && e.pointerType === "mouse" && fine.matches) start(a); };
    const out = (e: PointerEvent) => { if (cur && (e.target as Element).closest(".sl") === cur && !cur.contains(e.relatedTarget as Node) && !cur.matches(":focus-visible")) stop(); };
    const fin = (e: FocusEvent) => { const a = (e.target as Element).closest<HTMLElement>(".sl"); if (a && a.matches(":focus-visible")) start(a); else if (cur) stop(); };
    const fout = (e: FocusEvent) => { if (cur && e.target === cur && !cur.matches(":hover")) stop(); };
    const motion = (e: Event) => { if (!(e as CustomEvent<{ on: boolean }>).detail.on) stop(); };
    r.addEventListener("pointerover", over); r.addEventListener("pointerout", out); r.addEventListener("focusin", fin); r.addEventListener("focusout", fout);
    addEventListener("nest:motion", motion);
    this.off.push(() => { r.removeEventListener("pointerover", over); r.removeEventListener("pointerout", out); r.removeEventListener("focusin", fin); r.removeEventListener("focusout", fout); removeEventListener("nest:motion", motion); });
    this.sideStop = stop;
  }

  wire(t: () => T, push: (p: string) => void) {
    this.side();
    const click = (e: MouseEvent) => {
      const el = e.target as Element;
      const go = el.closest<HTMLAnchorElement>("a.tmn[data-go]");
      if (go) {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault(); push(go.dataset.go!); return;
      }
      const b = el.closest<HTMLElement>("[data-act], .cp");
      if (!b) return;
      if (b.matches(".cp")) {
        const label = b.querySelector("span")!;
        const done = () => { label.textContent = t()("Copied"); setTimeout(() => { if (b.isConnected) label.textContent = t()("Copy"); }, 1600); };
        (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.v!) : Promise.reject()).then(done, done);
        return;
      }
      if (b.dataset.act === "allups") { this.root.querySelectorAll<HTMLElement>(".ups li").forEach((li) => (li.hidden = false)); b.remove(); }
    };
    this.root.addEventListener("click", click);
    this.off.push(() => this.root.removeEventListener("click", click));
  }

  stop() { this.preview?.stop(); this.sideStop?.(); }
  destroy() { this.stop(); this.preview = null; this.off.forEach((f) => f()); this.off = []; }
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
      title.current = `${w.name} · Hamster Nest`;
      document.title = title.current;
      const ups = part === "updates" && document.getElementById("updates");
      scrollTo({ top: ups ? ups.getBoundingClientRect().top + scrollY - 72 : 0, behavior: "auto" });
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

  return <div id="proj" ref={ref} />;
}
