import { motionOn } from "./motion";

const NAME = "nest-morph";
const LIFE = 3000;
let armed: { el: HTMLElement; t: number } | null = null;
let timer = 0;

const supported = () => typeof document !== "undefined" && "startViewTransition" in document;

function clear() {
  clearTimeout(timer);
  if (armed) armed.el.style.removeProperty("view-transition-name");
  armed = null;
}

export function watchMorph() {
  const click = (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const tg = e.target as Element | null;
    if (!tg || tg.closest(".pc__prog")) return;
    const card = tg.closest<HTMLElement>("#main .pc:not(.pc--sk), #main .lc:not(.lc--sk)");
    if (!card || !motionOn() || !supported()) return;
    const pic = card.querySelector<HTMLElement>(".pc__pic, .lc__pic");
    if (!pic) return;
    clear();
    pic.style.setProperty("view-transition-name", NAME);
    armed = { el: pic, t: performance.now() };
    timer = window.setTimeout(clear, LIFE);
  };
  const pop = () => clear();
  document.addEventListener("click", click, true);
  addEventListener("popstate", pop);
  return () => { document.removeEventListener("click", click, true); removeEventListener("popstate", pop); clear(); };
}

export function takeMorph(target: HTMLElement | null) {
  if (!armed || !target || performance.now() - armed.t > LIFE || !motionOn()) return;
  if (armed.el !== target) {
    target.style.setProperty("view-transition-name", NAME);
    setTimeout(() => { target.style.removeProperty("view-transition-name"); clear(); }, 1000);
  }
}
