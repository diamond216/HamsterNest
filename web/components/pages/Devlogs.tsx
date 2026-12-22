"use client";

import { useRouter } from "next/navigation";
import { Feed } from "@/components/Feed";
import { works, type Work } from "@/lib/data/works";
import { SampleDetails } from "@/lib/data/details";
import { draw } from "@/lib/art";
import { Paths, asset } from "@/lib/paths";
import { fwd } from "@/lib/motion";

type Post = { w: Work; when: string; title: string; excerpt: string; days: number; order: number; ratio: [number, number] | null; frame: number };

const DAYS: Record<string, number> = { "today": 0, "yesterday": 1, "2 days ago": 2, "3 days ago": 3, "5 days ago": 5, "last week": 7, "1 week ago": 8, "2 weeks ago": 14, "3 weeks ago": 21, "last month": 30, "2 months ago": 60 };
const RATIOS: ([number, number] | null)[] = [[4, 5], [9, 16], null, [1, 1], [2, 3], [3, 2], [16, 9], [3, 4], null, [4, 3], [1, 1], [5, 4]];
const seen = new Set<string>();
const POSTS: Post[] = works
  .flatMap((w, wi) => new SampleDetails(w).updates().slice(0, 2).map(([when, title, note], k) => ({ w, when, title, excerpt: k ? note : w.blurb, days: DAYS[when] ?? 90, order: wi * 2 + k })))
  .sort((a, b) => a.days - b.days || a.order - b.order)
  .filter((p) => !seen.has(p.title) && !!seen.add(p.title))
  .map((p, i) => ({ ...p, ratio: RATIOS[i % RATIOS.length], frame: i % 7 }));

const esc = (s: string) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const th = (s: string) => (/[฀-๿]/.test(s) ? ' lang="th"' : "");
const route = (id: string) => Paths.project(id, "updates");

function html(p: Post, i: number, t: (s: string) => string) {
  const href = esc(asset(route(p.w.id)));
  const meta = `<span class="lc__meta">${esc(t(`${p.w.name} · ${p.w.maker} · ${p.when}`))}</span>`;
  const label = t(`${p.title}, ${p.w.name}, ${p.when}. Open the project's updates`);
  const title = t(p.title);
  if (!p.ratio) return `<a class="lc lc--text" href="${href}" data-go="${esc(route(p.w.id))}" aria-label="${esc(label)}"><span class="tag" data-room="${esc(p.w.room)}">${esc(t(p.w.room))}</span><span class="lc__title"${th(title)}>${esc(title)}</span><span class="lc__ex"${th(t(p.excerpt))}>${esc(t(p.excerpt))}</span>${meta}</a>`;
  const [rw, rh] = p.ratio, hw = Math.min(1.5, Math.max(0.5, rh / rw)), iw = 600, ih = Math.round((iw * rh) / rw);
  const src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(draw({ ...p.w, scribble: "" }, p.frame));
  return `<a class="lc" href="${href}" data-go="${esc(route(p.w.id))}" aria-label="${esc(label)}"><span class="lc__pic" style="aspect-ratio:1 / ${hw.toFixed(3)}"><img src="${src}" alt="${esc(`${title}, ${t("image")}`)}" width="${iw}" height="${ih}"${i < 5 ? "" : ' loading="lazy"'} decoding="async" style="display:block;width:100%;height:100%;object-fit:cover"></span><span class="lc__title"${th(title)}>${esc(title)}</span>${meta}</a>`;
}

const colsFor = () => { const w = innerWidth; return w >= 1280 ? 5 : w >= 900 ? 4 : w >= 600 ? 3 : 2; };
const shortest = (cols: HTMLElement[]) => cols.reduce((a, b) => (b.offsetHeight < a.offsetHeight ? b : a));

function render(host: HTMLElement, list: Post[], t: (s: string) => string) {
  host.innerHTML = Array.from({ length: colsFor() }, () => '<div class="mas__col"></div>').join("");
  const cols = [...host.children] as HTMLElement[];
  list.forEach((p, i) => shortest(cols).insertAdjacentHTML("beforeend", html(p, i, t)));
}

function skel(host: HTMLElement, n: number) {
  const cols = [...host.querySelectorAll<HTMLElement>(".mas__col")];
  if (!cols.length) return;
  for (let i = 0; i < n; i++) shortest(cols).insertAdjacentHTML("beforeend", `<div class="lc lc--sk" aria-hidden="true"><span class="lc__pic sk" style="aspect-ratio:1 / ${[1.25, 0.75, 1, 1.5][i % 4]}"></span><span class="sk sk--t"></span><span class="sk sk--s"></span></div>`);
}

export default function Devlogs() {
  const router = useRouter();
  const go = (e: React.MouseEvent) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>("a.lc[data-go]");
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    router.push(a.dataset.go!, { transitionTypes: fwd() });
  };
  return (
    <div id="feed" onClick={go}>
      <Feed<Post>
        title="Dev logs" h="h1" items={POSTS} of={(p) => p.w}
        text={(p) => `${p.title} ${p.w.name} ${p.w.maker} ${p.excerpt}`} noun={["log", "logs"]} noRank
        per={() => (innerWidth < 900 ? 10 : 24)} render={render} skel={skel}
      />
    </div>
  );
}
