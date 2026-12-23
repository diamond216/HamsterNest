import type { NextConfig } from "next";
import path from "node:path";

const staticExport = process.env.NEST_STATIC_EXPORT === "1";
const basePath = process.env.NEST_BASE_PATH || "";

const config: NextConfig = {
  trailingSlash: true,
  basePath: basePath || undefined,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
  agentRules: false,
  turbopack: { root: path.resolve(".") },
  ...(staticExport
    ? { output: "export" as const }
    : {
        redirects: async () => [
          { source: "/browse", destination: "/", permanent: true },
          { source: "/browse/", destination: "/", permanent: true },
          { source: "/post", destination: "/upload/", permanent: true },
          { source: "/post/", destination: "/upload/", permanent: true },
        ],
      }),
};

export default config;
