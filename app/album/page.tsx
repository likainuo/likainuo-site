import type { Metadata } from "next";
import AlbumGrid from "@/components/postcard/AlbumGrid";
import "./album.css";
import { ALBUM } from "@/content/album-data";

export const metadata: Metadata = {
  title: "Years · Kainuo Li",
  description: "One photo from every year, from a baby in Changzhou to a tenth grader in Charlotte.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function AlbumPage() {
  return <AlbumGrid photos={ALBUM} />;
}
