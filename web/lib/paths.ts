export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const asset = (p: string) => BASE + p;

export const Paths = {
  home: (hash = "") => "/" + hash,
  browse: (o: { q?: string; room?: string } = {}) => {
    const s = new URLSearchParams();
    if (o.room) s.set("room", o.room);
    if (o.q) s.set("q", o.q);
    const qs = s.toString();
    return "/browse/" + (qs ? "?" + qs : "");
  },
  devlogs: () => "/devlogs/",
  project: (id: string, part = "") => `/project/#${id}${part ? "&" + part : ""}`,
  profile: (handle: string, tab = "") => `/profile/#${handle}${tab ? "/" + tab : ""}`,
  post: () => "/post/",
  settings: () => "/settings/",
};

export type PageName = "home" | "browse" | "devlogs" | "project" | "profile" | "post" | "settings" | "";

export const pageOf = (pathname: string): PageName => {
  const p = pathname.replace(/\/+$/, "");
  if (p === "") return "home";
  const m = p.match(/^\/(browse|devlogs|project|profile|post|settings)$/);
  return m ? (m[1] as PageName) : "";
};
