/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ['lucide-react', 'lottie-react', '@base-ui/react'],
  },
};

export default nextConfig;
