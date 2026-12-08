const apiOrigin = process.env.API_PROXY_ORIGIN;

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    if (!apiOrigin) {
      if (process.env.NEXT_PUBLIC_API_URL === '/api/v1') {
        throw new Error('Set API_PROXY_ORIGIN when NEXT_PUBLIC_API_URL is /api/v1');
      }
      return [];
    }
    return [{
      source: '/api/v1/:path*',
      destination: new URL('/api/v1/:path*', apiOrigin).href,
    }];
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'http', hostname: 'localhost', pathname: '/uploads/**' },
      { protocol: 'http', hostname: '127.0.0.1', pathname: '/uploads/**' },
    ],
  },
};

export default nextConfig;
