"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useNest } from "@/lib/nest";
import { works, tiers, rooms, type Room } from "@/lib/data/works";
import { Person } from "@/lib/data/details";
import { draw } from "@/lib/art";
import { icHtml } from "@/lib/icons";
import { Paths, BASE } from "@/lib/paths";
import { Session, ME } from "@/lib/session";
import { cardHtml, esc, th } from "@/lib/card-html";
import { Guide } from "@/lib/guide";
import { routeLinks } from "@/lib/route-links";
import { fwd } from "@/lib/motion";

type T = (s: string) => string;
type Member = { name: string; role: string; you?: boolean };
type Draft = {
  mode: "new" | "update"; name: string; line: string; room: Room | ""; genres: string[]; platforms: string[]; about: string;
  team: Member[]; contact: { email: string; phone: string; line: string; showPhone: boolean };
  dl: { label: string; link: string }; update: { work: string; title: string; text: string }; savedAt: number | null;
};
type Item = { url: string; video: boolean; name: string; dur: number | null };
type Check = [string, boolean, boolean, string?, string?];

const PLATFORMS: Record<Room, string[]> = { Game: ["Windows", "macOS", "Linux", "Web", "Android", "iOS"], IoT: ["ESP32", "Arduino", "Raspberry Pi", "Android", "iOS"], Web: ["Web", "Android", "iOS"], Idea: ["Pitch deck", "Poster", "Web"] };
const LIMITS = { name: 40, line: 80, about: 900, files: 8, clip: 60 };
const KEY = "nest-post-draft";

const $ = <E extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as E | null;
const $$ = <E extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as E[];
const ic = (k: Parameters<typeof icHtml>[0]) => icHtml(k);
const isPhone = () => innerWidth < 900;
const me = () => new Person(ME.name);

const Drafts = {
  blank(): Draft {
    const c = me().contact();
    return { mode: "new", name: "", line: "", room: "", genres: [], platforms: [], about: "",
      team: [{ name: ME.name, role: "", you: true }],
      contact: { email: c[0][2], phone: c[1][2], line: c[2][2], showPhone: false },
      dl: { label: "", link: "" }, update: { work: "", title: "", text: "" }, savedAt: null };
  },
  load(): Draft { try { return { ...Drafts.blank(), ...JSON.parse(localStorage.getItem(KEY) || "null") }; } catch { return Drafts.blank(); } },
  save(d: Draft) { d.savedAt = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} },
  clear() { try { localStorage.removeItem(KEY); } catch {} },
};

