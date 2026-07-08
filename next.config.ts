import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Turbopack is the Next.js 16 default bundler — no webpack overrides.
  // SCSS / CSS Modules work out of the box once `sass` is installed.

  // AGENTS.md §7 assumes automatic memoization is active (and bans manual
  // useMemo/useCallback spam accordingly) — this flag is what turns it on.
  reactCompiler: true,

  experimental: {
    // Enables the explicit `'use cache'` directive (+ `cacheTag` / `cacheLife`)
    // used by the Hermes data layer to cache Supabase reads (AGENTS.md §7).
    // Lighter than `cacheComponents` — opts in to the cache API without the
    // dynamic-by-default render model.
    useCache: true,
  },
};

export default nextConfig;
