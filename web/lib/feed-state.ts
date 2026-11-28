import { Back } from "./back";

const key = (path: string) => `nest-feed:${path}`;

export function readFeedState<T>(path: string): T | null {
  try {
    if (Back.came) return JSON.parse(sessionStorage.getItem(key(path)) || "null");
    sessionStorage.removeItem(key(path));
  } catch {}
  return null;
}

export function saveFeedState(path: string, data: unknown) {
  try { sessionStorage.setItem(key(path), JSON.stringify(data)); } catch {}
}

export function watchFeedState(path: string, get: () => unknown) {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const save = () => { const d = get(); if (d) saveFeedState(path, d); };
  addEventListener("pagehide", save);
  return () => { removeEventListener("pagehide", save); save(); };
}

export function restoreScroll(y: number) {
  if (!(y > 0)) return;
  let moved = false;
  const mark = () => { moved = true; };
  (["wheel", "touchstart", "keydown"] as const).forEach((t) => addEventListener(t, mark, { once: true, passive: true }));
  scrollTo(0, y);
  const again = () => { if (!moved && Math.abs(scrollY - y) > 2) scrollTo(0, y); };
  requestAnimationFrame(again);
  if (document.readyState !== "complete") addEventListener("load", again, { once: true });
  else setTimeout(again, 120);
}
