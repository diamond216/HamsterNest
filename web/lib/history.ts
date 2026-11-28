import { Store, emit } from "./store";
import { works } from "./data/works";

export const NestHistory = {
  KEY: "nest-history",
  list(): string[] {
    try {
      const v = JSON.parse(Store.get(this.KEY) || "null");
      if (Array.isArray(v)) return v.filter((id) => works.some((w) => w.id === id));
    } catch {}
    return [];
  },
  add(id: string) {
    if (!works.some((w) => w.id === id)) return;
    if (this.list()[0] === id) return;
    Store.set(this.KEY, JSON.stringify([id, ...this.list().filter((x) => x !== id)].slice(0, 20)));
    emit("nest:history", { id });
  },
};
