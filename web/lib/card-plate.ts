import { workOf } from "./feed";
import { D, motionOn } from "./motion";
import type { Work } from "./data/works";

const $ = <E extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<E & Element>(s) as E | null;
const esc = (s: string) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

export function wireCards(grid: HTMLElement, t: () => (s: string) => string) {
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const still = () => !motionOn();
  const rich = () => fine.matches && innerWidth >= 600;
  let cur: HTMLElement | null = null, how = "", t1 = 0, t2 = 0, vid: HTMLVideoElement | null = null, drag: HTMLElement | null = null;
  const ac = new AbortController(), sig = { signal: ac.signal };

  const stopVid = () => {
    clearTimeout(t1);
    if (vid) { vid.pause(); vid.removeAttribute("src"); vid.load(); vid.remove(); vid = null; }
    if (cur) { cur.classList.remove("v-play"); $(".pc__prog", cur)?.remove(); }
  };
  const later = (fn: () => void) => { if (still()) fn(); else window.setTimeout(fn, D.short); };
  const settle = (c: HTMLElement) => later(() => {
    if (c.classList.contains("s-open")) return;
    c.classList.remove("s-up");
    const m = $(".pc__more", c); if (m) m.innerHTML = "";
  });
  const shut = () => {
    clearTimeout(t2); stopVid();
    if (!cur) return;
    cur.classList.remove("s-open");
    settle(cur);
  };
  const hide = () => {
    const c = cur, was = !!c?.classList.contains("s-open");
    shut(); cur = null; how = "";
    if (!c) return;
    const off = () => { if (c !== cur) c.classList.remove("s-hl"); };
    if (was) later(off); else off();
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
      if (!$(".pc__prog", pic)) pic.insertAdjacentHTML("beforeend", '<span class="pc__prog" aria-hidden="true"><i></i><b></b></span>');
      tick();
    }, { once: true });
    v.play().catch(() => {});
  };
  const edge = () => Math.max(0, ...[".tb", ".tabs2", ".chips"].map((q) => { const e = $(q); return e && e.offsetParent !== null ? e.getBoundingClientRect().bottom : 0; }));
  const place = (c: HTMLElement) => {
    const r = c.getBoundingClientRect(), h = ($(".pc__mc", c)?.offsetHeight || 0) + 8;
    c.classList.toggle("s-up", r.bottom + h > innerHeight && r.top - h >= edge() + 6);
  };
  const open = (c: HTMLElement, w: Work) => {
    const more = $(".pc__more", c); if (!more) return;
    const tr = t(), th = document.documentElement.lang === "th";
    const p = (cls: string, s: string, raw = false) => `<p class="${cls}"${th && /[฀-๿]/.test(tr(s)) ? ' lang="th"' : ""}>${raw ? s : esc(tr(s))}</p>`;
    more.innerHTML = `<span class="pc__mw"><span class="pc__mc">${p("bl", w.blurb) + p("fx", w.genre) + p("lu", `<i></i>${esc(tr("Latest update"))}`, true) + p("ut", w.update.what)}</span></span>`;
    c.style.setProperty("--ch", `${c.offsetHeight + 16}px`);
    place(c);
    const mc = $(".pc__mc", c);
    if (mc) { mc.style.transition = "none"; void mc.offsetWidth; mc.style.transition = ""; }
    c.classList.add("s-open");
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
    const cw = c.offsetWidth, ch = c.offsetHeight;
    if (cw && ch) { c.style.setProperty("--sx", String(cw / (cw + 16))); c.style.setProperty("--sy", String(ch / (ch + 16))); }
    if (mode === "mouse") c.classList.add("s-hl");
    t1 = window.setTimeout(() => { if (cur === c) startVid(c, w); }, 300);
    t2 = window.setTimeout(() => { if (cur === c) open(c, w); }, 500);
  };
  const card = (e: Event) => (e.target as Element | null)?.closest?.<HTMLElement>(".pc") || null;

  grid.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse" || !rich()) return;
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
    const el = e.target as Element;
    if (el.closest(".pc__prog")) { e.preventDefault(); return; }
    const m = el.closest(".pc__more"); if (m) $<HTMLAnchorElement>(".pc__link", m.closest(".pc")!)?.click();
  }, sig);
  grid.addEventListener("keydown", (e) => {
    const l = (e.target as Element).closest(".pc__link"), v = live(); if (!l || !v || !cur!.contains(l) || e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k === " " || k === "k") { e.preventDefault(); toggle(); }
    else if (k === "arrowleft" || k === "arrowright") { e.preventDefault(); seekTo(v, v.currentTime + (k === "arrowleft" ? -5 : 5)); }
  }, sig);
  grid.addEventListener("focusout", (e) => { if (cur && how === "key" && !cur.contains(e.relatedTarget as Node | null)) hide(); }, sig);

  let px = -1, py = -1, sf = 0;
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { px = e.clientX; py = e.clientY; } }, { passive: true, signal: ac.signal });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) px = py = -1; }, sig);
  const under = () => {
    sf = 0;
    const el = px < 0 || !rich() ? null : document.elementFromPoint(px, py), c = el?.closest<HTMLElement>(".pc");
    if (c && grid.contains(c) && !c.classList.contains("pc--sk")) { start(c, "mouse"); if (c === cur && c.classList.contains("s-open")) place(c); }
    else if (how === "mouse") hide();
  };
  addEventListener("scroll", () => {
    if (drag) return;
    if (how !== "key") { if (!sf) sf = requestAnimationFrame(under); }
    else if (cur?.classList.contains("s-open")) place(cur);
  }, { passive: true, signal: ac.signal });
  addEventListener("resize", hide, sig);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && cur) shut(); }, sig);
  addEventListener("nest:motion", (e) => { if (!(e as CustomEvent<{ on: boolean }>).detail.on) stopVid(); }, sig);
  addEventListener("pageshow", (e) => { if (e.persisted) hide(); }, sig);

  return { hide, destroy: () => { hide(); cancelAnimationFrame(sf); ac.abort(); } };
}
