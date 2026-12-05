import { workOf } from "./feed";
import { D, motionOn } from "./motion";
import type { Work } from "./data/works";
import { SampleDetails } from "./data/details";
import { currentLang, translate } from "./i18n";
import { esc, th } from "./card-html";

const $ = <E extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<E & Element>(s) as E | null;

const BEAT = 300, GRACE = 100, MIN_W = 220, MAX_W = 320, MOVE = 4, LIFT = 4, PLATE = 8;

const dayOf = (iso: string, lang: string) => new Date(iso).toLocaleDateString(lang === "th" ? "th-TH" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const popHtml = (w: Work) => {
  const lang = currentLang();
  const t = (s: string) => translate(s, lang);
  const names = [...new Set(new SampleDetails(w).team().map(([n]) => n))];
  const upd = w.update.what ? `<div><dt>${esc(t("Latest update"))}</dt><dd${th(w.update.what)}>${esc(t(w.update.what))}</dd></div>` : "";
  const crew = names.some((n) => n !== w.maker) ? `<div><dt>${esc(t("Team"))}</dt><dd>${names.map((n) => esc(n)).join(" · ")}</dd></div>` : "";
  const dl = upd || crew ? `<dl>${upd}${crew}</dl>` : "";
  return `<p class="hp__name"${th(w.name)}>${esc(w.name)}</p><p class="hp__when"${th(t("Uploaded"))}>${esc(t("Uploaded"))} <time datetime="${esc(w.posted)}">${esc(dayOf(w.posted, lang))}</time></p><p class="hp__genre"${th(w.genre)}>${esc(t(w.genre))}</p><p class="hp__blurb"${th(w.blurb)}>${esc(t(w.blurb))}</p>${dl}`;
};

export function wireCards(grid: HTMLElement) {
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const still = () => !motionOn();
  const rich = () => fine.matches && innerWidth >= 600;
  const popOn = () => fine.matches && innerWidth >= 900;
  let cur: HTMLElement | null = null, how = "", t1 = 0, vid: HTMLVideoElement | null = null, drag: HTMLElement | null = null;
  let pop: { el: HTMLElement; card: HTMLElement; see: boolean } | null = null;
  let from = "left", hushed: HTMLElement | null = null, grace = 0, st = 0, waitMove = false;
  let mx = -1, my = -1, wx = 0, wy = 0, vx = 0, lt = 0;
  const ac = new AbortController(), sig = { signal: ac.signal };
  const outs = new WeakMap<HTMLElement, number>();

  const later = (fn: () => void) => { if (still()) { fn(); return 0; } return window.setTimeout(fn, D.short); };
  const stopVid = () => {
    clearTimeout(t1);
    const v = vid, pr = cur ? $(".pc__prog", cur) : null;
    vid = null;
    cur?.classList.remove("v-play");
    v?.classList.remove("on");
    pr?.classList.remove("on");
    later(() => {
      if (v) { v.pause(); v.removeAttribute("src"); v.load(); v.remove(); }
      pr?.remove();
    });
  };
  const plateOff = (c: HTMLElement) => {
    c.classList.remove("s-hl");
    c.classList.add("s-out");
    clearTimeout(outs.get(c));
    outs.set(c, later(() => c.classList.remove("s-out")));
  };
  const closePop = (p = pop) => {
    if (!p) return;
    if (p === pop) pop = null;
    p.el.classList.add("out");
    later(() => p.el.remove());
  };
  const hide = () => {
    clearTimeout(grace);
    const c = cur;
    stopVid(); cur = null; how = "";
    closePop();
    if (c) plateOff(c);
  };
  const covers = (p: { el: HTMLElement }, c: HTMLElement) => {
    const a = p.el.getBoundingClientRect(), b = c.getBoundingClientRect();
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  };
  const startVid = (c: HTMLElement, w: Work) => {
    const pic = $(".pc__pic", c); if (!pic || !w.video || still()) return;
    const v = document.createElement("video");
    vid = v;
    v.className = "pc__vid"; v.muted = true; v.playsInline = true; v.preload = "auto";
    v.setAttribute("disablepictureinpicture", ""); v.setAttribute("aria-hidden", "true"); v.src = w.video;
    (pic.firstElementChild || pic).after(v);
    const tick = () => {
      if (v !== vid) return;
      const pr = $(".pc__prog", pic); if (pr && v.duration) pr.style.setProperty("--p", String(Math.min(1, v.currentTime / v.duration)));
      requestAnimationFrame(tick);
    };
    v.addEventListener("playing", () => {
      if (v !== vid) return;
      v.classList.add("on"); c.classList.add("v-play");
      $(".pc__prog", pic)?.remove();
      pic.insertAdjacentHTML("beforeend", '<span class="pc__prog" aria-hidden="true"><i></i><b></b></span>');
      const pr = $(".pc__prog", pic)!;
      void pr.offsetWidth;
      pr.classList.add("on");
      tick();
    }, { once: true });
    v.play().catch(() => {});
  };
  const live = () => (cur && vid && cur.classList.contains("v-play") ? vid : null);
  const toggle = () => { const v = live(); if (!v) return; if (v.paused || v.ended) v.play().catch(() => {}); else v.pause(); };
  const seekTo = (v: HTMLVideoElement, s: number) => { if (v.duration) v.currentTime = Math.max(0, Math.min(v.duration - 0.05, s)); };
  const seekAt = (pr: HTMLElement, x: number) => { const v = live(), b = pr.getBoundingClientRect(); if (v && b.width) seekTo(v, ((x - b.left) / b.width) * v.duration); };

  const chipBottom = () => (document.querySelector(".chips") as HTMLElement | null)?.getBoundingClientRect().bottom ?? 0;
  const fit = (el: HTMLElement, max: number) => {
    const over = el.offsetHeight - max;
    const b = el.querySelector<HTMLElement>(".hp__blurb");
    if (over <= 0 || !b) return;
    const lh = parseFloat(getComputedStyle(b).lineHeight);
    b.style.setProperty("-webkit-line-clamp", String(Math.max(2, Math.floor((b.offsetHeight - over) / lh))));
  };
  const openPop = (c: HTMLElement, w: Work) => {
    if (!popOn() || hushed === c || (pop && pop.card === c)) return;
    const gs = getComputedStyle(grid), gap = parseFloat(gs.columnGap) || 16;
    const cols = gs.gridTemplateColumns.split(" ").length;
    const cw = c.offsetWidth, col = Math.round(c.offsetLeft / (cw + gap));
    const roomL = col > 0, roomR = col < cols - 1;
    if (cw < MIN_W || (!roomL && !roomR)) { closePop(); return; }
    const side = from === "left" ? (roomL ? "left" : "right") : (roomR ? "right" : "left");
    const see = how === "key" || side !== from;
    const el = document.createElement("div");
    el.className = see ? "hp see" : "hp";
    el.dataset.side = side;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = popHtml(w);
    el.style.maxWidth = `${Math.min(cw, MAX_W)}px`;
    grid.append(el);
    fit(el, innerHeight - chipBottom() - 16);
    el.style.left = `${side === "left" ? c.offsetLeft - gap - el.offsetWidth : c.offsetLeft + cw + gap}px`;
    const r = c.getBoundingClientRect(), h = el.offsetHeight, lift = still() ? 0 : LIFT;
    const up = r.top - PLATE - lift + h > innerHeight && r.bottom + PLATE - lift <= innerHeight;
    el.style.top = `${up ? c.offsetTop + c.offsetHeight + PLATE - lift - h : c.offsetTop - PLATE - lift}px`;
    const old = pop;
    pop = { el, card: c, see };
    closePop(old);
  };
  const fire = (c: HTMLElement) => {
    if (c !== cur) return;
    const w = workOf(c.dataset.id);
    if (!w) return;
    if (!vid) startVid(c, w);
    if (!(how === "mouse" && waitMove)) openPop(c, w);
  };
  const start = (c: HTMLElement, mode: string, dx = 0) => {
    clearTimeout(grace);
    if (c === cur) return;
    const w = workOf(c.dataset.id); if (!w) return;
    stopVid();
    if (cur) plateOff(cur);
    if (pop && pop.card !== c && (pop.see || covers(pop, c))) closePop();
    cur = c; how = mode; hushed = null;
    from = mode === "mouse" && dx < -2 ? "right" : "left";
    c.classList.remove("s-out");
    if (mode === "mouse") c.classList.add("s-hl");
    t1 = window.setTimeout(() => fire(c), BEAT);
  };

  grid.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse" || !rich() || st) return;
    const target = e.target as Element;
    if (pop && pop.el.contains(target)) { if (pop.card !== cur) start(pop.card, "mouse"); else clearTimeout(grace); return; }
    const c = target.closest<HTMLElement>(".pc");
    if (c && grid.contains(c) && !c.classList.contains("pc--sk")) start(c, "mouse", mx < 0 || e.timeStamp - lt > 100 ? 0 : vx);
  }, sig);
  grid.addEventListener("pointerout", (e) => {
    if (e.pointerType !== "mouse" || how !== "mouse") return;
    const to = e.relatedTarget as Element | null;
    if (to && grid.contains(to) && (to.closest(".pc") || (pop && pop.el.contains(to)))) return;
    clearTimeout(grace);
    if (pop) grace = window.setTimeout(hide, GRACE); else hide();
  }, sig);
  grid.addEventListener("focusin", (e) => {
    const target = e.target as Element;
    const l = target.closest(".pc__link");
    if (!l || !rich() || !l.matches(":focus-visible")) { if (cur && !cur.contains(target)) hide(); return; }
    start(l.closest<HTMLElement>(".pc")!, "key");
  }, sig);
  grid.addEventListener("pointerdown", (e) => {
    const pr = (e.target as Element).closest<HTMLElement>(".pc__prog"); if (!pr || !cur || !cur.contains(pr) || !live() || e.button !== 0) return;
    e.preventDefault(); drag = pr; pr.classList.add("drag"); pr.setPointerCapture(e.pointerId); seekAt(pr, e.clientX);
  }, sig);
  grid.addEventListener("pointermove", (e) => { if (drag) seekAt(drag, e.clientX); }, sig);
  const endDrag = () => { if (drag) { drag.classList.remove("drag"); drag = null; } };
  grid.addEventListener("pointerup", endDrag, sig);
  grid.addEventListener("pointercancel", endDrag, sig);
  grid.addEventListener("click", (e) => {
    if ((e.target as Element).closest(".pc__prog")) e.preventDefault();
  }, sig);
  grid.addEventListener("keydown", (e) => {
    const l = (e.target as Element).closest(".pc__link"), v = live(); if (!l || !v || !cur!.contains(l) || e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k === " " || k === "k") { e.preventDefault(); toggle(); }
    else if (k === "arrowleft" || k === "arrowright") { e.preventDefault(); seekTo(v, v.currentTime + (k === "arrowleft" ? -5 : 5)); }
  }, sig);
  grid.addEventListener("focusout", (e) => { if (cur && how === "key" && !cur.contains(e.relatedTarget as Node | null)) hide(); }, sig);

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    vx = mx < 0 || e.timeStamp - lt > 100 ? 0 : vx * 0.6 + e.clientX - mx;
    lt = e.timeStamp; mx = e.clientX; my = e.clientY;
    if (waitMove && (Math.abs(mx - wx) >= MOVE || Math.abs(my - wy) >= MOVE)) {
      waitMove = false;
      if (cur && how === "mouse" && !pop && hushed !== cur) { const c = cur; clearTimeout(t1); t1 = window.setTimeout(() => fire(c), BEAT); }
    }
  }, { passive: true, signal: ac.signal });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) mx = my = -1; }, sig);
  const under = () => {
    st = 0;
    if (how === "key" || drag) return;
    const el = mx < 0 || !rich() ? null : document.elementFromPoint(mx, my);
    const c = el?.closest<HTMLElement>(".pc") ?? null;
    if (c && grid.contains(c) && !c.classList.contains("pc--sk")) start(c, "mouse");
    else if (how === "mouse") hide();
  };
  addEventListener("scroll", () => {
    if (drag) return;
    if (how === "mouse") closePop();
    waitMove = true; wx = mx; wy = my;
    clearTimeout(st);
    st = window.setTimeout(under, D.short);
  }, { passive: true, signal: ac.signal });
  addEventListener("resize", hide, sig);
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !cur) return;
    hushed = cur;
    stopVid();
    closePop();
  }, sig);
  addEventListener("nest:motion", (e) => { if (!(e as CustomEvent<{ on: boolean }>).detail.on) stopVid(); }, sig);
  addEventListener("pageshow", (e) => { if (e.persisted) hide(); }, sig);
  const langs = new MutationObserver(() => hide());
  langs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  return { hide, destroy: () => { hide(); clearTimeout(st); clearTimeout(grace); langs.disconnect(); ac.abort(); } };
}
