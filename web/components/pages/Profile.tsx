"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useNest } from "@/lib/nest";
import { Person, type PersonProfile } from "@/lib/data/details";
import { draw } from "@/lib/art";
import { icHtml, SIL } from "@/lib/icons";
import { Paths, BASE } from "@/lib/paths";
import { Me, ME, type MeData } from "@/lib/session";
import { myPic } from "@/components/atoms";
import { cardHtml, esc, th } from "@/lib/card-html";
import { wireCards } from "@/lib/card-plate";
import { routeLinks, watchHash } from "@/lib/route-links";
import { fwd } from "@/lib/motion";

type T = (s: string) => string;
type Ctx = { t: T; signedIn: boolean; me: MeData };
type Row = [string, string, string, string | null];

const DAYS: Record<string, number> = { today: 0, yesterday: 1, "2 days ago": 2, "3 days ago": 3, "5 days ago": 5, "last week": 7, "1 week ago": 8, "2 weeks ago": 14, "3 weeks ago": 21, "last month": 30, "2 months ago": 60 };
const ORDER = Object.keys(DAYS);
const SORTS: [string, string][] = [["rank", "Best rank"], ["az", "Name A to Z"], ["new", "Newest update"]];
const GENERIC = "Profile · Hamster Nest";

const $ = <E extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as E | null;
const $$ = <E extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as E[];
const ic = (k: Parameters<typeof icHtml>[0]) => icHtml(k);
const wb = (s: string) => esc(s).replace(s.includes("@") ? /@/ : /([\/.])/g, s.includes("@") ? "@<wbr>" : "$1<wbr>");
const isPhone = () => innerWidth < 900;
const dday = (when: string) => { if (!(when in DAYS)) return ""; const d = new Date(); d.setDate(d.getDate() - DAYS[when]); return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }); };
const avatar = (me: MeData, label = "") => { const [pic, none] = myPic(me); return `<span class="av av--96${none ? " av--none" : ""}"${label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"'}>${pic}</span>`; };

class ProfilePage {
  sort = "rank";
  tab = "projects";
  p: Person | null = null;
  pr: PersonProfile | null = null;
  ch: Row[] = [];
  own = false;
  plate: ReturnType<typeof wireCards> | null = null;
  off: (() => void)[] = [];
  constructor(public root: HTMLElement, public c: () => Ctx) {}

