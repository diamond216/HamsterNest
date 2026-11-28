export const Store = {
  get(k: string): string | null {
    try { const v = localStorage.getItem(k); if (v !== null) return v; } catch {}
    try { return JSON.parse(window.name || "{}")[k] ?? null; } catch { return null; }
  },
  set(k: string, v: string | null) {
    try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch {}
    try {
      const o = JSON.parse(window.name || "{}");
      if (v === null) delete o[k]; else o[k] = v;
      window.name = JSON.stringify(o);
    } catch { window.name = JSON.stringify(v === null ? {} : { [k]: v }); }
  },
  drop(k: string) { this.set(k, null); },
};

export const emit = (name: string, detail?: unknown) => dispatchEvent(new CustomEvent(name, { detail }));
