import { translate, currentLang } from "./i18n";

export function toast(msg: string) {
  const calm = document.documentElement.classList.contains("calm");
  const t = document.createElement("p");
  t.className = "nest-toast";
  t.setAttribute("role", "status");
  t.textContent = translate(msg, currentLang());
  document.body.appendChild(t);
  const a = (k: Keyframe[], o: KeyframeAnimationOptions) => t.animate(k, o).finished;
  a([{ opacity: 0, transform: "translate(-50%,10px)" }, { opacity: 1, transform: "translate(-50%,0)" }], { duration: calm ? 1 : 250, fill: "forwards" })
    .then(() => a([{ opacity: 1 }, { opacity: 1 }], { duration: 2200 }))
    .then(() => a([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }))
    .then(() => t.remove());
}
