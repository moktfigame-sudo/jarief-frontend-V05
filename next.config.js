/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  output: 'standalone', // لتقليل حجم صورة Docker (يُستخدم في Dockerfile)
};

module.exports = nextConfig;
