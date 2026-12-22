"use client";

import Link from "@/components/NestLink";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useReducer, useRef, useState } from "react";
import { Feed } from "@/components/Feed";
import { Ico } from "@/components/atoms";
import { useNest } from "@/lib/nest";
import { Paths, asset } from "@/lib/paths";
import { works, type Work } from "@/lib/data/works";
import { draw } from "@/lib/art";
import { thaiLang } from "@/lib/i18n";
import { motionOn, fwd } from "@/lib/motion";
import { Back } from "@/lib/back";

type Slide = { room: string; title: string; text: string; href: string; img?: string; alt?: string; art?: Work };

const SLIDES: Slide[] = [
  { room: "Game", title: "RE//SLASH", text: "Fast first-person hack-and-slash: parry everything, go Slash Mode with the katana, keep your momentum.", href: Paths.project("re-slash"), img: asset("/hero/reslash/reslash-1920.jpg"), alt: "RE//SLASH: a sword fighter mid-slash in a neon arena" },
  ...["burrow-knights", "wheelsense", "nestboard"].map((id) => works.find((w) => w.id === id)).filter((w): w is Work => !!w)
    .map((w) => ({ room: w.room, title: w.name, text: w.blurb, href: Paths.project(w.id), art: w })),
];
const AUTO = 6000;
const autoOk = () => motionOn();

function SlideImg({ s, t, cls = "" }: { s: Slide; t: (x: string) => string; cls?: string }) {
  return (
    <div className={`hero__img${cls}`}>
      {s.img
        ? <img src={s.img} alt={t(s.alt || "")} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        : <span role="img" aria-label={s.title} style={{ display: "block", width: "100%", height: "100%" }}
            dangerouslySetInnerHTML={{ __html: draw({ ...s.art!, scribble: "" }, 0).replace("<svg ", '<svg style="width:100%;height:100%;display:block" ') }} />}
    </div>
  );
}

function SlideIn({ s, t, cls = "" }: { s: Slide; t: (x: string) => string; cls?: string }) {
  return (
    <div className={`hero__in${cls}`}>
      <span className="tag" data-room={s.room}>{t(s.room)}</span>
      <h2 lang={thaiLang(s.title)}>{s.title}</h2>
      <p>{t(s.text)}</p>
      <div className="hero__acts">
        <Link className="btn" style={{ background: "#fff", color: "#1F1B16" }} href={s.href} aria-label={t(`See more: ${s.title}`)}>{t("See more")}</Link>
      </div>
    </div>
  );
}

