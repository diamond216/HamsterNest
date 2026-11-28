import { RULES } from "./rules";
import { works } from "./data/works";
import { draw } from "./art";
import { esc } from "./card-html";

type T = (s: string) => string;
type Tab = "good" | "rules" | "after";

const E = "cubic-bezier(.2,.8,.2,1)", KEY = "nest-guide-hide";

const GOOD: [string, string, string][] = [
  ["name", "A name and one line", "Say what it is in one sentence a classmate would get. “Dig, fight and get lost underground with a friend” beats “An innovative co-op experience.”"],
  ["cover", "A cover that shows the real thing", "A screenshot, a photo of the gadget, or the first page of the plan. No logos on a blank background."],
  ["clip", "A short clip of someone using it", "Ten to sixty seconds. Phone video is fine. Projects with a clip get far more “Say hi” messages."],
  ["team", "Everyone on the team, with a role", "“Pim, lead and game design” tells an investor who to talk to. Add teammates by name."],
  ["about", "Three short paragraphs", "How it started, what it does, what's next. Credit any art, music or code you didn't make (rule 1) and say what AI helped with (rule 8)."],
  ["link", "Something people can try", "A download, a web link, or the plan as a PDF. Early versions are welcome if they open (rule 10)."],
];
const AFTER: [string, string][] = [
  ["Hamster Hub reads it", "An admin looks at every new project within two days and checks it against the rules."],
  ["It gets a tier", "Most new projects start in Bronze. Strong ones can start higher. Posting updates moves it up."],
  ["Or you get a note", "If something needs to change, you get a comment and the rule it's about. Fix it and send it again; there's no limit."],
  ["Then keep it moving", "Post an update whenever something changes. Projects that update often rise to the top of Browse."],
];

const hidden = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
const calm = () => document.documentElement.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches;

export class Guide {
  el: HTMLElement | null = null;
  back: Element | null = null;
  cur: Tab = "good";
  ac = new AbortController();
  constructor(public t: () => T) {
    addEventListener("keydown", (e) => { if (e.key === "Escape" && this.el && !this.el.hidden) this.close(); }, { signal: this.ac.signal });
  }

  markup() {
    const t = this.t(), x = (s: string) => esc(t(s));
    return `<div class="dlg__box gd__box" role="dialog" aria-modal="true" aria-labelledby="gd-h">
      <div class="gd__top"><div><p class="gd__k">${x("Posting guide")}</p><h2 id="gd-h">${x("How to post on Hamster Nest")}</h2></div><button type="button" class="gd__x" aria-label="${x("Close the guide")}">×</button></div>
      <nav class="gd__tabs" role="tablist">
        <button type="button" role="tab" data-g="good" aria-selected="true">${x("A good post")}</button>
        <button type="button" role="tab" data-g="rules" aria-selected="false">${x("The rules")} <em>${RULES.length}</em></button>
        <button type="button" role="tab" data-g="after" aria-selected="false">${x("After you post")}</button></nav>
      <div class="gd__body">
        <section data-p="good" role="tabpanel"><div class="gd__ex">
            <div class="gd__card"><span class="gd__pic"><span class="cv"></span><b class="pin" data-n="2">2</b><b class="pin pin--c" data-n="3">3</b></span>
              <p class="gd__n">Burrow Knights <b class="pin pin--i" data-n="1">1</b></p><p class="gd__l">${x("Dig, fight, and get lost underground with a friend.")}</p>
              <p class="gd__team"><span>P</span><span>K</span>${x("Pim, lead · Kaew, pixel art")} <b class="pin pin--i" data-n="4">4</b></p>
              <p class="gd__dl">${x("Free download · Windows, Web")} <b class="pin pin--i" data-n="6">6</b></p></div>
            <ol class="gd__list">${GOOD.map(([, a, d], i) => `<li><b class="pin">${i + 1}</b><div><b>${x(a)}</b><p>${x(d)}</p></div></li>`).join("")}</ol></div></section>
        <section data-p="rules" role="tabpanel" hidden><p class="gd__intro">${x("Every project is checked against these. If one isn't met, an admin tells you which and what to change.")}</p>
          <ol class="gd__rules">${RULES.map((r) => `<li id="rule-${r.id}"><details><summary><span class="gd__no">${r.id}</span><span><b>${x(r.title)}</b><i>${x(r.short)}</i></span></summary>
            <div class="gd__more"><p>${x(r.detail)}</p><p class="gd__fix"><b>${x("If it's flagged:")}</b> ${x(r.fix)}</p></div></details></li>`).join("")}</ol></section>
        <section data-p="after" role="tabpanel" hidden><ol class="gd__after">${AFTER.map(([a, d], i) => `<li><span class="gd__no">${i + 1}</span><div><b>${x(a)}</b><p>${x(d)}</p></div></li>`).join("")}</ol></section>
      </div>
      <div class="gd__foot"><label class="gd__hide"><input type="checkbox"> ${x("Don't open this when I start a new project")}</label><button type="button" class="post" data-close>${x("Start posting")}</button></div></div>`;
  }

