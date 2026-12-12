import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Years · Kainuo Li",
  description: "One photo from every year, from a baby in Changzhou to a tenth grader in Charlotte.",
};

/**
 * /album —— 598 张成长照。
 * 首页「这些年」只放 13 张，这里放全量网格（缩略图来自 img.likainuo.com CDN）。
 * 数据在页面里内联，避免额外请求；缩略图走 lazy，首屏只有 24 张。
 */
import AlbumGrid from "@/components/postcard/AlbumGrid";
import "./album.css";
import { ALBUM } from "@/content/album-data";

export default function AlbumPage() {
  return (
    <main className="album-page">
      <header className="album-head">
        <a className="album-back" href="/">← Kainuo Li</a>
        <h1>Every photo I have.</h1>
        <p className="album-lede">
          {ALBUM.length} pictures, one nearly every month since 2010. I am usually
          somewhere near the edge of the frame.
        </p>
      </header>
      <AlbumGrid photos={ALBUM} />
      <footer className="album-foot">
        <a href="mailto:me@likainuo.com">me@likainuo.com</a>
        <span>Charlotte, NC · 2026</span>
      </footer>
    </main>
  );
}
