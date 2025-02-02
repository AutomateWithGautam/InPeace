const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: [
      // NextJS <Image> component needs to whitelist domains for src={}
      "lh3.googleusercontent.com",
      "pbs.twimg.com",
      "plus.unsplash.com",
      "images.unsplash.com",
      "logos-world.net",
      "alphahormones.com"
    ],
  },
};

module.exports = nextConfig;
