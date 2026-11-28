import { works, ROOM_NAMES, type Room, type TierId, type Work } from "./data/works";

export type Tab = "All" | Room;
export type SortKey = "new" | "old" | "pop" | "upd";
export const SORTS: [SortKey, string][] = [["new", "Newest"], ["old", "Oldest"], ["pop", "Popular"], ["upd", "Latest update"]];
export const ROOMS = ROOM_NAMES;

export type Filter = { q: string; tab: Tab; ranks: TierId[]; sort: SortKey };

export const defaultText = (w: Work) => `${w.name} ${w.blurb} ${w.maker} ${w.genre} ${w.room}`;

export function matches<T>(x: T, f: Filter, of: (x: T) => Work, text: (x: T) => string) {
  const q = f.q.trim().toLowerCase(), w = of(x);
  if (q && !text(x).toLowerCase().includes(q)) return false;
  if (f.tab !== "All" && w.room !== f.tab) return false;
  if (f.ranks.length && !f.ranks.includes(w.tier)) return false;
  return true;
}

const UNIT: Record<string, number> = { day: 1, week: 7, month: 30, year: 365 };
const age = (w: Work) => {
  const s = String(w.update?.when || "").toLowerCase(), m = s.match(/^(\d+) (day|week|month|year)s? ago$/), l = s.match(/^last (week|month|year)$/);
  return s === "today" ? 0 : s === "yesterday" ? 1 : m ? +m[1] * UNIT[m[2]] : l ? UNIT[l[1]] : 1e6;
};
const CMP: Record<SortKey, (a: Work, b: Work) => number> = {
  new: (a, b) => b.posted.localeCompare(a.posted),
  old: (a, b) => a.posted.localeCompare(b.posted),
  pop: (a, b) => b.favs - a.favs,
  upd: (a, b) => age(a) - age(b),
};
export const sortWorks = (list: Work[], by: SortKey) => { const f = CMP[by] || CMP.new; return [...list].sort((a, b) => f(a, b) || a.name.localeCompare(b.name)); };

export const workOf = (id: string | undefined) => works.find((x) => x.id === id);
