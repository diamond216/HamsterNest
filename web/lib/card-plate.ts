import { workOf } from "./feed";
import { D, motionOn } from "./motion";
import type { Work } from "./data/works";

const $ = <E extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<E & Element>(s) as E | null;

export function wireCards(grid: HTMLElement) {
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const still = () => !motionOn();
  const rich = () => fine.matches && innerWidth >= 600;
  let cur: HTMLElement | null = null, how = "", t1 = 0, vid: HTMLVideoElement | null = null, drag: HTMLElement | null = null;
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
  const hide = () => {
    const c = cur;
    stopVid(); cur = null; how = "";
    if (!c) return;
    c.classList.remove("s-hl");
    c.classList.add("s-out");
    clearTimeout(outs.get(c));
    outs.set(c, later(() => c.classList.remove("s-out")));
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
  const start = (c: HTMLElement, mode: string) => {
    if (c === cur) return;
    hide();
    const w = workOf(c.dataset.id); if (!w) return;
    cur = c; how = mode;
    c.classList.remove("s-out");
    if (mode === "mouse") c.classList.add("s-hl");
    t1 = window.setTimeout(() => { if (cur === c) startVid(c, w); }, 300);
  };
  const card = (e: Event) => (e.target as Element | null)?.closest?.<HTMLElement>(".pc") || null;

  grid.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse" || !rich() || st) return;
    const c = card(e); if (c && grid.contains(c) && !c.classList.contains("pc--sk")) start(c, "mouse");
  }, sig);
  grid.addEventListener("pointerout", (e) => { const c = card(e); if (c && c === cur && how === "mouse" && !c.contains(e.relatedTarget as Node | null)) hide(); }, sig);
  grid.addEventListener("focusin", (e) => {
    const l = (e.target as Element).closest(".pc__link");
    if (!l || !rich() || !l.matches(":focus-visible")) { if (cur && !cur.contains(e.target as Node)) hide(); return; }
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

  let px = -1, py = -1, st = 0;
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { px = e.clientX; py = e.clientY; } }, { passive: true, signal: ac.signal });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) px = py = -1; }, sig);
  const under = () => {
    st = 0;
    if (how === "key" || drag) return;
    const el = px < 0 || !rich() ? null : document.elementFromPoint(px, py), c = el?.closest<HTMLElement>(".pc");
    if (c && grid.contains(c) && !c.classList.contains("pc--sk")) start(c, "mouse");
    else if (how === "mouse") hide();
  };
  addEventListener("scroll", () => {
    if (drag) return;
    clearTimeout(st);
    st = window.setTimeout(under, D.short);
  }, { passive: true, signal: ac.signal });
  addEventListener("resize", hide, sig);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && cur) stopVid(); }, sig);
  addEventListener("nest:motion", (e) => { if (!(e as CustomEvent<{ on: boolean }>).detail.on) stopVid(); }, sig);
  addEventListener("pageshow", (e) => { if (e.persisted) hide(); }, sig);

  return { hide, destroy: () => { hide(); clearTimeout(st); ac.abort(); } };
}
