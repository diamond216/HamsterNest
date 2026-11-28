import { motionOn, STAGGER } from "./motion";
import { Nav } from "./back";

const SEL = ".pc:not(.pc--sk),.lc:not(.lc--sk),.desc,.ups,.box,.sl,body[data-page=home] #main .sh";
const WINDOW = 350;

export const reveal = { settle: () => {} };
const MARGIN = 48;

type El = HTMLElement;

export function startReveal(main: El) {
  let place = "";
  let windowEnd = 0;
  let came = false;
  let lastPop = -1e9;
  let seen = new Set<string>();
  const waiting = new Set<El>();
  let batch: El[] = [];
  let raf = 0;

  const keyOf = (el: El) => {
    const id = el.dataset.id || el.getAttribute("href") || el.querySelector("a[href]")?.getAttribute("href");
    if (id) return `${el.className.split(" ")[0]}|${id}`;
    const all = [...main.querySelectorAll<El>(SEL)];
    return `${el.className.split(" ")[0]}#${all.indexOf(el)}`;
  };

  const show = (el: El) => {
    waiting.delete(el);
    io.unobserve(el);
    el.removeAttribute("data-rv");
    el.style.removeProperty("--rv-d");
  };

  const run = (els: El[]) => {
    els.sort((a, b) => { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return ra.top - rb.top || ra.left - rb.left; });
    els.forEach((el, i) => {
      waiting.delete(el);
      io.unobserve(el);
      if (!motionOn()) return show(el);
      el.style.setProperty("--rv-d", `${Math.min(i, 5) * STAGGER}ms`);
      el.dataset.rv = "in";
    });
  };

  const io = new IntersectionObserver((es) => {
    const hit = es.filter((e) => e.isIntersecting && waiting.has(e.target as El)).map((e) => e.target as El);
    if (hit.length) run(hit);
  }, { threshold: 0.1, rootMargin: `0px 0px -${MARGIN}px 0px` });

  const reset = (popped: boolean) => {
    waiting.forEach((el) => { io.unobserve(el); el.removeAttribute("data-rv"); });
    waiting.clear();
    seen = new Set();
    came = popped;
    windowEnd = 0;
  };

  const settle = () => { came = false; windowEnd = performance.now() + WINDOW; };
  reveal.settle = settle;

  const flush = () => {
    raf = 0;
    const here = location.pathname + location.hash;
    if (here !== place) { place = here; reset(Nav.came || performance.now() - lastPop < 1000); }
    if (!windowEnd) windowEnd = performance.now() + WINDOW;
    const inWindow = performance.now() < windowEnd;
    const items = batch.filter((el) => el.isConnected && !el.parentElement?.closest(SEL));
    batch = [];
    const now: El[] = [];
    const vh = innerHeight;
    for (const el of new Set(items)) {
      const k = keyOf(el);
      if (seen.has(k)) continue;
      seen.add(k);
      if (!motionOn() || (inWindow && came)) continue;
      const top = el.getBoundingClientRect().top;
      if (top > vh) { el.dataset.rv = "wait"; waiting.add(el); io.observe(el); }
      else if (!inWindow && top > 0) now.push(el);
    }
    if (now.length) run(now);
  };

  const collect = (n: Node) => {
    if (!(n instanceof HTMLElement)) return;
    if (n.matches(SEL)) batch.push(n);
    n.querySelectorAll<El>(SEL).forEach((x) => batch.push(x));
  };

  const mo = new MutationObserver((rs) => {
    rs.forEach((r) => r.addedNodes.forEach(collect));
    if (batch.length && !raf) raf = requestAnimationFrame(flush);
  });
  mo.observe(main, { childList: true, subtree: true });
  collect(main);
  if (batch.length) raf = requestAnimationFrame(flush);

  let sraf = 0;
  const onScroll = () => {
    if (sraf || !waiting.size) return;
    sraf = requestAnimationFrame(() => {
      sraf = 0;
      waiting.forEach((el) => { if (el.getBoundingClientRect().bottom < 0) show(el); });
    });
  };
  const onFocus = (e: FocusEvent) => {
    const el = (e.target as Element | null)?.closest?.("[data-rv]") as El | null;
    if (el) show(el);
  };
  const onEnd = (e: AnimationEvent) => {
    const el = e.target as El;
    if (e.animationName === "rv-in" && el.dataset.rv === "in") show(el);
  };
  const onPop = () => { lastPop = performance.now(); };
  const onMotion = () => { if (!motionOn()) [...waiting].forEach(show); };

  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("popstate", onPop);
  addEventListener("nest:motion", onMotion);
  main.addEventListener("focusin", onFocus);
  main.addEventListener("animationend", onEnd);

  return {
    stop() {
      reveal.settle = () => {};
      mo.disconnect(); io.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(sraf);
      removeEventListener("scroll", onScroll);
      removeEventListener("popstate", onPop);
      removeEventListener("nest:motion", onMotion);
      main.removeEventListener("focusin", onFocus);
      main.removeEventListener("animationend", onEnd);
    },
  };
}

