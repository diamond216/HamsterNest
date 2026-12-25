"use client";

import Link from "@/components/NestLink";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useNest } from "@/lib/nest";
import { Paths } from "@/lib/paths";
import { search } from "@/lib/search";
import { tiers, works, type TierId, type Work } from "@/lib/data/works";
import { draw } from "@/lib/art";
import { icHtml } from "@/lib/icons";
import { thaiLang } from "@/lib/i18n";
import { ROOMS, SORTS, defaultText, matches, sortWorks, type Filter, type SortKey, type Tab } from "@/lib/feed";
import { wireCards } from "@/lib/card-plate";
import { readFeedState, restoreScroll, watchFeedState } from "@/lib/feed-state";
import { RankIcon } from "./atoms";
import { motionOn, E, D } from "@/lib/motion";
import { reveal } from "@/lib/reveal";

type T = (s: string) => string;
export type FeedConfig<I> = {
  title: string;
  h: "h1" | "h2";
  per?: () => number;
  onSubmit?: (q: string) => void;
  items?: I[];
  of?: (x: I) => Work;
  text?: (x: I) => string;
  noun?: [string, string];
  noRank?: boolean;
  render?: (host: HTMLElement, list: I[], t: T) => void;
  skel?: (host: HTMLElement, n: number) => void;
};
type Saved = { shown?: number; y?: number; tab?: string; ranks?: string[]; sort?: string };

const isPhone = () => innerWidth < 900;
const tierName = (id: TierId) => tiers.find((x) => x.id === id)!.name;

function Card({ w, i, did, t }: { w: Work; i: number; did: string; t: T }) {
  const rank = tierName(w.tier);
  const pic = draw(w, i % 7) + (w.video ? `<span class="pc__vtag">${icHtml("play")}${t("Video")}</span>` : "");
  return (
    <div className="pc" data-id={w.id}>
      <span className="pc__hl" aria-hidden="true"><span className="sp" /><span className="pc__more" /></span>
      <Link className="pc__link" href={Paths.project(w.id)} aria-describedby={did}>
        <span className="pc__pic" aria-hidden="true" dangerouslySetInnerHTML={{ __html: pic }} />
        <span className="pc__row">
          <h3 className="pc__name" lang={thaiLang(w.name)}>{w.name}<span className="vh">{t(`, ${rank}`)}</span></h3>
          <span className="pc__rk" title={t(rank)}><RankIcon id={w.tier} size={18} /></span>
          <span className="tag" data-room={w.room}>{t(w.room)}</span>
        </span>
        <span className="pc__meta"><span className="pc__by" lang={thaiLang(w.maker)}>{w.maker}</span>
        <span className="pc__upd">{t(`Updated ${w.update.when}`)}</span></span>
      </Link>
      <span className="vh" id={did}>{t(w.blurb)}</span>
    </div>
  );
}