function Hero() {
  const { t } = useNest();
  const [view, setView] = useState({ cur: 0, n: 0, anim: false });
  const [ghost, setGhost] = useState<{ k: number; i: number } | null>(null);
  const [, repaint] = useReducer((x: number) => x + 1, 0);
  const hero = useRef<HTMLElement>(null);
  const flags = useRef({ stopped: true, hovered: false, focused: false, timer: 0 });
  const curRef = useRef(0);
  const [intro] = useState(() => typeof document !== "undefined" && !Back.came && motionOn());
  curRef.current = view.cur;

  const swap = useCallback((i: number) => {
    if (motionOn()) setGhost({ k: Date.now(), i: curRef.current });
    else setGhost(null);
    setView((v) => ({ cur: i, n: v.n + 1, anim: motionOn() }));
  }, []);
  const go = useCallback((d: number) => swap((curRef.current + d + SLIDES.length) % SLIDES.length), [swap]);
  const goRef = useRef(go);
  goRef.current = go;

  const tick = useCallback(() => {
    const f = flags.current;
    clearTimeout(f.timer);
    if (f.stopped || f.hovered || f.focused || document.hidden || !autoOk()) return;
    f.timer = window.setTimeout(() => goRef.current(1), AUTO);
  }, []);

  useEffect(() => { tick(); }, [view, tick]);

  useEffect(() => {
    if (!ghost) return;
    const id = setTimeout(() => setGhost(null), 600);
    return () => clearTimeout(id);
  }, [ghost]);

  useEffect(() => {
    const f = flags.current;
    f.stopped = !autoOk();
    const onVis = () => tick();
    document.addEventListener("visibilitychange", onVis);
    const onMotion = (e: Event) => {
      if (!(e as CustomEvent<{ on: boolean }>).detail.on) { f.stopped = true; tick(); }
      repaint();
    };
    addEventListener("nest:motion", onMotion);
    repaint();
    return () => { clearTimeout(f.timer); document.removeEventListener("visibilitychange", onVis); removeEventListener("nest:motion", onMotion); };
  }, [tick]);

  const touch = useRef<{ x: number; y: number } | null>(null);
  const f = flags.current;
  const playing = !f.stopped;
  const pauseLabel = playing ? "Pause the slides" : "Play the slides";
  const onPause = () => {
    if (!autoOk()) return;
    flags.current.stopped = !flags.current.stopped;
    tick();
    repaint();
  };
  const s = SLIDES[view.cur];

  return (
    <section className="hero" id="hero" aria-label={t("Featured projects")} ref={hero}
      onMouseEnter={() => { f.hovered = true; tick(); }}
      onMouseLeave={() => { f.hovered = false; tick(); }}
      onFocus={(e) => { if ((e.target as Element).matches(":focus-visible")) { f.focused = true; tick(); } }}
      onBlur={(e) => { if (!hero.current?.contains(e.relatedTarget as Node | null)) { f.focused = false; tick(); } }}
      onTouchStart={(e) => { const p = e.touches[0]; touch.current = { x: p.clientX, y: p.clientY }; }}
      onTouchEnd={(e) => {
        const st = touch.current; if (!st) return;
        const p = e.changedTouches[0], dx = p.clientX - st.x, dy = p.clientY - st.y; touch.current = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
      }}>
      <SlideImg key={`i${view.n}`} s={s} t={t} cls={view.n ? (view.anim ? " h-settle" : "") : intro ? " h-intro" : ""} />
      <SlideIn key={`t${view.n}`} s={s} t={t} cls={view.n ? (view.anim ? " h-rise" : "") : intro ? " h-rise h-first" : ""} />
      {ghost && (
        <div key={ghost.k} className="hero__ghost" aria-hidden="true" inert onAnimationEnd={() => setGhost(null)}>
          <SlideImg s={SLIDES[ghost.i]} t={t} />
          <SlideIn s={SLIDES[ghost.i]} t={t} />
        </div>
      )}
      <span className="hero__dots">
        {SLIDES.map((x, i) => (
          <button key={x.title} type="button" aria-label={t(`Show ${x.title}`)} aria-current={i === view.cur ? "true" : undefined} onClick={() => swap(i)}><i /></button>
        ))}
      </span>
      <button type="button" className="hero__side hero__side--prev" data-go="-1" aria-label={t("Previous slide")} onClick={() => go(-1)}><Ico k="back" /></button>
      <button type="button" className="hero__side hero__side--next" data-go="1" aria-label={t("Next slide")} onClick={() => go(1)}><Ico k="next" /></button>
      <button type="button" className="hero__pause" aria-label={t(pauseLabel)} onClick={onPause}><Ico k={playing ? "pause" : "play"} /></button>
    </section>
  );
}

function HomeFeed() {
  const router = useRouter();
  const sp = useSearchParams();
  return (
    <Feed key={sp.toString()} title="Projects" h="h2" per={() => (innerWidth < 900 ? 3 : 12)}
      onSubmit={(q) => { if (q) router.push(Paths.home({ q }), { transitionTypes: fwd() }); }} />
  );
}

export default function Home() {
  return (
    <>
      <h1 className="vh">Hamster Nest</h1>
      <Hero />
      <div id="feed">
        <Suspense fallback={null}>
          <HomeFeed />
        </Suspense>
      </div>
    </>
  );
}
