import withBundleAnalyzer from '@next/bundle-analyzer';

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Add any other Next.js config options here
  reactStrictMode: true,
  images: {
    domains: [],
  },
  // Enable SWC minification
  swcMinify: true,
};

export default bundleAnalyzer(nextConfig);
