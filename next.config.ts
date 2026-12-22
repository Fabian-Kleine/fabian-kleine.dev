import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import createNextIntlPlugin from "next-intl/plugin";
import path from "path";

const nextConfig: NextConfig = {
  pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx'],
  experimental: {
    agentUpgrade: "security",
    // Turbopack's on-disk dev cache keeps corrupting in 16.4.6 (turbo-persistence panic "range end index … out of
    // range for slice of length 8"), so dev compiles from memory only
    turbopackFileSystemCacheForDev: false,
  },
};

const withMDX = createMDX({
  extension: /\.mdx?$/,
  options: {
    remarkPlugins: [],
    // String paths are serializable, required for Turbopack compatibility.
    // rehype-github-alerts uses a named export so we proxy it via a wrapper.
    rehypePlugins: [
      'rehype-highlight',
      path.resolve('./lib/rehype-github-alerts-plugin.mjs'),
    ],
  },
});

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(withMDX(nextConfig));
