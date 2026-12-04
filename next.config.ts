import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  ...(process.env.GITHUB_PAGES === "true" && {
    output: "export",
    basePath: "/personal-portfolio",
    images: { unoptimized: true },
  }),
  env: { NEXT_PUBLIC_ASSET_PREFIX: process.env.GITHUB_PAGES === "true" ? "/personal-portfolio" : "" },
};

export default config;
