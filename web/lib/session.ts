import { Store, emit } from "./store";

export type User = { name: string; full: string; handle: string; line: string };
export const ME: User = { name: "Pim", full: "Pim Srisuk", handle: "pim", line: "@pim" };

export const hue = (s: string) => [...s].reduce((n, c) => n + c.charCodeAt(0), 0) % 360;

const KEY = "nest-session";
export const Session = {
  KEY,
  read(): { in?: boolean } { try { return JSON.parse(Store.get(KEY) || "null") || {}; } catch { return {}; } },
  get signedIn() { return !!this.read().in; },
  get user() { return ME; },
  signIn() { this.write({ in: true }); },
  signOut() { this.write({}); },
  write(s: { in?: boolean }) { Store.set(KEY, JSON.stringify(s)); emit("nest:session"); },
};

export type MeData = { name?: string; pic?: string; [k: string]: unknown };
export const Me = {
  KEY: "nest-me",
  get(): MeData { try { return JSON.parse(Store.get(this.KEY) || "null") || {}; } catch { return {}; } },
  set(v: MeData) { Store.set(this.KEY, JSON.stringify(v)); emit("nest:me"); },
};
