type NavState = { came: boolean; prev: string | null; cur: string | null; started: number };

export const Nav: NavState = { came: false, prev: null, cur: null, started: 0 };

let popped = false;
let wired = false;

export function initNav() {
  if (wired) return;
  wired = true;
  try {
    const n = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    Nav.came = !!n && n.type === "back_forward";
  } catch { Nav.came = false; }
  try {
    const u = new URL(document.referrer);
    const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
    if (u.origin === location.origin && history.length > 1) Nav.prev = (base && u.pathname.startsWith(base) ? u.pathname.slice(base.length) : u.pathname) || "/";
  } catch {}
  addEventListener("popstate", () => { popped = true; Nav.started = performance.now(); });
  document.addEventListener("click", (e) => {
    const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (a && a.origin === location.origin) Nav.started = performance.now();
  }, true);
}

export function onRoute(path: string) {
  if (Nav.cur !== null && Nav.cur !== path) {
    Nav.came = popped;
    Nav.prev = Nav.cur;
  }
  popped = false;
  Nav.cur = path;
}

export const Back = {
  get came() { return Nav.came; },
  prev() { return Nav.prev; },
  label() {
    const p = Back.prev();
    if (p === null) return "";
    const q = p.replace(/\/+$/, "");
    return q === "" ? "Back to Home" : q === "/browse" ? "Back to Browse" : q === "/devlogs" ? "Back to Dev logs" : "Back";
  },
};