  build() {
    const el = document.createElement("div"); el.className = "dlg gd"; el.hidden = true;
    el.innerHTML = this.markup();
    document.body.appendChild(el);
    this.el = el;
    const $ = <E extends Element = HTMLElement>(s: string) => el.querySelector(s) as E;
    const w = works.find((x) => x.id === "burrow-knights");
    if (w) $(".gd__pic .cv").innerHTML = draw(w, 2);
    const all = [...el.querySelectorAll<HTMLElement>("[data-g]")];
    all.forEach((b, i) => {
      b.addEventListener("click", () => this.tab(b.dataset.g as Tab));
      b.addEventListener("keydown", (e) => { const d = ({ ArrowRight: 1, ArrowLeft: -1 } as Record<string, number>)[e.key]; if (!d) return; const n = all[(i + d + all.length) % all.length]; n.focus(); this.tab(n.dataset.g as Tab); });
    });
    $(".gd__x").addEventListener("click", () => this.close()); $("[data-close]").addEventListener("click", () => this.close());
    el.addEventListener("click", (e) => { if (e.target === el) this.close(); });
    const hide = $<HTMLInputElement>(".gd__hide input"); hide.checked = hidden();
    hide.addEventListener("change", () => { try { localStorage.setItem(KEY, hide.checked ? "1" : ""); } catch {} });
  }

  tab(g: Tab, rule?: string) {
    const el = this.el!;
    this.cur = g;
    el.querySelectorAll<HTMLElement>("[data-g]").forEach((b) => { b.setAttribute("aria-selected", String(b.dataset.g === g)); b.tabIndex = b.dataset.g === g ? 0 : -1; });
    el.querySelectorAll<HTMLElement>("[data-p]").forEach((p) => (p.hidden = p.dataset.p !== g));
    (el.querySelector(".gd__body") as HTMLElement).scrollTop = 0;
    if (rule) { const d = el.querySelector<HTMLDetailsElement>(`#rule-${rule} details`); if (d) { d.open = true; d.scrollIntoView({ block: "center" }); } }
  }

  open(which: Tab = "good", rule?: string) {
    if (!this.el) this.build();
    const el = this.el!;
    this.back = document.activeElement; el.hidden = false; document.documentElement.classList.add("gd-on"); this.tab(which, rule);
    if (!calm()) (el.querySelector(".gd__box") as HTMLElement).animate([{ opacity: 0, transform: "translateY(16px) scale(.98)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: E });
    el.querySelector<HTMLElement>(`[data-g="${which}"]`)!.focus();
  }

  close() {
    if (!this.el || this.el.hidden) return;
    this.el.hidden = true; document.documentElement.classList.remove("gd-on");
    if (this.back && (this.back as HTMLElement).isConnected) (this.back as HTMLElement).focus();
  }

  relabel() {
    if (!this.el) return;
    const open = !this.el.hidden, cur = this.cur;
    this.el.remove(); this.el = null;
    if (!open) return;
    this.build(); this.el!.hidden = false; this.tab(cur);
  }

  auto() { if (!hidden()) this.open("good"); }

  fromHash() {
    const m = location.hash.match(/^#rules?(?:-(\d+))?$/);
    if (m) this.open("rules", m[1]); else if (location.hash === "#after") this.open("after");
  }

  destroy() {
    this.ac.abort();
    this.el?.remove(); this.el = null;
    document.documentElement.classList.remove("gd-on");
  }
}
