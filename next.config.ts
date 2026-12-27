import type { NextConfig } from "next";

// GitHub Pages serves the site either at the custom domain (no base path)
// or at https://<user>.github.io/<repo>. The workflow passes the right value.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true },
};

export default nextConfig;
