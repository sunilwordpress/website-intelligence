/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    "@website-intelligence/event-schema",
    "@website-intelligence/sdk"
  ]
};

export default nextConfig;
