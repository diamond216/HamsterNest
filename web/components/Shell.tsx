"use client";

import Link from "@/components/NestLink";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useNest } from "@/lib/nest";
import { Paths, pageOf } from "@/lib/paths";
import { Session } from "@/lib/session";
import { Store } from "@/lib/store";
import { theme, motion, lang as langPref } from "@/lib/prefs";
import { toast } from "@/lib/toast";
import { search } from "@/lib/search";
import { Nav, initNav, onRoute } from "@/lib/back";
import { works, ROOM_NAMES } from "@/lib/data/works";
import { thaiLang } from "@/lib/i18n";
import { fwd, motionOn, E, D } from "@/lib/motion";
import { startReveal } from "@/lib/reveal";
import { watchMorph } from "@/lib/morph";
import { wireLogo } from "@/lib/logo";
import { Ico, Mark, Avatar, Art, LangGroup } from "./atoms";

type Mode = "full" | "mini" | "none";
const DETAIL = ["project", "profile", "post", "settings"];
const CONTACTS: [string, string, string, boolean][] = [
  ["Facebook", "Hamster Hub", "https://www.facebook.com/", true],
  ["LINE", "@smart-school", "https://line.me/R/ti/p/@smart-school", true],
  ["Phone", "090-060-2555", "tel:0900602555", false],
  ["Instagram", "hamsterhub_ig", "https://www.instagram.com/hamsterhub_ig", true],
];
const $$ = (s: string, r: ParentNode = document) => [...r.querySelectorAll<HTMLElement>(s)];
const visible = (x: HTMLElement) => x.offsetParent !== null;

function SearchForms({ onOpenClose }: { onOpenClose: (open: boolean) => void }) {
  const { t } = useNest();
  const router = useRouter();
  const q = useSyncExternalStore(search.subscribe, () => search.value, () => "");
  const main = useRef<HTMLInputElement>(null);
  const alt = useRef<HTMLInputElement>(null);
  useEffect(() => {
    search.focus = () => { main.current?.focus(); main.current?.select(); };
    return () => { search.focus = null; };
  }, []);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = search.value.trim();
    if (search.onSubmit) return search.onSubmit(v);
    if (v) router.push(Paths.browse({ q: v }), { transitionTypes: fwd() });
  };
  const esc = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Escape") return;
    e.stopPropagation();
    if (e.currentTarget.value) search.set("");
    else if (document.body.classList.contains("srch-open")) onOpenClose(false);
    else e.currentTarget.blur();
  };
  return (
    <>
      <form className="srch" role="search" action={Paths.browse()} onSubmit={submit}>
        <svg className="ico" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 18, height: 18, color: "var(--t3)" }}>
          <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <input ref={main} type="search" name="q" placeholder={t("Search")} aria-label={t("Search Hamster Nest")} autoComplete="off" value={q} onChange={(e) => search.set(e.target.value)} onKeyDown={esc} />
        <kbd aria-hidden="true">/</kbd>
      </form>
      <div className="srch-row">
        <button type="button" className="ibtn" aria-label={t("Close search")} onClick={() => onOpenClose(false)}><Ico k="back" /></button>
        <form className="srch" role="search" action={Paths.browse()} onSubmit={submit}>
          <input ref={alt} id="srch-alt" type="search" name="q" placeholder={t("Search")} aria-label={t("Search Hamster Nest")} autoComplete="off" value={q} onChange={(e) => search.set(e.target.value)} onKeyDown={esc} />
          <button type="button" className="ibtn" style={{ width: 30, height: 30 }} aria-label={t("Clear")} onClick={() => { search.set(""); alt.current?.focus(); }}><Ico k="x" /></button>
        </form>
      </div>
    </>
  );
}

