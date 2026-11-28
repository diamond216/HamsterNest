import { translate, currentLang } from "./i18n";
import { motionOn, E, D } from "./motion";

export function toast(msg: string) {
  const on = motionOn();
  const t = document.createElement("p");
  t.className = "nest-toast";
  t.setAttribute("role", "status");
  t.textContent = translate(msg, currentLang());
  document.body.appendChild(t);
  const a = (k: Keyframe[], o: KeyframeAnimationOptions) => t.animate(k, o).finished;
  const ms = (d: number) => (on ? d : 1);
  a([{ opacity: 0, transform: "translate(-50%,8px)" }, { opacity: 1, transform: "translate(-50%,0)" }], { duration: ms(D.medium), easing: E.move, fill: "forwards" })
    .then(() => a([{ opacity: 1 }, { opacity: 1 }], { duration: 2200 }))
    .then(() => a([{ opacity: 1 }, { opacity: 0 }], { duration: ms(D.short), easing: E.soft, fill: "forwards" }))
    .then(() => t.remove());
}
