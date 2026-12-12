import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* /album 是 7 月那版相册页，12 月重写时丢了。现在照片都在首页「这些年」里，
     旧链接（包括搜索引擎和之前分享出去的）统一跳过去，不再是 404。 */
  async redirects() {
    return [
      { source: "/album", destination: "/#life", permanent: false },
      { source: "/album/:path*", destination: "/#life", permanent: false },
    ];
  },
};

export default nextConfig;
