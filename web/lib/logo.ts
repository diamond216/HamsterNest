import { motionOn, E, D } from "./motion";

const SEEN = "nest-logo-seen";
const WOBBLE = "nest-logo-wobble";
const IDLE = 8000;
const PEEK_STEP = 120;

const flag = (k: string) => { try { return sessionStorage.getItem(k) === "1"; } catch { return true; } };
const mark = (k: string) => { try { sessionStorage.setItem(k, "1"); } catch {} };

export function peek(logo: HTMLElement, delay = 0) {
  if (!motionOn()) return;
  logo.querySelectorAll<HTMLElement>(".logo__cat").forEach((c, i) => {
    c.getAnimations().forEach((a) => a.cancel());
    const step = c.classList.contains("logo__cat--paw") ? 2 : i;
    c.animate([{ translate: "0 0" }, { translate: "0 3px" }, { translate: "0 0" }], { duration: D.long, delay: delay + step * PEEK_STEP, easing: E.move });
  });
}

export function wireLogo(first: boolean) {
  const link = document.querySelector<HTMLElement>(".tb .mark");
  const logo = link?.querySelector<HTMLElement>(".logo");
  if (!link || !logo) return () => {};
  let timer = 0;

  if (first && !flag(SEEN)) {
    mark(SEEN);
    if (motionOn()) {
      logo.animate([{ opacity: 0, translate: "0 -6px" }, { opacity: 1, translate: "0 0" }], { duration: D.long, delay: 100, easing: E.move, fill: "backwards" });
      peek(logo, 100 + D.long);
    }
  }

  const wobble = () => {
    if (flag(WOBBLE)) return;
    const tb = document.querySelector(".tb");
    if (document.hidden || tb?.matches(":hover") || !motionOn()) { timer = window.setTimeout(wobble, 2000); return; }
    mark(WOBBLE);
    logo.animate([{ rotate: "0deg", easing: E.soft }, { rotate: "-2deg", offset: 0.35, easing: E.soft }, { rotate: "1.5deg", offset: 0.7, easing: E.soft }, { rotate: "0deg" }], { duration: 1200 });
  };
  if (first && !flag(WOBBLE)) timer = window.setTimeout(wobble, IDLE);

  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const enter = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !fine.matches) return;
    const l = (e.currentTarget as HTMLElement).querySelector<HTMLElement>(".logo");
    if (l) peek(l);
  };
  const marks = [...document.querySelectorAll<HTMLElement>(".tb .mark, #side .mark")];
  marks.forEach((m) => m.addEventListener("pointerenter", enter));
  return () => { clearTimeout(timer); marks.forEach((m) => m.removeEventListener("pointerenter", enter)); };
}