function AccountMenu({ btn, last, onClose }: { btn: HTMLElement; last: boolean; onClose: (refocus?: boolean) => void }) {
  const { user, me, t } = useNest();
  const sheet = useRef(innerWidth < 600).current;
  const ref = useRef<HTMLDivElement>(null);
  const [pos] = useState(() => { const r = btn.getBoundingClientRect(); return { right: document.documentElement.clientWidth - r.right, top: r.bottom + 4 }; });

  useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    let inerted: HTMLElement[] = [];
    if (sheet) {
      inerted = ([...document.body.children] as HTMLElement[]).filter((x) => x !== m && !x.matches("[data-am=scrim],script,.nest-toast") && !x.inert);
      inerted.forEach((x) => (x.inert = true));
    }
    const it = $$(".am__it", m); if (it.length) it[last ? it.length - 1 : 0].focus();
    return () => inerted.forEach((x) => (x.inert = false));
  }, [btn, last, sheet]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const m = ref.current; if (!m) return;
      const it = $$(".am__it", m), i = it.indexOf(document.activeElement as HTMLElement);
      const go = (k: number) => { e.preventDefault(); it[(k + it.length) % it.length].focus(); };
      if (e.key === "ArrowDown") go(i + 1);
      else if (e.key === "ArrowUp") go(i < 0 ? -1 : i - 1);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(-1);
      else if (e.key === "Escape") { e.preventDefault(); onClose(true); }
      else if (e.key === "Tab") onClose(true);
      else if (e.key === " " && i >= 0) { e.preventDefault(); it[i].click(); }
      else if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const ch = e.key.toLocaleLowerCase();
        for (let k = 1; k <= it.length; k++) {
          const x = it[(i + k) % it.length];
          if ((x.textContent || "").trim().toLocaleLowerCase().startsWith(ch)) { e.preventDefault(); x.focus(); break; }
        }
      }
    };
    const click = (e: MouseEvent) => {
      const tg = e.target as Element;
      if (tg.closest('[data-act="acct"]') || (ref.current && ref.current.contains(tg) && !tg.closest(".am__it,[data-am]"))) return;
      if (!tg.closest("[data-am=out]")) onClose(!!tg.closest("[data-am=close],[data-am=scrim]"));
    };
    const resize = () => onClose();
    addEventListener("keydown", key, true);
    document.addEventListener("click", click);
    addEventListener("resize", resize);
    return () => { removeEventListener("keydown", key, true); document.removeEventListener("click", click); removeEventListener("resize", resize); };
  }, [onClose]);

  const row = (icon: "user" | "plus" | "gear", label: string, href: string) => (
    <Link className="am__it" role="menuitem" tabIndex={-1} href={href}><Ico k={icon} /><span>{t(label)}</span></Link>
  );
  const who = (
    <div className="am__who" id="am-who"><Avatar size={40} /><span><b lang={thaiLang(me.name || user.name)}>{me.name || user.name}</b><small>@{user.handle}</small></span></div>
  );
  const items = (
    <>
      {row("user", "Your profile", Paths.profile(user.handle))}
      {row("plus", "Create", Paths.post())}
      {row("gear", "Settings", Paths.settings())}
      <div className="am__sep" role="separator" />
      <button className="am__it" role="menuitem" tabIndex={-1} type="button" data-am="out"><Ico k="out" /><span>{t("Log out")}</span></button>
    </>
  );
  return createPortal(
    sheet ? (
      <>
        <div className="sheet-scrim" data-am="scrim" />
        <div ref={ref} className="sheet acct-sheet am" id="acct-menu" role="dialog" aria-modal="true" aria-label={t("Account menu")}>
          <div className="grab" aria-hidden="true" />{who}
          <button type="button" className="x" data-am="close" aria-label={t("Close")}><Ico k="x" /></button>
          <div className="am__sep" aria-hidden="true" />
          <div role="menu" aria-labelledby="am-who">{items}</div>
        </div>
      </>
    ) : (
      <div ref={ref} className="acct-menu am" id="acct-menu" style={{ right: pos.right, top: pos.top }}>
        {who}<div className="am__sep" aria-hidden="true" /><div role="menu" aria-labelledby="am-who">{items}</div>
      </div>
    ),
    document.body,
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const nest = useNest();
  const { ready, t, signedIn, user, me, dark, history: seenIds } = nest;
  const pathname = usePathname() || "/";
  const page = pageOf(pathname);
  if (typeof window !== "undefined") { initNav(); onRoute(pathname); }
  const detail = DETAIL.includes(page);
  const [mode, setMode] = useState<Mode>("full");
  const [drawer, setDrawer] = useState(false);
  const [acct, setAcct] = useState<{ btn: HTMLElement; last: boolean } | null>(null);
  const expanded = useRef<boolean | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const drawerRef = useRef(false);
  drawerRef.current = drawer;
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const layout = useCallback(() => {
    const w = innerWidth, ph = w < 900, b = document.body;
    b.classList.toggle("ph", ph); b.classList.toggle("dk", !ph);
    b.classList.toggle("detail", detail);
    b.classList.toggle("signed", Session.signedIn);
    const stored = Store.get("nest-menu");
    let m: Mode;
    if (ph || page === "project") m = "none";
    else if (w >= 1280) m = (expanded.current ?? stored !== "mini") ? "full" : "mini";
    else m = expanded.current ? "full" : "mini";
    if (drawerRef.current) return;
    setMode(m);
    b.classList.toggle("m-mini", m === "mini");
    b.classList.toggle("m-none", m === "none");
  }, [detail, page]);

  useLayoutEffect(() => { layout(); }, [layout, signedIn, ready]);

  useEffect(() => {
    document.body.dataset.page = page;
    const q0 = new URLSearchParams(location.search).get("q");
    if (q0 && !search.value) search.set(q0);
    const root = document.documentElement, main = document.getElementById("main");
    if (Nav.came) { root.classList.remove("ld"); main?.removeAttribute("aria-busy"); return; }
    root.classList.add("ld"); main?.setAttribute("aria-busy", "true");
    const since = Nav.started ? performance.now() - Nav.started : performance.now();
    const id = setTimeout(() => { root.classList.remove("ld"); main?.removeAttribute("aria-busy"); }, Math.max(0, 600 - since));
    return () => clearTimeout(id);
  }, [pathname, page]);

  const openDrawer = useCallback(() => {
    lastFocus.current = document.activeElement as HTMLElement | null;
    drawerRef.current = true;
    const b = document.body;
    b.classList.add("m-drawer"); b.classList.remove("m-none", "m-mini", "d-out");
    setDrawer(true);
  }, []);
  const closeDrawer = useCallback(() => {
    if (!drawerRef.current) return;
    drawerRef.current = false;
    const b = document.body;
    const finish = () => { b.classList.remove("m-drawer", "d-out"); setDrawer(false); layout(); };
    lastFocus.current?.focus?.();
    if (motionOn()) { b.classList.add("d-out"); setTimeout(() => { if (!drawerRef.current) finish(); }, D.short); }
    else finish();
  }, [layout]);
  useEffect(() => { if (drawer) document.querySelector<HTMLElement>('#side [data-act="menu-close"]')?.focus(); }, [drawer]);
  useEffect(() => { closeDrawer(); }, [pathname, closeDrawer]);

  const sbFold = useRef(0);
  const sbEnd = useRef(0);
  const toggleMenu = useCallback(() => {
    const w = innerWidth, b = document.body;
    if (w < 900 || page === "project") return drawerRef.current ? closeDrawer() : openDrawer();
    const settle = () => { clearTimeout(sbEnd.current); sbEnd.current = window.setTimeout(() => b.classList.remove("sb-anim"), D.medium + 50); };
    if (sbFold.current) {
      clearTimeout(sbFold.current); sbFold.current = 0;
      expanded.current = true; if (w >= 1280) Store.set("nest-menu", "full");
      b.classList.remove("sb-narrow", "sb-out"); settle();
      return;
    }
    const toMini = modeRef.current === "full";
    if (w >= 1280) { expanded.current = !toMini; Store.set("nest-menu", toMini ? "mini" : "full"); }
    else expanded.current = !toMini;
    if (!motionOn()) { b.classList.remove("sb-anim", "sb-narrow", "sb-out"); layout(); dispatchEvent(new Event("resize")); return; }
    const flip = (change: () => void) => {
      const ic = $$("#side > .si .ico"), r0 = ic.map((i) => i.getBoundingClientRect());
      change();
      ic.forEach((i, k) => {
        const r = i.getBoundingClientRect(), dx = r0[k].left - r.left, dy = r0[k].top - r.top;
        if (dx || dy) i.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], { duration: D.medium, easing: E.move });
      });
    };
    const reveal = () => { void b.offsetWidth; b.classList.remove("sb-nt"); requestAnimationFrame(() => b.classList.remove("sb-out")); };
    clearTimeout(sbEnd.current);
    b.classList.add("sb-anim");
    if (toMini) {
      b.classList.add("sb-narrow", "sb-out");
      sbFold.current = window.setTimeout(() => {
        sbFold.current = 0;
        flip(() => { b.classList.add("sb-nt"); layout(); b.classList.remove("sb-narrow"); });
        reveal(); dispatchEvent(new Event("resize")); settle();
      }, D.medium);
    } else {
      flip(() => { b.classList.add("sb-out", "sb-nt"); layout(); });
      reveal(); dispatchEvent(new Event("resize")); settle();
    }
  }, [page, layout, openDrawer, closeDrawer]);

  const openSearch = useCallback(() => { document.body.classList.add("srch-open"); document.getElementById("srch-alt")?.focus(); }, []);
  const closeSearch = useCallback(() => { document.body.classList.remove("srch-open"); document.querySelector<HTMLElement>('[data-act="search"]')?.focus(); }, []);
  const searchOpenClose = useCallback((open: boolean) => (open ? openSearch() : closeSearch()), [openSearch, closeSearch]);

  const acctOut = useRef(0);
  const closeAcct = useCallback((refocus?: boolean) => {
    const done = () => { acctOut.current = 0; setAcct((cur) => { if (cur && refocus) setTimeout(() => cur.btn.focus(), 0); return null; }); };
    const el = document.getElementById("acct-menu");
    if (!el || !motionOn()) { clearTimeout(acctOut.current); return done(); }
    if (el.dataset.out) return;
    el.dataset.out = "1";
    const sc = document.querySelector<HTMLElement>("[data-am=scrim]"); if (sc) sc.dataset.out = "1";
    acctOut.current = window.setTimeout(done, D.short);
  }, []);
  const reopenAcct = useCallback(() => {
    const el = document.getElementById("acct-menu");
    if (!el?.dataset.out || !acctOut.current) return false;
    clearTimeout(acctOut.current); acctOut.current = 0;
    delete el.dataset.out;
    const sc = document.querySelector<HTMLElement>("[data-am=scrim]"); if (sc) delete sc.dataset.out;
    return true;
  }, []);
  useEffect(() => { closeAcct(); }, [me, pathname, closeAcct]);

  useEffect(() => {
    const m = document.getElementById("main");
    if (!m) return;
    const r = startReveal(m);
    const unmorph = watchMorph();
    return () => { r.stop(); unmorph(); };
  }, []);

  const logoFirst = useRef(true);
  useEffect(() => {
    if (!ready) return;
    const first = logoFirst.current && !Nav.came;
    logoFirst.current = false;
    return wireLogo(first);
  }, [ready]);

  const showHistory = useCallback(() => {
    const h = document.getElementById("side-hist"); if (!h) return;
    if (modeRef.current === "mini") { expanded.current = true; layout(); dispatchEvent(new Event("resize")); }
    requestAnimationFrame(() => { h.scrollIntoView({ behavior: motion.on ? "smooth" : "auto", block: "nearest" }); h.focus({ preventScroll: true }); });
  }, [layout]);
  const showAbout = useCallback(() => {
    if (modeRef.current === "mini") { expanded.current = true; layout(); dispatchEvent(new Event("resize")); }
    else if (modeRef.current !== "full" && !drawerRef.current) openDrawer();
    requestAnimationFrame(() => {
      const sf = document.querySelector<HTMLElement>("#side .sfoot"); if (!sf) return;
      sf.scrollIntoView({ behavior: motion.on ? "smooth" : "auto", block: "end" }); sf.focus({ preventScroll: true });
    });
  }, [layout, openDrawer]);
  useEffect(() => {
    if (!ready || location.hash !== "#about") return;
    const id = setTimeout(showAbout, 0);
    return () => clearTimeout(id);
  }, [ready, showAbout]);

  useEffect(() => {
    const logout = () => {
      setAcct(null);
      Session.signOut(); toast("Logged out");
      setTimeout(() => { const b = [...$$(".tb [data-in]"), ...$$(".tb [data-act=menu]")].find(visible); b?.focus(); }, 0);
    };
    const click = (e: MouseEvent) => {
      const tg = e.target as Element;
      if (tg.closest("[data-am=out]")) return logout();
      const a = tg.closest<HTMLAnchorElement>('a[href="#"]');
      if (a && !a.hasAttribute("data-in")) { e.preventDefault(); toast(`"${(a.textContent || "").trim()}" isn't built yet`); return; }
      const about = tg.closest('#side a[href$="#about"]');
      if (about && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); showAbout(); return; }
      const el = tg.closest<HTMLElement>("[data-in],[data-act=logout],.thm,.sw[data-sw],.lang button");
      if (!el) return;
      if (el.matches("[data-in]")) { e.preventDefault(); Session.signIn(); toast(`Signed in as ${Session.user.name}`); return; }
      if (el.matches("[data-act=logout]")) { Session.signOut(); toast("Logged out"); return; }
      if (el.matches(".thm,.sw[data-sw=theme]")) return theme.set(!theme.dark);
      if (el.matches(".sw[data-sw=anim]")) { const f = document.activeElement === el; motion.toggle(); if (f) setTimeout(() => document.querySelector<HTMLElement>(".sw[data-sw=anim]")?.focus(), 0); return; }
      if (el.matches(".lang button")) return langPref.set(el.dataset.lang === "th" ? "th" : "en");
    };
    const press = (el: Element | null) => {
      const x = el as (HTMLElement & { _pt?: ReturnType<typeof setTimeout> }) | null; if (!x) return;
      x.classList.remove("press"); void x.offsetWidth; x.classList.add("press");
      clearTimeout(x._pt); x._pt = setTimeout(() => x.classList.remove("press"), 520);
    };
    const sideBtn = (tg: EventTarget | null) => (tg as Element | null)?.closest?.("#side .si, #side .btn, #side .ibtn, #side .lang button, #side .sw") ?? null;
    const down = (e: PointerEvent) => press(sideBtn(e.target));
    const key = (e: KeyboardEvent) => {
      if (document.getElementById("acct-menu")) return;
      if (e.key === "Enter" || e.key === " ") press(sideBtn(e.target));
      const ab = (e.target as Element | null)?.closest?.('[data-act="acct"]') as HTMLElement | null;
      if (ab && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); if (!reopenAcct()) setAcct({ btn: ab, last: e.key === "ArrowUp" }); return; }
      if (e.key === "Escape" && drawerRef.current) { closeDrawer(); return; }
      if (e.key === "Tab" && drawerRef.current) {
        const f = $$("#side a[href], #side button").filter(visible);
        if (f.length) {
          if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
        }
      }
      const a = document.activeElement as HTMLElement | null, typing = !!a && (a.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName));
      if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && search.focus) {
        e.preventDefault();
        if (document.body.classList.contains("ph")) openSearch(); else search.focus();
      }
    };
    let lastY = scrollY;
    const scroll = () => {
      const b = document.body;
      if (b.classList.contains("ph")) {
        const y = scrollY, down = y > lastY && y > 60;
        if (Math.abs(y - lastY) > 4) b.classList.toggle("scr-down", down);
        lastY = y;
      } else b.classList.remove("scr-down");
    };
    const backl = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a.backl");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !Nav.prev) return;
      e.preventDefault(); history.back();
    };
    document.addEventListener("click", click);
    document.addEventListener("click", backl);
    document.addEventListener("pointerdown", down);
    addEventListener("keydown", key);
    addEventListener("resize", layout);
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      document.removeEventListener("click", click);
      document.removeEventListener("click", backl);
      document.removeEventListener("pointerdown", down);
      removeEventListener("keydown", key);
      removeEventListener("resize", layout);
      removeEventListener("scroll", scroll);
    };
  }, [layout, closeDrawer, openSearch, showAbout, reopenAcct]);

  const cur = ({ home: "home", browse: "browse", devlogs: "logs" } as Record<string, string>)[page] || "";
  const si = (k: "home" | "browse" | "logs", label: string, href: string) => (
    <Link className="si" href={href} aria-current={cur === k ? "page" : undefined}><Ico k={k} /><span>{t(label)}</span></Link>
  );
  const seen = seenIds.map((id) => works.find((w) => w.id === id)).filter((w) => !!w);
  const name = me.name || user.name;
  const acctBtn = (cls: string) => (
    <button type="button" className={cls} data-act="acct" aria-haspopup="menu" aria-expanded={!!acct} aria-controls="acct-menu" aria-label={t(`Account menu, ${user.name}`)}
      onClick={(e) => { const b = e.currentTarget; if (reopenAcct()) return; if (acct) closeAcct(true); else setAcct({ btn: b, last: false }); }}>
      <Avatar size={32} />
    </button>
  );

  return (
    <>
      <a className="skip" href="#main">{t("Skip to content")}</a>
      <header className="tb" id="tb">
        {ready && (
          <>
            <div className="tb__l">
              <button type="button" className="ibtn" data-act="menu" aria-label={t("Menu")} aria-expanded={drawer} aria-controls="side" onClick={toggleMenu}><Ico k="menu" /></button>
              <Link className="mark" href={Paths.home()} aria-label={t("Hamster Nest home")}><Mark /><span className="mark__w">Hamster Nest</span></Link>
            </div>
            <SearchForms onOpenClose={searchOpenClose} />
            <div className="tb__r">
              <button type="button" className="ibtn ph-only" data-act="search" aria-label={t("Search")} onClick={openSearch}><Ico k="search" /></button>
              {signedIn && acctBtn("ibtn ph-only acct-ph")}
              <LangGroup />
              <button type="button" className="ibtn thm" aria-pressed={dark} aria-label={t("Dark theme")} title={t("Dark theme")}><Ico k="sun" cls="ico thm__sun" /><Ico k="moon" cls="ico thm__moon" /></button>
              {signedIn ? (
                <>
                  <Link className="btn btn--line" href={Paths.post()}><Ico k="plus" />{t("Create")}</Link>
                  <span className="acct-wrap">{acctBtn("acct")}</span>
                </>
              ) : (
                <>
                  <a className="btn btn--ghost" href="#" data-in="">{t("Log in")}</a>
                  <a className="btn btn--ink" href="#" data-in="">{t("Sign up")}</a>
                </>
              )}
            </div>
          </>
        )}
      </header>
      <nav className="side" id="side" aria-label={t("Main")}>
        {ready && (
          <>
            <div className="drawer-head">
              <button type="button" className="ibtn" data-act="menu-close" aria-label={t("Close menu")} onClick={closeDrawer}><Ico k="menu" /></button>
              <span className="mark"><Mark /></span>
            </div>
            {signedIn && (
              <div className="dacct">
                <div className="who">
                  <Link href={Paths.profile(user.handle)}><Avatar size={40} /><span><b lang={thaiLang(name)}>{name}</b><small>{t("View your profile")}</small></span></Link>
                  <button type="button" className="btn btn--line" data-act="logout">{t("Log out")}</button>
                </div>
                <Link className="btn btn--line post" href={Paths.post()}><Ico k="plus" />{t("Create")}</Link>
                <hr />
              </div>
            )}
            {si("home", "Home", Paths.home())}{si("browse", "Browse", Paths.browse())}{si("logs", "Dev logs", Paths.devlogs())}
            <div className="mini-only"><hr /><a className="si" href="#side-hist" data-act="history" onClick={(e) => { e.preventDefault(); showHistory(); }}><Ico k="history" /><span>{t("Browsing history")}</span></a></div>
            <div className="full-only">
              <hr /><h4 id="side-hist" tabIndex={-1}>{t("Browsing history")}</h4>
              {seen.length ? seen.slice(0, 5).map((w) => (
                <Link key={w.id} className="si" href={Paths.project(w.id)}>
                  <Art id={w.id} className="thumb" />
                  <span lang={thaiLang(w.name)} style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{w.name}</span>
                </Link>
              )) : <p className="side__foot" style={{ marginTop: 0 }}>{t("No projects viewed yet")}</p>}
              <hr /><h4>{t("Rooms")}</h4>
              {ROOM_NAMES.map((r) => (
                <Link key={r} className="si" href={Paths.browse({ room: r })}><span>{t(r)}</span><small>{works.filter((w) => w.room === r).length}</small></Link>
              ))}
              <div className="drawer-extra">
                <hr />
                <div style={{ display: "flex", gap: 10, alignItems: "center", padding: "4px 12px" }}><LangGroup /></div>
                <div className="drow"><span id="thm-l">{t("Dark theme")}</span><button type="button" className="sw" data-sw="theme" role="switch" aria-checked={dark} aria-labelledby="thm-l"><i /></button></div>
                {!signedIn && (
                  <div style={{ display: "flex", gap: 8, padding: 12 }}>
                    <a className="btn btn--line" href="#" data-in="" style={{ flex: 1 }}>{t("Log in")}</a>
                    <a className="btn btn--acc" href="#" data-in="" style={{ flex: 1 }}>{t("Sign up")}</a>
                  </div>
                )}
              </div>
              <hr />
              <section className="sfoot" tabIndex={-1} aria-label={t("About Hamster Nest")}>
                <p><b>Hamster Nest</b><br /><span>{t("by Hamster Hub, a technology community")}</span></p>
                <p className="sfoot__c">
                  {CONTACTS.map(([k, v, href, ext], i) => (
                    <Fragment key={k}>
                      {i > 0 && <span aria-hidden="true"> · </span>}
                      <a href={href} {...(ext ? { target: "_blank", rel: "noopener" } : {})} aria-label={t(`${k}: ${v}${ext ? " (opens in a new tab)" : ""}`)}>{k === "Phone" ? v : k}</a>
                    </Fragment>
                  ))}
                </p>
                <p><Link href={Paths.settings()}>{t("Settings")}</Link></p>
                <p>{t("Projects, names and numbers on this page are sample data.")}</p>
              </section>
            </div>
          </>
        )}
      </nav>
      {drawer && <div className="d-scrim" onClick={closeDrawer} />}
      <main className="main" id="main" tabIndex={-1}>{ready ? children : null}</main>
      {acct && <AccountMenu btn={acct.btn} last={acct.last} onClose={closeAcct} />}
    </>
  );
}
