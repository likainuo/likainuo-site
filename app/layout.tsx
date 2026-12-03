import type { Metadata } from "next";
import "./globals.css";
import { BootScripts } from "@/components/postcard/Boot";

export const metadata: Metadata = {
  metadataBase: new URL("https://likainuo.com"),
  title: "Kainuo Li · 李楷诺",
  description: "Kainuo Li, a tenth grader at Providence High School in Charlotte. A little slow, a little shy, still counts.",
  openGraph: {
    type: "profile",
    siteName: "Kainuo Li",
    images: [{ url: "/kainuo/face.webp" }],
  },
  twitter: { card: "summary_large_image", images: ["/kainuo/face.webp"] },
  icons: { icon: "/kainuo/favicon.ico", apple: "/kainuo/icon-180.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full" data-mood="calm">
      <head>
        <link rel="stylesheet" href="/kainuo/postcard.css" />
        <script src="/kainuo/i18n.js" async={false} />
      </head>
      <body className="min-h-full antialiased">
        <BootScripts />
        {children}
      </body>
    </html>
  );
}
