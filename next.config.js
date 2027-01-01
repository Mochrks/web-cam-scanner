/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Prevent stale cached crops on dynamically overwritten /uploads/*.png files
    unoptimized: true,
  },
}

module.exports = nextConfig
