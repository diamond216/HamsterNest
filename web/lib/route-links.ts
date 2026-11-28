import { BASE } from "./paths";

export function routeLinks(root: HTMLElement, push: (p: string) => void) {
  const click = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a || !root.contains(a) || a.target || a.hasAttribute("download") || a.origin !== location.origin) return;
    if (a.pathname === location.pathname && a.search === location.search && a.hash === location.hash) return;
    if (a.getAttribute("href")?.startsWith("#") || a.matches(".backl")) return;
    if (BASE && !a.pathname.startsWith(BASE)) return;
    e.preventDefault();
    push(a.pathname.slice(BASE.length) + a.search + a.hash);
  };
  root.addEventListener("click", click);
  return () => root.removeEventListener("click", click);
}

export function watchHash(show: () => void) {
  const later = (e: MouseEvent) => {
    const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a || a.pathname !== location.pathname) return;
    [0, 60, 200].forEach((ms) => setTimeout(show, ms));
  };
  addEventListener("hashchange", show);
  addEventListener("popstate", show);
  document.addEventListener("click", later);
  return () => {
    removeEventListener("hashchange", show);
    removeEventListener("popstate", show);
    document.removeEventListener("click", later);
  };
}
