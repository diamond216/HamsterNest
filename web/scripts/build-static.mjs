import { spawnSync } from "node:child_process";

const r = spawnSync("npx", ["next", "build"], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, NEST_STATIC_EXPORT: "1" },
});
process.exit(r.status ?? 1);
