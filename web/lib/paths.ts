export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const asset = (p: string) => BASE + p;

export const Paths = {
  home: (arg: string | { q?: string; room?: string } = "") => {
    if (typeof arg === "string") return "/" + arg;
    const s = new URLSearchParams();
    if (arg.room) s.set("room", arg.room);
    if (arg.q) s.set("q", arg.q);
    const qs = s.toString();
    return "/" + (qs ? "?" + qs : "");
  },
  devlogs: () => "/devlogs/",
  myProjects: () => "/my-projects/",
  project: (id: string, part = "") => `/project/#${id}${part ? "&" + part : ""}`,
  profile: (handle: string, tab = "") => `/profile/#${handle}${tab ? "/" + tab : ""}`,
  upload: () => "/upload/",
  edit: (id: string) => `/edit/#${id}`,
  settings: () => "/settings/",
};

export type PageName = "home" | "devlogs" | "my-projects" | "project" | "profile" | "upload" | "edit" | "settings" | "";

export const pageOf = (pathname: string): PageName => {
  const p = pathname.replace(/\/+$/, "");
  if (p === "") return "home";
  const m = p.match(/^\/(devlogs|my-projects|project|profile|upload|edit|settings)$/);
  return m ? (m[1] as PageName) : "";
};
