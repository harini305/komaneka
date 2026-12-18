const longCache = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
export default {
  images: { unoptimized: true },
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/img/:path*", headers: longCache },
      { source: "/video/:path*", headers: longCache },
    ];
  },
};
