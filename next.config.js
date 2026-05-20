/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow static generation with SQLite
  experimental: {
    esmExternals: true,
  },
}

module.exports = nextConfig