  render(p: Person, tab: string) {
    const { t, signedIn, me } = this.c();
    this.p = p;
    const own = p.name === ME.name && signedIn, m: MeData = own ? me : {};
    const pr: PersonProfile = { ...p.profile(), ...(m.name ? { full: String(m.name) } : {}), ...(typeof m.bio === "string" ? { about: m.bio } : {}) };
    const ws = p.works(), ups = p.updates();
    const ch = p.contact().filter(([k]) => k !== "phone").map(([k, l, v, h]): Row => (m[k] ? [k, l, String(m[k]), k === "email" ? `mailto:${m[k]}` : h] : [k, l, v, h]));
    this.pr = pr; this.own = own; this.ch = ch;
    const tabs: [string, string, number | null][] = [["projects", "Projects", ws.length], ["devlogs", "Dev logs", ups.length], ["about", "About", null]];
    if (!tabs.some(([k]) => k === tab)) tab = "projects";
    this.tab = tab;
    const pic = own ? avatar(me, t(`Profile picture of ${pr.full}`)) : `<span class="av av--96 av--none" aria-hidden="true">${SIL}</span>`;
    document.title = `${pr.full} · Hamster Nest`;
    this.plate?.destroy(); this.plate = null;
    this.root.innerHTML = `<div class="banner" aria-hidden="true">${draw(ws[0].w, 3)}</div>
      <div class="phd">${pic}<div><h1${th(pr.full)}>${esc(pr.full)}</h1><div class="sub">${esc(t(`@${p.handle} · ${ws.length} projects · ${ups.length} dev logs`))}</div><div class="bio"${th(pr.about)}>${esc(t(pr.about))}</div>
      <div class="acts">${own ? `<a class="btn btn--line" href="${esc(BASE + Paths.post())}">${ic("plus")}${esc(t("Create"))}</a><button type="button" class="btn btn--line" data-act="edit" aria-haspopup="dialog">${esc(t("Edit profile"))}</button>` : ""}${ch.length ? `<button type="button" class="btn btn--line" data-act="contact" aria-haspopup="dialog" aria-expanded="false">${ic("mail")}${esc(t("Contact"))}</button>` : ""}</div></div></div>
      <nav class="tabs" role="tablist" aria-label="${esc(t(`${p.name}'s profile`))}">${tabs.map(([k, l, n]) => `<a role="tab" id="tab-${k}" href="${esc(BASE + Paths.profile(p.handle, k))}" aria-selected="${k === tab}" aria-controls="panel"${k === tab ? "" : ' tabindex="-1"'}>${esc(t(l))}${n === null ? "" : ` <span class="cnt">${n}</span>`}</a>`).join("")}</nav>
      <div id="panel" role="tabpanel" aria-labelledby="tab-${tab}"></div>`;
    this.panel();
  }

  panel() {
    const { t } = this.c();
    const p = this.p!, el = $("#panel", this.root)!, ws = p.works(), pr = this.pr || p.profile();
    this.plate?.destroy(); this.plate = null;
    if (this.tab === "projects") {
      const list = [...ws].sort(this.sort === "az" ? (a, b) => a.w.name.localeCompare(b.w.name) : this.sort === "new" ? (a, b) => ORDER.indexOf(a.w.update.when) - ORDER.indexOf(b.w.update.when) : () => 0);
      el.innerHTML = `<div class="sh" style="margin-top:16px"><h2 class="vh">${esc(t("Projects"))}</h2><span class="n">${esc(t(`${ws.length} projects · ${ws.filter((x) => x.lead).length} as lead`))}</span><span class="tools"><span>${esc(t("Sort"))}</span><select aria-label="${esc(t("Sort projects"))}">${SORTS.map(([v, l]) => `<option value="${v}"${v === this.sort ? " selected" : ""}>${esc(t(l))}</option>`).join("")}</select></span></div><div class="grid" style="--cols:${isPhone() ? 1 : 4}">${list.map((x, i) => cardHtml(x.w, i, t)).join("")}</div>`;
      const g = $(".grid", el);
      if (g) this.plate = wireCards(g, () => this.c().t);
    } else if (this.tab === "devlogs") {
      const ups = p.updates();
      el.innerHTML = `<section class="ups" aria-labelledby="pl-h"><h2 id="pl-h" class="vh">${esc(t("Dev logs"))}</h2><ol>${ups.map((u, i) => `<li><span>${i ? "" : `<span class="new">${esc(t("new"))}</span>`}<time><span class="dd">${esc(t(dday(u.when)))}</span>${esc(t(u.when))}</time></span><div><b><a href="${esc(BASE + Paths.project(u.w.id, "updates"))}">${esc(t(u.what))}</a></b><p><span${th(u.w.name)}>${esc(u.w.name)}</span> · ${esc(t(u.more))}</p></div></li>`).join("")}</ol></section>`;
    } else {
      const aw = p.awards();
      el.innerHTML = `<div class="desc" style="max-width:720px"><h2 class="dh">${esc(t(`About ${p.name}`))}</h2><p${th(pr.about)}>${esc(t(pr.about))}</p><p><b>${esc(t("Into"))}</b> ${esc(t(pr.into))}</p><p><b>${esc(t("Tools"))}</b> ${esc(t(pr.tools))}</p><p><b>${esc(t("Open to"))}</b> ${esc(t(pr.open))}</p><p><b>${esc(t("Joined"))}</b> ${esc(t(pr.joined))}</p></div>${aw.length ? `<section class="box" style="max-width:720px;margin-top:24px;border:0"><h3>${esc(t("Awards"))}</h3>${aw.map(([a, s, , w]) => `<div class="tm" style="display:block"><b>${esc(t(a))}</b><br><span>${esc(t(s))} · <span${th(w.name)}>${esc(w.name)}</span></span></div>`).join("")}</section>` : ""}`;
    }
  }

  contactRows() {
    const { t } = this.c();
    return this.ch.map(([, k, v]) => `<div class="crow"><b>${esc(t(k))}</b><span>${wb(v)}</span><button type="button" class="cp" data-v="${esc(v)}">${ic("copy")}<span>${esc(t("Copy"))}</span></button></div>`).join("");
  }

  closeContact(focus = true) {
    const b = $('[data-act="contact"][aria-expanded="true"]');
    $$(".cpop, .sheet.pcs, .sheet-scrim.pcs").forEach((e) => e.remove());
    $$('[data-act="contact"]').forEach((x) => x.setAttribute("aria-expanded", "false"));
    if (b && focus) b.focus();
  }

  openContact(btn: HTMLElement) {
    const { t } = this.c();
    const open = btn.getAttribute("aria-expanded") === "true";
    this.closeContact(false);
    if (open) { btn.focus(); return; }
    btn.setAttribute("aria-expanded", "true");
    const name = esc(t(`Contact ${this.p!.name}`));
    if (isPhone()) {
      document.body.insertAdjacentHTML("beforeend", `<div class="sheet-scrim pcs"></div><div class="sheet pcs" role="dialog" aria-modal="true" aria-labelledby="cs-h"><div class="grab"></div><h4 id="cs-h" style="margin:0 0 4px;font:600 16px/1.3 var(--f)">${name}</h4>${this.contactRows()}<button type="button" class="btn btn--line" data-act="cclose" style="width:100%;margin-top:12px">${esc(t("Close"))}</button></div>`);
      $(".sheet-scrim.pcs")!.addEventListener("click", () => this.closeContact());
    } else btn.closest(".acts")!.insertAdjacentHTML("beforeend", `<span class="cpop" role="dialog" aria-modal="false" aria-labelledby="cp-h"><h4 id="cp-h">${name}</h4><button type="button" class="x" data-act="cclose" aria-label="${esc(t("Close"))}">${ic("x")}</button>${this.contactRows()}</span>`);
    $<HTMLElement>(".cpop .cp, .sheet.pcs .cp")?.focus();
  }

  edit() {
    const { t, me } = this.c();
    const cur = this.ch, val = (k: string) => (cur.find(([x]) => x === k) || [])[2] || "";
    let pic = String(me.pic || "");
    const face = () => (pic && pic !== "none" ? `<img src="${esc(pic)}" alt="">` : pic === "none" ? SIL : myPic({})[0]);
    const d = document.createElement("dialog"); d.className = "pedit"; d.setAttribute("aria-labelledby", "pe-h");
    d.innerHTML = `<form method="dialog" class="pedit__f" novalidate><h2 id="pe-h">${esc(t("Edit profile"))}</h2>
      <div class="pedit__pic"><span class="pedit__av">${face()}</span><div><label class="btn btn--line pedit__pick">${esc(t("Choose picture"))}<input type="file" accept="image/*" class="vh"></label><button type="button" class="btn btn--ghost" data-pe="nopic">${esc(t("Remove picture"))}</button><p class="pedit__note" aria-live="polite"></p></div></div>
      <label class="fl"><span>${esc(t("Display name"))}</span><input class="in" name="name" maxlength="40" required autocomplete="name" value="${esc(this.pr!.full)}"></label>
      <label class="fl"><span>${esc(t("Bio"))}</span><textarea class="in ta" name="bio" maxlength="200" rows="3">${esc(this.pr!.about)}</textarea></label>
      <fieldset class="pedit__c"><legend>${esc(t("Contact"))}</legend>
      <label class="fl"><span>${esc(t("Email"))}</span><input class="in" type="email" name="email" autocomplete="email" value="${esc(val("email"))}"></label>
      <label class="fl"><span>${esc(t("LINE"))}</span><input class="in" name="line" autocomplete="off" value="${esc(val("line"))}"></label></fieldset>
      <div class="fbar"><button type="button" class="btn btn--ghost" data-pe="cancel">${esc(t("Cancel"))}</button><button type="submit" class="btn btn--acc">${esc(t("Save"))}</button></div></form>`;
    document.body.append(d);
    const av = $(".pedit__av", d)!, note = $(".pedit__note", d)!, form = $<HTMLFormElement>("form", d)!;
    const F = <E extends HTMLInputElement | HTMLTextAreaElement = HTMLInputElement>(n: string) => form.elements.namedItem(n) as E;
    const paintPic = () => { av.innerHTML = face(); };
    $<HTMLInputElement>('input[type="file"]', d)!.addEventListener("change", (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]; if (!file) return;
      if (!file.type.startsWith("image/")) { note.textContent = t("Pick a picture file."); return; }
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const s = 256, c = document.createElement("canvas"), k = Math.min(img.naturalWidth, img.naturalHeight);
        c.width = c.height = s;
        c.getContext("2d")!.drawImage(img, (img.naturalWidth - k) / 2, (img.naturalHeight - k) / 2, k, k, 0, 0, s, s);
        pic = c.toDataURL("image/jpeg", 0.86); URL.revokeObjectURL(url); note.textContent = t("New picture ready. Save to keep it."); paintPic();
      };
      img.onerror = () => { URL.revokeObjectURL(url); note.textContent = t("That picture could not be opened."); };
      img.src = url;
    });
    d.addEventListener("click", (e) => {
      const b = (e.target as Element).closest<HTMLElement>("[data-pe]"); if (!b) return;
      if (b.dataset.pe === "nopic") { pic = "none"; note.textContent = t("Picture removed. Save to keep it."); paintPic(); }
      if (b.dataset.pe === "cancel") d.close();
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nm = F("name").value.trim(), em = F("email").value.trim();
      $$(".ferr", form).forEach((x) => x.remove()); $$(".fl.err", form).forEach((x) => x.classList.remove("err"));
      const bad = (inp: HTMLElement, msg: string) => { const l = inp.closest(".fl")!; l.classList.add("err"); l.insertAdjacentHTML("beforeend", `<span class="ferr">${ic("alert")}${esc(t(msg))}</span>`); inp.setAttribute("aria-invalid", "true"); };
      if (!nm) bad(F("name"), "Add a display name");
      if (em && !F("email").checkValidity()) bad(F("email"), "Check the email address");
      const first = $<HTMLElement>(".fl.err .in", form); if (first) { first.focus(); return; }
      Me.set({ name: nm, bio: F<HTMLTextAreaElement>("bio").value.trim(), pic, email: em, line: F("line").value.trim() });
      d.close();
    });
    d.addEventListener("close", () => { d.remove(); $<HTMLElement>('[data-act="edit"]', this.root)?.focus(); });
    d.showModal();
  }

  wire() {
    const r = this.root;
    const click = (e: MouseEvent) => {
      const b = (e.target as Element).closest<HTMLElement>("[data-act], .cp");
      if (!b) { if ($(".cpop") && !(e.target as Element).closest(".cpop")) this.closeContact(false); return; }
      if (b.matches(".cp")) {
        const label = $("span", b)!;
        const done = () => { label.textContent = this.c().t("Copied"); setTimeout(() => { if (b.isConnected) label.textContent = this.c().t("Copy"); }, 1600); };
        (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.v!) : Promise.reject()).then(done, done);
        return;
      }
      const a = b.dataset.act;
      if (a === "contact") this.openContact(b);
      else if (a === "cclose") this.closeContact();
      else if (a === "edit") this.edit();
    };
    const change = (e: Event) => { const s = e.target as HTMLSelectElement; if (s.matches(".sh select")) { this.sort = s.value; this.panel(); } };
    const keys = (e: KeyboardEvent) => {
      const tb = (e.target as Element).closest<HTMLElement>('[role="tab"]'); if (!tb || !["ArrowRight", "ArrowLeft"].includes(e.key)) return;
      const all = $$<HTMLElement>('[role="tab"]', r), i = all.indexOf(tb), n = all[(i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length];
      e.preventDefault(); n.focus(); n.click();
    };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && $(".cpop, .sheet.pcs")) this.closeContact(); };
    document.addEventListener("click", click);
    r.addEventListener("change", change);
    r.addEventListener("keydown", keys);
    addEventListener("keydown", esc);
    this.off.push(() => { document.removeEventListener("click", click); r.removeEventListener("change", change); r.removeEventListener("keydown", keys); removeEventListener("keydown", esc); });
  }

  destroy() {
    this.closeContact(false);
    $$("dialog.pedit").forEach((d) => d.remove());
    this.plate?.destroy(); this.plate = null;
    this.off.forEach((f) => f()); this.off = [];
  }
}

export default function Profile() {
  const ref = useRef<HTMLDivElement>(null);
  const page = useRef<ProfilePage | null>(null);
  const title = useRef("");
  const shown = useRef<string | null>(null);
  const router = useRouter();
  const { t, lang, signedIn, me, ready } = useNest();
  const ctx = useRef<Ctx>({ t, signedIn, me });
  ctx.current = { t, signedIn, me };

  useEffect(() => {
    const p = new ProfilePage(ref.current!, () => ctx.current);
    page.current = p;
    p.wire();
    const unroute = routeLinks(ref.current!, (to) => router.push(to, { transitionTypes: fwd() }));
    const show = () => {
      if (shown.current === location.hash) return;
      let [h, tab] = decodeURIComponent(location.hash.slice(1)).split("/");
      const edit = tab === "edit";
      if (edit) { tab = ""; history.replaceState(history.state, "", `#${h}`); }
      shown.current = location.hash;
      const name = Person.find(h) || ME.name, same = p.p && p.p.name === name;
      p.closeContact(false);
      if (same) {
        p.tab = tab || "projects"; p.render(p.p!, p.tab);
        const tb = $<HTMLElement>(`#tab-${p.tab}`, p.root);
        if (tb && document.activeElement && (document.activeElement as Element).matches('[role="tab"]')) tb.focus();
      } else { p.render(new Person(name), tab || "projects"); scrollTo({ top: 0, behavior: "auto" }); }
      title.current = document.title;
      if (edit && $('[data-act="edit"]', p.root)) p.edit();
    };
    const keepTitle = new MutationObserver(() => { if (title.current && document.title === GENERIC) document.title = title.current; });
    keepTitle.observe(document.head, { childList: true, subtree: true, characterData: true });
    const unwatch = watchHash(show);
    show();
    return () => {
      unwatch(); unroute(); keepTitle.disconnect();
      title.current = ""; shown.current = null;
      p.destroy(); page.current = null;
    };
  }, [router]);

  const meKey = JSON.stringify(me);
  useEffect(() => {
    const p = page.current;
    if (!ready || !p || !p.p || shown.current === null) return;
    p.closeContact(false);
    p.render(p.p, p.tab);
    title.current = document.title;
  }, [lang, signedIn, meKey, ready]);

  return <div id="prof" ref={ref} />;
}
