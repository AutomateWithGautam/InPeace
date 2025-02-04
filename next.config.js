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
      "img.freepik.com",
      "alphahormones.com",
      "media.istockphoto.com",
      "cdn.myportfolio.com",
      "img.freepik.com/",
      "media2.giphy.com"
    ],
  },
};

module.exports = nextConfig;
