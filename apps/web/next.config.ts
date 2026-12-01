import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  transpilePackages: ['@agrobays/ui', '@agrobays/api-client'],
  poweredByHeader: false,
};

export default nextConfig;
