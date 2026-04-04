const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.mrporter.com",
        pathname: "/**",
      },
    ],
  },
};

module.exports = nextConfig;