function CategoryIcon({ room }: { room: Tab }) {
  if (room === "Game") {
    return (
      <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="6" width="20" height="12" rx="4" />
        <path d="M6 12h4M8 10v4M15.5 11h.01M18 13h.01" />
      </svg>
    );
  }
  if (room === "IoT") {
    return (
      <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="6" y="6" width="12" height="12" rx="2" />
        <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3" />
      </svg>
    );
  }
  if (room === "Web") {
    return (
      <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
      </svg>
    );
  }
  return (
    <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

const Sk = () => <div className="pc pc--sk" aria-hidden="true"><span className="pc__pic sk" /><span className="sk sk--t" /><span className="sk sk--s" /></div>;

export function Feed<I = Work>(cfg: FeedConfig<I>) {
  const { t, lang } = useNest();
  const pathname = usePathname() || "/";
  const uid = useId().replace(/:/g, "");
  const items = useMemo(() => cfg.items || (works as unknown as I[]), [cfg.items]);
  const of = cfg.of || ((x: I) => x as unknown as Work);
  const text = cfg.text || ((x: I) => defaultText(of(x)));
  const noun = cfg.noun || ["project", "projects"];
  const per = useCallback(() => (cfg.per ? cfg.per() : isPhone() ? 8 : 16), [cfg]);

  const q = useSyncExternalStore(search.subscribe, () => search.value, () => "");
  const [ready, setReady] = useState(false);
  const [f, setF] = useState<Omit<Filter, "q">>({ tab: "All", ranks: [], sort: "new" });
  const [shown, setShown] = useState(16);
  const [skel, setSkel] = useState(0);
  const [sortOpen, setSortOpen] = useState(false);
  const [filtOpen, setFiltOpen] = useState(false);
  const [filtLeave, setFiltLeave] = useState(false);
  const [phone, setPhone] = useState(false);
  const gen = useRef(0);
  const restoreY = useRef(0);
  const lastY = useRef(0);
  const loaded = useRef(false);
  const live = useRef({ shown, f });
  live.current = { shown, f };
  const chipsRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);
  const sortBtn = useRef<HTMLButtonElement>(null);
  const filtBtn = useRef<HTMLButtonElement>(null);
  const hv = useRef<ReturnType<typeof wireCards> | null>(null);
  const fade = useRef(false);
  const pillArm = useRef(false);
  const pillPrev = useRef({ tab: "All" as Tab, ranks: "" });

  useEffect(() => {
    const P = new URLSearchParams(location.search);
    search.set(P.get("q") || "");
    const room = P.get("room") || "";
    const next: Omit<Filter, "q"> = { tab: ROOMS.find((r) => r.toLowerCase() === room.toLowerCase()) || "All", ranks: [], sort: "new" };
    let n = per();
    const back = readFeedState<Saved>(pathname);
    if (back) {
      if (!P.has("room") && (back.tab === "All" || ROOMS.includes(back.tab as never))) next.tab = back.tab as Tab;
      if (!cfg.noRank && Array.isArray(back.ranks)) next.ranks = back.ranks.filter((r): r is TierId => tiers.some((x) => x.id === r));
      if (!cfg.items && SORTS.some(([v]) => v === back.sort)) next.sort = back.sort as SortKey;
      if ((back.shown || 0) > n) n = back.shown!;
      restoreY.current = back.y || 0;
    }
    setF(next); setShown(n); setPhone(isPhone()); setReady(true);
    lastY.current = scrollY;
    const onScroll = () => { lastY.current = scrollY; };
    addEventListener("scroll", onScroll, { passive: true });
    const unwatch = watchFeedState(pathname, () => !loaded.current ? null : ({ shown: live.current.shown, y: lastY.current, tab: live.current.f.tab, ranks: live.current.f.ranks, sort: live.current.f.sort }));
    const onResize = () => setPhone(isPhone());
    addEventListener("resize", onResize);
    search.onSubmit = cfg.onSubmit || null;
    return () => {
      unwatch(); removeEventListener("scroll", onScroll); removeEventListener("resize", onResize);
      search.onSubmit = null;
      document.documentElement.style.scrollPaddingTop = "";
    };
  }, []);

  useLayoutEffect(() => {
    const ranks = f.ranks.join(), prev = pillPrev.current;
    pillPrev.current = { tab: f.tab, ranks };
    if (!pillArm.current) return;
    pillArm.current = false;
    const bar = chipsRef.current;
    const g = prev.tab !== f.tab ? bar?.querySelector<HTMLElement>(".chips__g:not(.chips__g--rk)") : prev.ranks !== ranks ? bar?.querySelector<HTMLElement>(".chips__g--rk") : null;
    if (!g || !motionOn() || !g.animate) return;
    g.animate([{ opacity: 0, transform: "scale(0.9)" }, { opacity: 1, transform: "scale(1.04)", offset: 0.6 }, { opacity: 1, transform: "scale(1)" }], { duration: D.short, easing: E.out, pseudoElement: "::before" });
  }, [f.tab, f.ranks]);

  const firstQ = useRef(true);
  useEffect(() => {
    if (!ready) return;
    if (firstQ.current) { firstQ.current = false; return; }
    fade.current = true; reveal.settle();
    gen.current++; setSkel(0); setShown(per());
  }, [q, ready]);

  const outFade = useRef<Animation | null>(null);
  const queued = useRef<((x: Omit<Filter, "q">) => Omit<Filter, "q">)[]>([]);
  const flush = () => {
    const fns = queued.current; queued.current = [];
    fade.current = true; reveal.settle(); gen.current++; setSkel(0); setShown(per());
    setF((x) => fns.reduce((a, k) => k(a), x));
  };
  const change = (fn: (x: Omit<Filter, "q">) => Omit<Filter, "q">) => {
    queued.current.push(fn);
    const g = gridRef.current;
    if (!g || !motionOn() || !g.animate) { outFade.current?.cancel(); outFade.current = null; return flush(); }
    if (outFade.current?.playState === "running") return;
    outFade.current?.cancel();
    const out = g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D.medium / 2, easing: E.soft, fill: "forwards" });
    out.onfinish = flush;
    outFade.current = out;
  };

  useEffect(() => {
    const el = chipsRef.current; if (!el) return;
    const pad = () => { const top = parseFloat(getComputedStyle(el).top); document.documentElement.style.scrollPaddingTop = `${(isNaN(top) ? 0 : top) + el.offsetHeight + 12}px`; };
    pad();
    const ro = new ResizeObserver(pad); ro.observe(el);
    addEventListener("resize", pad);
    return () => { ro.disconnect(); removeEventListener("resize", pad); };
  }, []);

  useEffect(() => {
    const g = gridRef.current; if (!g || cfg.render) return;
    hv.current = wireCards(g);
    return () => { hv.current?.destroy(); hv.current = null; };
  }, [ready]);

  const list = useMemo(() => {
    const hit = items.filter((x) => matches(x, { ...f, q }, of, text));
    return cfg.items ? hit : (sortWorks(hit as unknown as Work[], f.sort) as unknown as I[]);
  }, [items, f, q]);
  const total = list.length;
  const hasMore = total > shown;
  const visible = useMemo(() => list.slice(0, shown), [list, shown]);

  useLayoutEffect(() => { hv.current?.hide(); }, [visible, lang]);

  const fadeT = useRef(0);
  useLayoutEffect(() => {
    if (!fade.current || outFade.current?.playState === "running") return;
    fade.current = false;
    outFade.current?.cancel(); outFade.current = null;
    const g = gridRef.current;
    if (!g || !motionOn()) { g?.classList.remove("is-fade"); return; }
    g.classList.remove("is-fade");
    void g.offsetWidth;
    g.classList.add("is-fade");
    clearTimeout(fadeT.current);
    fadeT.current = window.setTimeout(() => g.classList.remove("is-fade"), D.medium + 40);
  }, [list, f, q]);

  useLayoutEffect(() => {
    const g = gridRef.current;
    if (!ready || !cfg.render || !g || !visible.length) return;
    cfg.render(g, visible, t);
  }, [ready, visible, t, phone]);

  useLayoutEffect(() => {
    const g = gridRef.current;
    if (skel && cfg.skel && g && visible.length) cfg.skel(g, skel);
  }, [skel]);

  useEffect(() => {
    if (!ready) return;
    loaded.current = true;
    const y = restoreY.current; restoreY.current = 0;
    if (y > 0) restoreScroll(y);
  }, [ready]);

  useEffect(() => {
    const m = moreRef.current; if (!ready || !m || !hasMore || skel) return;
    const g = gen.current;
    let timer = 0;
    const io = new IntersectionObserver((es) => {
      if (timer || !es.some((e) => e.isIntersecting)) return;
      setSkel(Math.min(per(), total - shown));
      timer = window.setTimeout(() => { if (g !== gen.current) return; setShown((n) => n + per()); setSkel(0); }, 450);
    }, { rootMargin: "0px 0px 400px 0px" });
    io.observe(m);
    return () => { io.disconnect(); if (timer && g !== gen.current) clearTimeout(timer); };
  }, [ready, hasMore, shown, total, skel]);

  useEffect(() => {
    if (!sortOpen) return;
    const off = (e: PointerEvent) => { if (sortRef.current && !sortRef.current.contains(e.target as Node)) setSortOpen(false); };
    document.addEventListener("pointerdown", off);
    const m = sortRef.current;
    (m?.querySelector<HTMLElement>('.sortd__o[aria-selected="true"]') || m?.querySelector<HTMLElement>(".sortd__o"))?.focus();
    return () => document.removeEventListener("pointerdown", off);
  }, [sortOpen]);

  const closeFilt = () => {
    if (!filtOpen || filtLeave) return;
    if (!motionOn()) { setFiltOpen(false); return; }
    setFiltLeave(true);
    setTimeout(() => { setFiltOpen(false); setFiltLeave(false); }, D.short);
  };
  useEffect(() => {
    if (!filtOpen) return;
    const off = (e: PointerEvent) => { if (chipsRef.current && !chipsRef.current.contains(e.target as Node)) closeFilt(); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { closeFilt(); filtBtn.current?.focus(); } };
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", off); document.removeEventListener("keydown", esc); };
  }, [filtOpen]);

  const closeSort = (focus: boolean) => { setSortOpen(false); if (focus) sortBtn.current?.focus(); };
  const pickSort = (v: SortKey) => { closeSort(true); if (v !== f.sort) change((x) => ({ ...x, sort: v })); };
  const sortKey = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const o = (e.target as Element).closest<HTMLElement>(".sortd__o"); if (!o) return;
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>(".sortd__o")], i = all.indexOf(o), go = (j: number) => all[(j + all.length) % all.length].focus();
    if (e.key === "ArrowDown") { e.preventDefault(); go(i + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); go(i - 1); }
    else if (e.key === "Home") { e.preventDefault(); go(0); }
    else if (e.key === "End") { e.preventDefault(); go(all.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickSort(o.dataset.sort as SortKey); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeSort(true); }
    else if (e.key === "Tab") setSortOpen(false);
  };
  const reset = () => { search.set(""); change((x) => ({ ...x, ranks: [] })); };

  const qt = q.trim();
  const H = cfg.h;
  const curSort = SORTS.find(([k]) => k === f.sort) || SORTS[0];
  const sid = `sortd-${uid}`;
  const empty: ReactNode = (
    <p className="empty" style={{ gridColumn: "1/-1" }}>
      {t(`No ${noun[1]} match “${qt || "these filters"}”`)}
      <button type="button" className="btn btn--line" data-c="reset" onClick={reset}>{t("Clear")}</button>
    </p>
  );

  return (
    <>
      <div className={`chips${filtOpen ? " chips--open" : ""}${filtLeave ? " chips--leave" : ""}`} role="toolbar" aria-label={t("Categories and ranks")} ref={chipsRef}>
        <button ref={filtBtn} type="button" className="fbtn" aria-expanded={filtOpen && !filtLeave} aria-controls={`chips-${uid}`} onClick={() => (filtOpen ? closeFilt() : setFiltOpen(true))}>
          <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          <span>{t("Filters")}</span>
          {(f.tab !== "All" || f.ranks.length > 0) && <b className="fbtn__n" aria-label={`${(f.tab !== "All" ? 1 : 0) + f.ranks.length}`}>{(f.tab !== "All" ? 1 : 0) + f.ranks.length}</b>}
          <svg className="ico fbtn__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <div className="chips__panel" id={`chips-${uid}`}>
        <div className="chips__g" role="group" aria-label={t("Categories")}>
          {(["All", ...ROOMS] as Tab[]).map((r) => (
            <button key={r} type="button" className="chip" data-room={r} aria-pressed={f.tab === r} onClick={() => { if (r !== f.tab) pillArm.current = true; change((x) => ({ ...x, tab: r })); }}>
              <CategoryIcon room={r} />
              <span>{t(r === "All" ? "All categories" : r)}</span>
            </button>
          ))}
        </div>
        {!cfg.noRank && (
          <div className="chips__g chips__g--rk" role="group" aria-label={t("Ranks")}>
            <button type="button" className="chip" data-rank="all" aria-pressed={!f.ranks.length} onClick={() => { if (f.ranks.length) { pillArm.current = true; change((x) => ({ ...x, ranks: [] })); } }}>{t("All ranks")}</button>
            {tiers.map((x) => (
              <button key={x.id} type="button" className="chip" data-rank={x.id} aria-pressed={f.ranks.includes(x.id)}
                onClick={() => { if (!(f.ranks.length === 1 && f.ranks[0] === x.id)) { pillArm.current = true; change((y) => ({ ...y, ranks: [x.id] })); } }}>
                <RankIcon id={x.id} />{t(x.name)}
              </button>
            ))}
          </div>
        )}
        </div>
      </div>
      <div className={`sh${qt ? " res" : ""}`}>
        <H className="sh__t">{qt ? t(`Results for “${qt}”`) : t(cfg.title)}</H>
        {H === "h1" && <h2 className="vh">{t("Projects")}</h2>}
        <span className="sort-host">
          {!cfg.items && (
            <div className="sortd" ref={sortRef}>
              <span className="vh" id={`${sid}-l`}>{t("Sort projects")}</span>
              <button ref={sortBtn} type="button" className="sortd__btn" aria-haspopup="listbox" aria-expanded={sortOpen} aria-controls={`${sid}-m`} aria-labelledby={`${sid}-l ${sid}-v`}
                onClick={() => setSortOpen((o) => !o)}
                onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setSortOpen(true); } }}>
                <span className="sortd__k">{t("Sort")}</span>
                <span className="sortd__v" id={`${sid}-v`} data-v={curSort[0]}>{t(curSort[1])}</span>
                <svg className="ico sortd__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
              <ul className="sortd__menu" id={`${sid}-m`} role="listbox" aria-label={t("Sort projects")} hidden={!sortOpen} onKeyDown={sortKey}>
                {SORTS.map(([v, l]) => (
                  <li key={v} role="option" className="sortd__o" data-sort={v} tabIndex={-1} aria-selected={v === curSort[0]} onClick={() => pickSort(v)}>
                    <span>{t(l)}</span>
                    <svg className="ico sortd__ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </span>
      </div>
      {cfg.render ? (
        ready && visible.length
          ? <div key="mas" className="mas" ref={gridRef} aria-busy={skel ? true : undefined} />
          : <div key="mas-e" className="mas">{ready && empty}</div>
      ) : (
        <div className="grid" ref={gridRef} aria-busy={skel ? true : undefined}>
          {ready && (visible.length
            ? (visible as unknown as Work[]).map((w, i) => <Card key={w.id} w={w} i={i} did={`pcd-${uid}-${w.id}`} t={t} />)
            : empty)}
          {ready && skel > 0 && Array.from({ length: skel }, (_, i) => <Sk key={`sk${i}`} />)}
        </div>
      )}
      <div className="more" ref={moreRef} hidden={!ready || !hasMore} aria-hidden="true" />
    </>
  );
}
