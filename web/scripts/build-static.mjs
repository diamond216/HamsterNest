import { spawnSync } from "node:child_process";
import { cpSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const r = spawnSync("npx", ["next", "build"], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, NEST_STATIC_EXPORT: "1" },
});
if (r.status !== 0) process.exit(r.status ?? 1);

const files = (dir) => readdirSync(dir).flatMap((n) => {
  const p = path.join(dir, n);
  return statSync(p).isDirectory() ? files(p) : [p];
});
const flatten = (dir) => {
  for (const n of readdirSync(dir)) {
    const p = path.join(dir, n);
    if (!statSync(p).isDirectory() || n === "_next") continue;
    if (n.startsWith("__next.")) {
      for (const f of files(p)) cpSync(f, `${p}.${path.relative(p, f).split(path.sep).join(".")}`);
    } else flatten(p);
  }
};
flatten(path.resolve("out"));
