import { workOf } from "./feed";
import { D, motionOn } from "./motion";
import type { Work } from "./data/works";
import { currentLang, translate } from "./i18n";
import { esc, th } from "./card-html";

const $ = <E extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<E & Element>(s) as E | null;

const BEAT = 300, GRACE = 150, MIN_W = 220, MOVE = 4, LIFT = 4, PLATE = 8, GAP = 8, POP_W = 288;
const TAB = 14, ARW = 12, CR = 12;

const popTop = () => Math.max(0, ...[".tb", ".chips"].map((s) => $(s)?.getBoundingClientRect().bottom ?? 0)) + GAP;

const outline = (h: number, ay: number) => {
  const x0 = 0.5, xr = POP_W - 0.5, xt = POP_W + ARW - 0.5, y0 = 0.5, y1 = h - 0.5, b = ARW;
  return `M${x0 + CR} ${y0}H${xr - CR}A${CR} ${CR} 0 0 1 ${xr} ${y0 + CR}V${ay - b}L${xt} ${ay}L${xr} ${ay + b}V${y1 - CR}A${CR} ${CR} 0 0 1 ${xr - CR} ${y1}H${x0 + CR}A${CR} ${CR} 0 0 1 ${x0} ${y1 - CR}V${y0 + CR}A${CR} ${CR} 0 0 1 ${x0 + CR} ${y0}Z`;
};

const popHtml = (w: Work) => {
  const t = (s: string) => translate(s, currentLang());
  const frame = (n: number) => {
    const label = t(`Sample picture ${n}`);
    return `<div class="hp__pic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5.2-5.2a1 1 0 0 0-1.4 0L6 20"/></svg><span${th(label)}>${esc(label)}</span></div>`;
  };
  return `<p class="hp__name"${th(w.name)}>${esc(w.name)}</p><p class="hp__blurb"${th(w.blurb)}>${esc(t(w.blurb))}</p>${frame(1)}${frame(2)}<svg class="hp__edge" aria-hidden="true"><path/></svg>`;
};

export function wireCards(grid: HTMLElement) {
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const still = () => !motionOn();
  const rich = () => fine.matches && innerWidth >= 600;
  const popOn = () => fine.matches && innerWidth >= 900;
  let cur: HTMLElement | null = null, how = "", t1 = 0, vid: HTMLVideoElement | null = null, drag: HTMLElement | null = null;
  let pop: { el: HTMLElement; card: HTMLElement; see: boolean } | null = null;
  let from = "left", hushed: HTMLElement | null = null, grace = 0, st = 0, waitMove = false, reopen: HTMLElement | null = null;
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

  const openPop = (c: HTMLElement, w: Work) => {
    if (!popOn() || hushed === c || (pop && pop.card === c)) return;
    const gs = getComputedStyle(grid), gap = parseFloat(gs.columnGap) || 16;
    const cw = c.offsetWidth, x = c.offsetLeft;
    if (cw < MIN_W) { closePop(); return; }
    const pref = from === "left" ? "left" : "right", alt = pref === "left" ? "right" : "left";
    const fits = (s: string) => (s === "left" ? x - gap - POP_W >= 0 : x + cw + gap + POP_W <= grid.clientWidth);
    const side = fits(pref) ? pref : fits(alt) ? alt : "";
    if (!side) { closePop(); return; }
    const see = how === "key" || side !== from;
    const el = document.createElement("div");
    el.className = see ? "hp see" : "hp";
    el.dataset.side = side;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = popHtml(w);
    grid.append(el);
    el.style.left = `${side === "left" ? x - gap - POP_W : x + cw + gap - TAB}px`;
    const lo = popTop(), hi = innerHeight - GAP, h = el.offsetHeight;
    const r = c.getBoundingClientRect(), lift = still() ? 0 : LIFT;
    const up = r.top - PLATE - lift + h > innerHeight && r.bottom + PLATE - lift <= innerHeight;
    const raw = up ? r.bottom + PLATE - lift - h : r.top - PLATE - lift;
    const top = Math.max(lo, Math.min(raw, hi - h));
    el.style.top = `${top - grid.getBoundingClientRect().top}px`;
    const ay = Math.max(2 * ARW, Math.min(r.top + r.height / 2 - top, h - 2 * ARW));
    const d = outline(h, ay), tf = side === "right" ? `matrix(-1 0 0 1 ${POP_W + TAB} 0)` : "";
    el.querySelector(".hp__edge path")?.setAttribute("d", d);
    el.querySelector(".hp__edge path")?.setAttribute("transform", tf);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${POP_W + TAB}" height="${h}"><path transform="${tf}" d="${d}" fill="#000" stroke="#000" stroke-width="2"/></svg>`;
    const m = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    el.style.setProperty("mask-image", m);
    el.style.setProperty("-webkit-mask-image", m);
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
    const c = target.closest<HTMLElement>(".pc");
    if (c && grid.contains(c) && !c.classList.contains("pc--sk")) start(c, "mouse", mx < 0 || e.timeStamp - lt > 100 ? 0 : vx);
  }, sig);
  grid.addEventListener("pointerout", (e) => {
    if (e.pointerType !== "mouse" || how !== "mouse") return;
    const to = e.relatedTarget as Element | null;
    if (to && grid.contains(to) && to.closest(".pc")) return;
    clearTimeout(grace);
    if (pop) grace = window.setTimeout(hide, GRACE); else hide();
  }, sig);
  grid.addEventListener("pointerover", (e) => {
    if (pop && pop.el.contains(e.target as Node)) clearTimeout(grace);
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
    const back = reopen; reopen = null;
    if (how === "key" || drag) return;
    const el = mx < 0 || !rich() ? null : document.elementFromPoint(mx, my);
    const c = el?.closest<HTMLElement>(".pc") ?? null;
    if (c && c === back && c === cur && how === "mouse" && !pop) {
      waitMove = false; clearTimeout(t1);
      t1 = window.setTimeout(() => fire(c), BEAT);
    } else if (c && grid.contains(c) && !c.classList.contains("pc--sk")) start(c, "mouse");
    else if (how === "mouse") hide();
  };
  addEventListener("scroll", () => {
    if (drag) return;
    if (how === "mouse") { if (pop && !reopen) reopen = pop.card; closePop(); }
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
