type Listener = () => void;

const listeners = new Set<Listener>();
let value = "";

export const search = {
  get value() { return value; },
  set(v: string) {
    if (v === value) return;
    value = v;
    listeners.forEach((l) => l());
  },
  subscribe(l: Listener) { listeners.add(l); return () => { listeners.delete(l); }; },
  onSubmit: null as null | ((q: string) => void),
  focus: null as null | (() => void),
};