class MediaField {
  dragFrom: number | null = null;
  constructor(public root: HTMLElement, public t: T, public onChange: () => void, public items: Item[] = []) {
    const x = (s: string) => esc(t(s));
    root.innerHTML = `<div class="drop" tabindex="0" role="button" aria-describedby="${root.id}-h"><span>${x("Drop a clip or pictures here, or")} <b>${x("choose files")}</b><br><span id="${root.id}-h">${x(`The first one becomes the cover (16:9). Up to ${LIMITS.files}, clips up to ${LIMITS.clip} seconds.`)}</span></span><input type="file" accept="image/*,video/*" multiple hidden></div>
      <ol class="mlist" aria-label="${x("Your clip and pictures, in order")}"></ol><p class="mnote" role="status" aria-live="polite"></p>`;
    const drop = $(".drop", root)!, input = $<HTMLInputElement>("input", root)!;
    drop.addEventListener("click", () => input.click());
    drop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); } });
    input.addEventListener("change", () => { this.add([...(input.files || [])]); input.value = ""; });
    (["dragenter", "dragover"] as const).forEach((n) => drop.addEventListener(n, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
    (["dragleave", "drop"] as const).forEach((n) => drop.addEventListener(n, () => drop.classList.remove("is-over")));
    drop.addEventListener("drop", (e) => { e.preventDefault(); this.add([...(e.dataTransfer?.files || [])]); });
    this.paint();
  }
  note(s: string) { $(".mnote", this.root)!.textContent = this.t(s); }
  add(files: File[]) {
    const ok = files.filter((f) => /^(image|video)\//.test(f.type));
    if (ok.length < files.length) this.note("Some files were skipped: only pictures and clips can go here.");
    const room = LIMITS.files - this.items.length;
    if (ok.length > room) this.note(`Only ${LIMITS.files} fit. The first ${room} were added.`);
    ok.slice(0, Math.max(0, room)).forEach((f) => {
      const it: Item = { url: URL.createObjectURL(f), video: f.type.startsWith("video/"), name: f.name, dur: null };
      this.items.push(it);
      if (it.video) {
        const v = document.createElement("video"); v.preload = "metadata"; v.src = it.url;
        v.addEventListener("loadedmetadata", () => { it.dur = v.duration; if (v.duration > LIMITS.clip) this.note(`${f.name} is ${Math.round(v.duration)} seconds. Keep clips under ${LIMITS.clip}; the page will only play the start.`); this.paint(); this.onChange(); });
      }
    });
    this.paint(); this.onChange();
  }
  move(i: number, to: number) { if (to < 0 || to >= this.items.length) return; const [it] = this.items.splice(i, 1); this.items.splice(to, 0, it); this.paint(); this.onChange(); }
  remove(i: number) { URL.revokeObjectURL(this.items[i].url); this.items.splice(i, 1); this.paint(); this.onChange(); }
  paint() {
    const t = this.t, x = (s: string) => esc(t(s));
    const list = $(".mlist", this.root)!, time = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
    list.innerHTML = this.items.map((it, i) => `<li class="mi" draggable="true" data-i="${i}">
        ${it.video ? `<video src="${it.url}" muted preload="metadata"></video>` : `<img src="${it.url}" alt="">`}
        <span class="mi__tag">${i === 0 ? x(it.video ? "Cover · Clip" : "Cover") : it.video ? `${x("Clip")}${it.dur ? ` · ${time(it.dur)}` : ""}` : `#${i + 1}`}</span>
        <span class="mi__acts"><button type="button" class="btn btn--line" data-a="left" aria-label="${x(`Move ${it.name} earlier`)}"${i === 0 ? " disabled" : ""}>‹</button>${i ? `<button type="button" class="btn btn--line" data-a="cover" aria-label="${x(`Make ${it.name} the cover`)}">${x("Cover")}</button>` : ""}<button type="button" class="btn btn--line" data-a="right" aria-label="${x(`Move ${it.name} later`)}"${i === this.items.length - 1 ? " disabled" : ""}>›</button><button type="button" class="btn btn--line" data-a="x" aria-label="${x(`Remove ${it.name}`)}">×</button></span></li>`).join("");
    $$<HTMLElement>("[data-a]", list).forEach((b) => b.addEventListener("click", () => {
      const i = +b.closest<HTMLElement>(".mi")!.dataset.i!, a = b.dataset.a;
      if (a === "left") this.move(i, i - 1); if (a === "right") this.move(i, i + 1); if (a === "cover") this.move(i, 0); if (a === "x") this.remove(i);
    }));
    $$<HTMLElement>(".mi[draggable]", list).forEach((li) => {
      li.addEventListener("dragstart", (e) => { this.dragFrom = +li.dataset.i!; if (e.dataTransfer) e.dataTransfer.effectAllowed = "move"; });
      li.addEventListener("dragover", (e) => { if (this.dragFrom != null) e.preventDefault(); });
      li.addEventListener("drop", (e) => { e.preventDefault(); e.stopPropagation(); if (this.dragFrom != null) this.move(this.dragFrom, +li.dataset.i!); this.dragFrom = null; });
    });
  }
  get cover() { return this.items[0] || null; }
}

class TeamField {
  people: string[];
  constructor(public root: HTMLElement, public d: Draft, public t: T, public onChange: () => void) {
    this.people = Person.all().filter((n) => n !== ME.name).sort();
    this.paint();
  }
  paint() {
    const tm = this.d.team, x = (s: string) => esc(this.t(s));
    this.root.innerHTML = `<ul class="tmf">${tm.map((m, i) => `<li><b${th(m.name)}>${esc(m.name)}</b><input class="in" type="text" value="${esc(m.role)}" placeholder="${x(i ? "What do they do?" : "What do you do? e.g. Lead, game design")}" aria-label="${x(`${m.name}'s role`)}" data-i="${i}">${m.you ? `<span class="you">${x("You")}</span>` : `<button type="button" class="ibtn x" data-i="${i}" aria-label="${x(`Remove ${m.name}`)}">${ic("x")}</button>`}</li>`).join("")}</ul>
      <div class="tmf__add"><label class="vh" for="tm-name">${x("Teammate's name")}</label><input class="in" id="tm-name" list="tm-people" placeholder="${x("Teammate's name")}" autocomplete="off"><datalist id="tm-people">${this.people.map((n) => `<option value="${esc(n)}">`).join("")}</datalist><button type="button" class="btn btn--line add">${x("Add a teammate")}</button></div>`;
    $$<HTMLInputElement>(".tmf input[data-i]", this.root).forEach((i) => i.addEventListener("input", () => { tm[+i.dataset.i!].role = i.value; this.onChange(); }));
    $$<HTMLElement>(".x", this.root).forEach((b) => b.addEventListener("click", () => { tm.splice(+b.dataset.i!, 1); this.paint(); this.onChange(); }));
    const n = $<HTMLInputElement>("#tm-name", this.root)!, add = () => {
      const name = n.value.trim().replace(/^\w/, (c) => c.toUpperCase()); if (!name) { n.focus(); return; }
      if (tm.some((m) => m.name.toLowerCase() === name.toLowerCase())) { n.setCustomValidity(this.t("Already on the team")); n.reportValidity(); return; }
      tm.push({ name, role: "" }); this.paint(); this.onChange(); $<HTMLInputElement>(".tmf li:last-child input", this.root)!.focus();
    };
    $(".add", this.root)!.addEventListener("click", add);
    n.addEventListener("keydown", (e) => { n.setCustomValidity(""); if (e.key === "Enter") { e.preventDefault(); add(); } });
  }
}

class PostPage {
  d: Draft = Drafts.load();
  media!: MediaField;
  umedia!: MediaField;
  armed = false;
  done: { mode: Draft["mode"]; name: string; work: string } | null = null;
  off: (() => void)[] = [];
  constructor(public root: HTMLElement, public t: () => T, public guide: Guide) {
    let was = isPhone();
    const resize = () => { if (isPhone() !== was) { was = isPhone(); this.place(); } };
    addEventListener("resize", resize);
    this.off.push(() => removeEventListener("resize", resize));
    this.render();
  }

  choice(name: string, options: string[], picked: string | string[], many: boolean) {
    const t = this.t();
    return `<div class="seg" role="${many ? "group" : "radiogroup"}" aria-labelledby="${name}-l" data-name="${name}">${options.map((o) =>
      `<button type="button" class="chip" role="${many ? "checkbox" : "radio"}" aria-checked="${many ? picked.includes(o) : picked === o}" data-v="${esc(o)}">${esc(t(o))}</button>`).join("")}</div>`;
  }

  fl(label: string, req: string, input: string, extra = "") {
    const x = (s: string) => esc(this.t()(s));
    return `<label class="fl"><span>${x(label)}${req ? ` <i>${x(req)}</i>` : ""}</span>${input}${extra}</label>`;
  }

  render() {
    if (this.done) return this.success();
    const t = this.t(), x = (s: string) => esc(t(s)), d = this.d, mine = me().works().filter((w) => w.lead), fl = this.fl.bind(this);
    const keep = this.media ? [this.media.items, this.umedia.items] : [[], []];
    this.root.innerHTML = `<div class="pf"><div>
      <h1>${x("Build")}</h1><p class="lead">${x("Name, one line and room are enough to post. The rest can wait.")} <a href="#rules" class="rules-link">${x("Posting guide and rules")}</a></p>
      <div class="seg mode" role="radiogroup" aria-label="${x("What are you posting?")}" style="margin-bottom:16px"><button type="button" class="chip" role="radio" data-mode="new" aria-checked="${d.mode === "new"}">${x("New project")}</button><button type="button" class="chip" role="radio" data-mode="update" aria-checked="${d.mode === "update"}">${x("Update a project")}</button></div>
      <form novalidate>
        <div class="m-new">
          <section class="fs" id="s-basics"><h2>${x("The basics")}</h2>
            ${fl("Name", "Required", `<input class="in" name="name" maxlength="${LIMITS.name}" value="${esc(d.name)}" placeholder="${x("What is it called?")}" required>`, '<span class="cnt" data-for="name"></span>')}
            ${fl("One line about it", "Required", `<input class="in" name="line" maxlength="${LIMITS.line}" value="${esc(d.line)}" placeholder="${x("What does it do, in one sentence?")}" required>`, '<span class="cnt" data-for="line"></span>')}
            <div class="fl"><span id="room-l">${x("Room")} <i>${x("Required")}</i></span>${this.choice("room", Object.keys(rooms), d.room, false)}</div>
            <div class="fl" id="genre-f"></div><div class="fl" id="plat-f"></div>
          </section>
          <section class="fs" id="s-media"><h2>${x("Clip and pictures")}</h2><div id="media"></div></section>
          <section class="fs" id="s-about"><h2>${x("About it")}</h2>
            ${fl("A few words about it", "Optional", `<textarea class="in ta" name="about" rows="4" maxlength="${LIMITS.about}" placeholder="${x("How did it start? What does it do? What's next?")}">${esc(d.about)}</textarea>`, '<span class="cnt" data-for="about"></span>')}
            ${fl("Link", "Optional", `<input class="in" type="url" name="dlLink" value="${esc(d.dl.link)}" placeholder="https://">`)}</section>
          <section class="fs" id="s-team"><h2>${x("Team and contact")}</h2><div id="team"></div>
            <div class="row3">${fl("Email", "", `<input class="in" type="email" name="email" value="${esc(d.contact.email)}">`)}${fl("LINE", "", `<input class="in" name="lineid" value="${esc(d.contact.line)}">`)}${fl("Phone", "Hidden unless you turn it on", `<input class="in" type="tel" name="phone" value="${esc(d.contact.phone)}">`)}</div>
            <div class="drow" style="padding:0"><span id="ph-l">${x("Show my phone number on this project")}</span><button type="button" class="sw" role="switch" data-sw="phone" aria-checked="${d.contact.showPhone}" aria-labelledby="ph-l"><i></i></button></div></section>
        </div>
        <div class="m-update">
          <section class="fs"><h2>${x("Which project?")}</h2><div class="pick" role="radiogroup" aria-label="${x("Which project?")}">${mine.map(({ w }) => `<label class="pick__i"><input type="radio" name="uwork" value="${esc(w.id)}"${d.update.work === w.id ? " checked" : ""}><span class="pick__pic" data-id="${esc(w.id)}"></span><span><b${th(w.name)}>${esc(w.name)}</b><i>${x(`${tiers.find((tr) => tr.id === w.tier)!.name} · last update ${w.update.when}`)}</i></span></label>`).join("")}</div></section>
          <section class="fs"><h2>${x("What changed?")}</h2>
            ${fl("Title", "Required", `<input class="in" name="utitle" maxlength="60" value="${esc(d.update.title)}" placeholder="${x("e.g. Added a second level")}">`, '<span class="cnt" data-for="utitle"></span>')}
            ${fl("A few words about it", "Optional", `<textarea class="in ta" name="utext" rows="4" maxlength="400" placeholder="${x("What's new, and what should people try first?")}">${esc(d.update.text)}</textarea>`, '<span class="cnt" data-for="utext"></span>')}</section>
          <section class="fs"><h2>${x("Show it")} <i style="font:400 13px var(--f);color:var(--t3)">${x("Optional")}</i></h2><div id="umedia"></div></section>
        </div>
        <div class="pvw"></div>
        <div class="fbar"><span class="saved" aria-live="polite"></span><button type="button" class="btn btn--ghost" data-act="reset">${x("Start over")}</button><button type="button" class="btn btn--line" data-act="save">${x("Save for later")}</button><button type="submit" class="btn btn--acc">${x("Post it")}</button></div>
      </form></div>
      <aside class="po__side"><section class="box pv2" aria-label="${x("Preview")}"><h3>${x("How it will look")}</h3><div class="pv2__body"></div></section><section class="box chk"><h3>${x("Before it goes up")}</h3><ul></ul><p>${x("Hamster Nest reads every new project within two days and checks it against the")} <a href="#rules" class="rules-link">${x("posting rules")}</a>.</p></section></aside></div>`;
    this.media = new MediaField($("#media", this.root)!, t, () => this.update(), keep[0]);
    this.umedia = new MediaField($("#umedia", this.root)!, t, () => this.update(), keep[1]);
    new TeamField($("#team", this.root)!, d, t, () => this.update());
    $$<HTMLElement>(".pick__pic", this.root).forEach((el) => { const w = works.find((x) => x.id === el.dataset.id); if (w) el.innerHTML = draw(w); });
    this.place(); this.paintRoomParts(); this.wire(); this.update(false);
    if (!keep[0].length && !keep[1].length && d.savedAt && (d.name || d.update.title)) (d.mode === "update" ? this.umedia : this.media).note("Your draft is back. Pictures and clips aren't kept in a draft, so add them again.");
  }

  place() {
    const side = $(".po__side", this.root), pv = $(".pvw", this.root);
    if (!side || !pv) return;
    if (isPhone()) { if (side.children.length) pv.append(...side.children); }
    else if (pv.children.length) side.append(...pv.children);
  }

  paintRoomParts() {
    const t = this.t(), x = (s: string) => esc(t(s)), d = this.d, g = $("#genre-f", this.root)!, p = $("#plat-f", this.root)!;
    if (!d.room) { g.innerHTML = `<span>${x("Genre")} <i>${x("Pick a room first")}</i></span>`; p.innerHTML = ""; return; }
    const room = d.room;
    d.genres = d.genres.filter((v) => rooms[room].includes(v)); d.platforms = d.platforms.filter((v) => PLATFORMS[room].includes(v));
    g.innerHTML = `<span id="genres-l">${x("Genre")} <i>${x("Pick one or two")}</i></span>${this.choice("genres", rooms[room], d.genres, true)}`;
    p.innerHTML = `<span id="platforms-l">${x(room === "Idea" ? "Shared as" : "Runs on")} <i>${x("Optional")}</i></span>${this.choice("platforms", PLATFORMS[room], d.platforms, true)}`;
    this.wireChoices(g); this.wireChoices(p);
  }

  wireChoices(scope: HTMLElement) {
    $$<HTMLElement>("[data-name]", scope).forEach((grp) => $$<HTMLElement>("button", grp).forEach((b) => b.addEventListener("click", () => {
      const name = grp.dataset.name!, v = b.dataset.v!, d = this.d;
      if (name === "room") { d.room = d.room === v ? "" : (v as Room); $$("button", grp).forEach((x) => x.setAttribute("aria-checked", String(x.dataset.v === d.room))); this.clearErr(grp); this.paintRoomParts(); }
      else if (name === "genres" && !d.genres.includes(v) && d.genres.length >= 2) { this.err(grp, "Two genres at most. Untick one first."); return; }
      else { const set = name === "genres" ? d.genres : d.platforms; if (set.includes(v)) set.splice(set.indexOf(v), 1); else set.push(v); b.setAttribute("aria-checked", String(set.includes(v))); this.clearErr(grp); }
      this.update();
    })));
  }

  err(el: HTMLElement, msg: string) {
    const f = el.closest(".fl, .fs"); if (!f) return;
    this.clearErr(el);
    f.classList.add("err");
    const id = `err-${Math.random().toString(36).slice(2, 7)}`;
    f.insertAdjacentHTML("beforeend", `<span class="ferr" id="${id}">${ic("alert")}${esc(this.t()(msg))}</span>`);
    if (el.matches("input,textarea")) { el.setAttribute("aria-invalid", "true"); el.setAttribute("aria-describedby", id); }
  }

  clearErr(el: Element) {
    const f = el.closest(".fl, .fs"); if (!f) return;
    f.classList.remove("err"); $$(".ferr", f).forEach((x) => x.remove());
    $$("[aria-invalid]", f).forEach((x) => { x.removeAttribute("aria-invalid"); x.removeAttribute("aria-describedby"); });
  }

  wire() {
    const f = $<HTMLFormElement>("form", this.root)!, d = this.d;
    $$(".rules-link", this.root).forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); this.guide.open("rules"); }));
    $$<HTMLElement>(".mode [data-mode]", this.root).forEach((b) => b.addEventListener("click", () => { d.mode = b.dataset.mode as Draft["mode"]; $$(".mode [data-mode]", this.root).forEach((x) => x.setAttribute("aria-checked", String(x === b))); this.update(); }));
    this.wireChoices($("#s-basics", this.root)!);
    f.addEventListener("input", (e) => {
      const el = e.target as HTMLInputElement, n = el.name; if (!n) return;
      const v = el.value;
      if (n === "name" || n === "line" || n === "about") d[n] = v;
      if (n === "email") d.contact.email = v; if (n === "phone") d.contact.phone = v; if (n === "lineid") d.contact.line = v;
      if (n === "dlLink") d.dl.link = v;
      if (n === "uwork") d.update.work = v; if (n === "utitle") d.update.title = v; if (n === "utext") d.update.text = v;
      this.clearErr(el);
      this.update();
    });
    f.addEventListener("change", (e) => { const el = e.target as HTMLInputElement; if (el.name === "uwork") { d.update.work = el.value; this.update(); } });
    $('[data-sw="phone"]', this.root)!.addEventListener("click", (e) => { d.contact.showPhone = !d.contact.showPhone; (e.currentTarget as HTMLElement).setAttribute("aria-checked", String(d.contact.showPhone)); this.update(); });
    $('[data-act="save"]', this.root)!.addEventListener("click", () => { Drafts.save(d); this.stamp(true); });
    $('[data-act="reset"]', this.root)!.addEventListener("click", () => {
      const b = $('[data-act="reset"]', this.root)!;
      if (this.armed) { Drafts.clear(); this.d = Drafts.blank(); this.drop(); this.render(); scrollTo({ top: 0 }); return; }
      this.armed = true; b.textContent = this.t()("Click again to clear everything");
      setTimeout(() => { this.armed = false; if (b.isConnected) b.textContent = this.t()("Start over"); }, 2500);
    });
    f.addEventListener("submit", (e) => { e.preventDefault(); this.submit(); });
  }

  drop() { [this.media, this.umedia].forEach((m) => { m.items.forEach((it) => URL.revokeObjectURL(it.url)); m.items = []; }); }

  stamp(now = false) {
    const s = $(".saved", this.root); if (!s) return; if (!this.d.savedAt) { s.textContent = ""; return; }
    const sec = Math.round((Date.now() - this.d.savedAt) / 1000);
    s.textContent = this.t()(now || sec < 10 ? "Saved just now" : sec < 60 ? `Saved ${sec} seconds ago` : `Saved ${Math.round(sec / 60)} min ago`);
  }

  checks(): Check[] {
    const d = this.d;
    if (d.mode === "update") return [
      ["Pick the project", !!d.update.work, true, ".pick", "Pick the project to update"], ["A title for the update", d.update.title.trim().length > 2, true, '[name="utitle"]', "Add a title to post"],
      ["A few words about it", d.update.text.trim().length > 10, false], ["A picture or a clip", this.umedia.items.length > 0, false]];
    return [
      ["A name", !!d.name.trim(), true, '[name="name"]', "Add a name to post"], ["One line about it", !!d.line.trim(), true, '[name="line"]', "Add one line to post"], ["A room", !!d.room, true, '[data-name="room"]', "Pick a room to post"],
      ["A cover picture", !!this.media.cover, false], ["A few words about it", d.about.trim().length > 40, false],
      ["Everyone on the team has a role", d.team.every((m) => m.role.trim()), false], ["A way to reach you", !!(d.contact.email || d.contact.line), false]];
  }

  update(save = true) {
    const t = this.t(), x = (s: string) => esc(t(s)), d = this.d;
    this.root.classList.toggle("is-update", d.mode === "update");
    $$<HTMLElement>(".cnt[data-for]", this.root).forEach((c) => { const i = $<HTMLInputElement>(`[name="${c.dataset.for}"]`, this.root)!; c.textContent = `${i.value.length} / ${i.maxLength}`; });
    const ch = this.checks(), done = ch.filter((c) => c[1]).length;
    $(".chk ul", this.root)!.innerHTML = ch.map(([s, ok, req]) => `<li class="${ok ? "ok" : ""}"><span aria-hidden="true">${ok ? "✓" : "○"}</span><span>${x(s)}${req ? ` <i>${x("Required")}</i>` : ""}</span><span class="vh">${x(ok ? ", done" : ", not yet")}</span></li>`).join("");
    $(".chk h3", this.root)!.innerHTML = `${x("Before it goes up")} <span class="cnt">${done} / ${ch.length}</span>`;
    this.preview();
    if (save) { Drafts.save(d); this.stamp(true); } else this.stamp();
  }

  preview() {
    const t = this.t(), x = (s: string) => esc(t(s)), d = this.d, body = $(".pv2__body", this.root)!;
    if (d.mode === "update") {
      const w = works.find((v) => v.id === d.update.work);
      body.innerHTML = w ? `<p style="margin:0 0 8px;font-size:13px;color:var(--t3)">${x("In the Updates of")} <span${th(w.name)}>${esc(w.name)}</span></p><div class="ups" style="margin:0"><ol><li><span><span class="new">${x("new")}</span><time>${x("today")}</time></span><div><b>${d.update.title ? esc(d.update.title) : x("Your title")}</b><p>${d.update.text ? esc(d.update.text) : x("A few words about it.")}</p></div></li></ol></div>` : `<p style="margin:0;font-size:14px;color:var(--t3)">${x("Pick a project to see the update here.")}</p>`;
      return;
    }
    const base = works.find((v) => v.room === (d.room || "Game")) || works[0];
    const w = { ...base, id: "draft", name: d.name || t("Your project's name"), maker: ME.name, scribble: "" };
    body.innerHTML = cardHtml(w, 1, t, { noRank: true, upd: "Posted just now", href: null, room: d.room || "Room" });
    const cover = this.media.cover, pic = $(".pc__pic", body);
    if (cover && pic) { const svg = $("svg", pic); if (svg) svg.outerHTML = cover.video ? `<video src="${cover.url}" muted autoplay loop playsinline style="width:100%;height:100%;object-fit:cover"></video>` : `<img src="${cover.url}" alt="" style="width:100%;height:100%;object-fit:cover">`; }
  }

  submit() {
    const ch = this.checks(), miss = ch.filter((c) => c[2] && !c[1]), d = this.d;
    $$(".fl.err, .fs.err", this.root).forEach((el) => { el.classList.remove("err"); $$(".ferr", el).forEach((e) => e.remove()); $$("[aria-invalid]", el).forEach((e) => { e.removeAttribute("aria-invalid"); e.removeAttribute("aria-describedby"); }); });
    if (miss.length) {
      miss.forEach(([, , , sel, msg]) => { const el = $(sel!, this.root); if (el) this.err(el, msg!); });
      const first = $(miss[0][3]!, this.root);
      if (first) { first.scrollIntoView({ block: "center" }); (first.matches("input,textarea") ? first : $<HTMLElement>("button, input", first))?.focus({ preventScroll: true }); }
      return;
    }
    this.done = { mode: d.mode, name: d.name, work: d.update.work };
    Drafts.clear();
    this.success();
    scrollTo({ top: 0 });
  }

  success() {
    const t = this.t(), x = (s: string) => esc(t(s)), s = this.done!;
    const w = works.find((v) => v.id === s.work);
    const head = s.mode === "update" ? `${x("Update posted to")} <span${th(w!.name)}>${esc(w!.name)}</span>` : `<span${th(s.name)}>${esc(s.name)}</span> ${x("is in the queue")}`;
    this.root.classList.remove("is-update");
    this.root.innerHTML = `<div class="pf"><section class="empty" role="status" style="grid-column:1/-1;text-align:left"><h2 style="margin:0 0 8px;font:600 24px/1.25 var(--disp);color:var(--t1)">${head}</h2>
      <p style="margin:0 0 8px">${x(s.mode === "update" ? "It shows at the top of the project's Updates." : "Hamster Nest reads every new project within two days. Once it's up, it starts in Bronze and climbs as you post updates.")}</p>
      <p style="margin:0 0 16px;font-size:13px">${x("This is a prototype, so nothing was sent.")}</p>
      <div style="display:flex;gap:8px"><a class="btn btn--line" href="${esc(BASE + Paths.profile(ME.handle))}">${x("Go to your profile")}</a><button type="button" class="btn btn--acc" data-act="again">${x("Post something else")}</button></div></section></div>`;
    $('[data-act="again"]', this.root)!.addEventListener("click", () => { this.done = null; this.d = Drafts.blank(); this.drop(); this.render(); scrollTo({ top: 0 }); });
  }

  destroy() { this.drop(); this.off.forEach((f) => f()); this.off = []; }
}

function gate(host: HTMLElement, t: T) {
  const x = (s: string) => esc(t(s));
  host.classList.remove("is-update");
  host.innerHTML = `<section class="gate"><span class="gate__ic" aria-hidden="true">✎</span>
    <h1>${x("Sign in to post your project")}</h1>
    <p>${x("Posting is free for every Hamster Hub student. Sign in and your draft is saved as you go.")}</p>
    <div class="gate__acts"><button type="button" class="post btn btn--acc">${x("Sign in")}</button><a class="ghost3 btn btn--line" href="${esc(BASE + Paths.browse())}">${x("Back to Browse")}</a></div></section>`;
  $(".gate .post", host)!.addEventListener("click", () => Session.signIn());
}

export default function Post() {
  const ref = useRef<HTMLDivElement>(null);
  const page = useRef<PostPage | null>(null);
  const guide = useRef<Guide | null>(null);
  const router = useRouter();
  const { t, lang, signedIn, ready } = useNest();
  const tRef = useRef(t);
  tRef.current = t;
  const drawn = useRef(lang);

  useEffect(() => {
    const g = new Guide(() => tRef.current);
    guide.current = g;
    const unroute = routeLinks(ref.current!, (to) => router.push(to, { transitionTypes: fwd() }));
    const hash = () => { if (page.current) g.fromHash(); };
    addEventListener("hashchange", hash);
    return () => { removeEventListener("hashchange", hash); unroute(); g.destroy(); guide.current = null; };
  }, [router]);

  useEffect(() => {
    const host = ref.current!, g = guide.current!;
    if (!ready) return;
    drawn.current = lang;
    if (!signedIn) { g.close(); gate(host, tRef.current); return; }
    const p = new PostPage(host, () => tRef.current, g);
    page.current = p;
    if (/^#(rules?(-\d+)?|after)$/.test(location.hash)) g.fromHash();
    else if (p.d.mode === "new") g.auto();
    const timer = setInterval(() => p.stamp(), 15000);
    return () => { clearInterval(timer); p.destroy(); page.current = null; host.innerHTML = ""; };
  }, [ready, signedIn]);

  useEffect(() => {
    if (!ready || drawn.current === lang) return;
    drawn.current = lang;
    guide.current?.relabel();
    if (page.current) page.current.render();
    else if (!signedIn && ref.current) gate(ref.current, tRef.current);
  }, [lang]);

  return <div id="po" ref={ref} />;
}
