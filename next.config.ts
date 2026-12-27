import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The repo also holds service/, which has its own lockfile.
  outputFileTracingRoot: import.meta.dirname,
  poweredByHeader: false,
};

export default nextConfig;
