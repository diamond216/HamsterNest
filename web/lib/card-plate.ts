import { workOf } from "./feed";
import { D, motionOn } from "./motion";
import type { Work } from "./data/works";
import { currentLang, translate } from "./i18n";
import { esc, th } from "./card-html";

const $ = <E extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<E & Element>(s) as E | null;

const BEAT = 300, GRACE = 150, MOVE = 4, LIFT = 4, PLATE = 8;

const drawerHtml = (w: Work) => {
  const t = (s: string) => translate(s, currentLang());
  const p = (cls: string, s: string, raw = false) => `<p class="${cls}"${th(raw ? s : t(s))}>${raw ? s : esc(t(s))}</p>`;
  return p("bl", w.blurb) + p("fx", w.genre) + p("lu", `<i></i>${esc(t("Latest update"))}`, true) + p("ut", w.update.what);
};

export function wireCards(grid: HTMLElement) {
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const still = () => !motionOn();
  const rich = () => fine.matches && innerWidth >= 600;
  let cur: HTMLElement | null = null, how = "", t1 = 0, vid: HTMLVideoElement | null = null, drag: HTMLElement | null = null;
  let hushed: HTMLElement | null = null, grace = 0, st = 0, waitMove = false, reopen: HTMLElement | null = null;
  let mx = -1, my = -1, wx = 0, wy = 0;
  const ac = new AbortController(), sig = { signal: ac.signal };
  const outs = new WeakMap<HTMLElement, number>();
  const settles = new WeakMap<HTMLElement, number>();

  const later = (fn: () => void, ms = D.short) => { if (still()) { fn(); return 0; } return window.setTimeout(fn, ms); };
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
  const settle = (c: HTMLElement, dropPlate = false) => {
    clearTimeout(settles.get(c));
    settles.set(c, later(() => {
      if (c.classList.contains("s-open")) return;
      c.classList.remove("s-closing", "s-up");
      const m = $(".pc__more", c); if (m) m.innerHTML = "";
      if (dropPlate && c !== cur) plateOff(c);
    }, D.medium));
  };
  const shut = (c = cur, dropPlate = false) => {
    if (!c) return false;
    const wasOpen = c.classList.contains("s-open");
    if (!wasOpen) {
      if (c.classList.contains("s-closing")) {
        if (dropPlate) settle(c, true);
        return true;
      }
      return false;
    }
    c.classList.remove("s-open");
    if (!still()) {
      c.classList.add("s-closing");
      settle(c, dropPlate);
    } else {
      c.classList.remove("s-closing", "s-up");
      const m = $(".pc__more", c); if (m) m.innerHTML = "";
      if (dropPlate && c !== cur) plateOff(c);
    }
    return true;
  };
  const hide = () => {
    clearTimeout(grace);
    const c = cur;
    stopVid(); cur = null; how = "";
    if (!c) return;
    if (!shut(c, true)) plateOff(c);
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

  const edge = () => {
    let top = 0;
    for (const q of [".tb", ".tabs2"]) {
      const e = $(q);
      if (!e || getComputedStyle(e).display === "none") continue;
      const r = e.getBoundingClientRect();
      if (r.height > 0) top = Math.max(top, r.bottom);
    }
    const chips = $(".chips");
    if (chips && getComputedStyle(chips).display !== "none" && !document.body.classList.contains("chips-away")) {
      const r = chips.getBoundingClientRect();
      const cs = getComputedStyle(chips);
      const stickyTop = parseFloat(cs.top);
      const stuck = r.height > 0 && Number.isFinite(stickyTop) && Math.abs(r.top - stickyTop) <= 2;
      if (stuck) top = Math.max(top, r.bottom);
    }
    return top;
  };
  const place = (c: HTMLElement) => {
    const r = c.getBoundingClientRect(), h = ($(".pc__mc", c)?.offsetHeight || 0) + PLATE;
    const lift = still() ? 0 : LIFT;
    const downBottom = r.bottom + PLATE - lift + h;
    const upTop = r.top - PLATE - lift - h;
    const ceil = edge() + 6;
    const overDown = downBottom - innerHeight;
    const overUp = ceil - upTop;
    c.classList.toggle("s-up", overDown > 0 && (overUp <= 0 || overUp < overDown));
  };
  const openDrawer = (c: HTMLElement, w: Work) => {
    if (hushed === c) return;
    const more = $(".pc__more", c); if (!more) return;
    clearTimeout(settles.get(c));
    c.classList.remove("s-closing");
    more.innerHTML = `<span class="pc__mw"><span class="pc__mc">${drawerHtml(w)}</span></span>`;
    c.style.setProperty("--ch", `${c.offsetHeight + 16}px`);
    place(c);
    const mc = $(".pc__mc", c);
    if (mc) { mc.style.transition = "none"; void mc.offsetWidth; mc.style.transition = ""; }
    c.classList.add("s-open");
  };
  const fire = (c: HTMLElement) => {
    if (c !== cur) return;
    const w = workOf(c.dataset.id);
    if (!w) return;
    if (!vid) startVid(c, w);
    if (!(how === "mouse" && waitMove)) openDrawer(c, w);
  };
  const start = (c: HTMLElement, mode: string) => {
    clearTimeout(grace);
    if (c === cur) return;
    const w = workOf(c.dataset.id); if (!w) return;
    stopVid();
    const prev = cur;
    cur = c; how = mode; hushed = null;
    if (prev && !shut(prev, true)) plateOff(prev);
    clearTimeout(outs.get(c));
    c.classList.remove("s-out");
    if (mode === "mouse") c.classList.add("s-hl");
    t1 = window.setTimeout(() => fire(c), BEAT);
  };

  grid.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse" || !rich() || st) return;
    const target = e.target as Element;
    const c = target.closest<HTMLElement>(".pc");
    if (c && grid.contains(c) && !c.classList.contains("pc--sk")) start(c, "mouse");
  }, sig);
  grid.addEventListener("pointerout", (e) => {
    if (e.pointerType !== "mouse" || how !== "mouse") return;
    const to = e.relatedTarget as Element | null;
    if (to && grid.contains(to) && to.closest(".pc")) return;
    clearTimeout(grace);
    if (cur?.classList.contains("s-open")) grace = window.setTimeout(hide, GRACE); else hide();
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
    const el = e.target as Element;
    if (el.closest(".pc__prog")) { e.preventDefault(); return; }
    const m = el.closest(".pc__more");
    if (m) $<HTMLAnchorElement>(".pc__link", m.closest(".pc")!)?.click();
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
    mx = e.clientX; my = e.clientY;
    if (waitMove && (Math.abs(mx - wx) >= MOVE || Math.abs(my - wy) >= MOVE)) {
      waitMove = false;
      if (cur && how === "mouse" && !cur.classList.contains("s-open") && hushed !== cur) {
        const c = cur; clearTimeout(t1); t1 = window.setTimeout(() => fire(c), BEAT);
      }
    }
  }, { passive: true, signal: ac.signal });
  document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) mx = my = -1; }, sig);
  const under = () => {
    st = 0;
    const back = reopen; reopen = null;
    if (how === "key" || drag) return;
    const el = mx < 0 || !rich() ? null : document.elementFromPoint(mx, my);
    const c = el?.closest<HTMLElement>(".pc") ?? null;
    if (c && c === back && c === cur && how === "mouse" && !c.classList.contains("s-open")) {
      waitMove = false; clearTimeout(t1);
      t1 = window.setTimeout(() => fire(c), BEAT);
    } else if (c && grid.contains(c) && !c.classList.contains("pc--sk")) {
      start(c, "mouse");
      if (c === cur && c.classList.contains("s-open")) place(c);
    } else if (how === "mouse") hide();
  };
  addEventListener("scroll", () => {
    if (drag) return;
    if (how === "mouse") { if (cur?.classList.contains("s-open") && !reopen) reopen = cur; shut(); }
    else if (cur?.classList.contains("s-open")) place(cur);
    waitMove = true; wx = mx; wy = my;
    clearTimeout(st);
    st = window.setTimeout(under, D.short);
  }, { passive: true, signal: ac.signal });
  addEventListener("resize", hide, sig);
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !cur) return;
    hushed = cur;
    stopVid();
    shut();
  }, sig);
  addEventListener("nest:motion", (e) => { if (!(e as CustomEvent<{ on: boolean }>).detail.on) stopVid(); }, sig);
  addEventListener("pageshow", (e) => { if (e.persisted) hide(); }, sig);
  const langs = new MutationObserver(() => hide());
  langs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  return { hide, destroy: () => { hide(); clearTimeout(st); clearTimeout(grace); langs.disconnect(); ac.abort(); } };
}
