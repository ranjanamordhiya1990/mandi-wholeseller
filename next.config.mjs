/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    outputFileTracingIncludes: {
      "/api/bills/[id]/pdf": ["./lib/fonts/**/*"],
    },
  },
};

export default nextConfig;
