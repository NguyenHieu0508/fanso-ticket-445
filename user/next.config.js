const withLess = require('next-with-less');

/**
 * @type { import('next').NextConfig }
 */
const nextConfig = {
  compress: true,
  // react 18 about strict mode https://reactjs.org/blog/2022/03/29/react-v18.html#new-strict-mode-behaviors
  reactStrictMode: false,
  distDir: 'dist/.next',
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors. in development we need to run yarn lint
    ignoreDuringBuilds: true
  },
  images: {
    minimumCacheTTL: 300,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: `**.${process.env.DOMAIN}`
      }
    ],
    domains: ['localhost']
  },
  rewrites() {
    return [
      {
        // default landing page is login page
        source: '/',
        destination: '/auth/login'
      }
    ];
  },
  optimizeFonts: true,
  experimental: { scrollRestoration: true },
  poweredByHeader: false,
  swcMinify: true,
  serverRuntimeConfig: {
    // Will only be available on the server side
    API_ENDPOINT: process.env.API_ENDPOINT
    // todo - should add private api for server side?
  },
  publicRuntimeConfig: {
    // Will be available on both server and client
    API_ENDPOINT: process.env.PUBLIC_API_ENDPOINT,
    SOCKET_ENDPOINT: process.env.SOCKET_ENDPOINT || process.env.PUBLIC_API_ENDPOINT,
    MAX_SIZE_IMAGE: process.env.MAX_SIZE_IMAGE || 1000,
    MAX_SIZE_FILE: process.env.MAX_SIZE_FILE || 1000,
    MAX_SIZE_TEASER: process.env.MAX_SIZE_TEASER || 2000,
    MAX_SIZE_VIDEO: process.env.MAX_SIZE_VIDEO || 5000
  }
};

module.exports = withLess({
  ...nextConfig,
  lessLoaderOptions: {
    lessOptions: {
      javascriptEnabled: true
    }
  }
});
