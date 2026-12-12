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
  alternates: { canonical: "https://likainuo.com/" },
};

/* 和静态版 index.html 里的 JSON-LD 保持一致 */
const PERSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Kainuo Li",
  alternateName: ["李楷诺", "Alfred Li"],
  url: "https://likainuo.com/",
  image: "https://likainuo.com/kainuo/face.webp",
  email: "me@likainuo.com",
  description:
    "A tenth grader at Providence High School in Charlotte, North Carolina. Interested in computer science, markets, and getting small things right.",
  knowsLanguage: ["zh-CN", "en", "es"],
  alumniOf: [
    { "@type": "EducationalOrganization", name: "Providence High School" },
    { "@type": "EducationalOrganization", name: "British International School of Charlotte" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full" data-mood="calm">
      <head>
        <link rel="stylesheet" href="/kainuo/postcard.css" />
        <script src="/kainuo/i18n.js" async={false} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_LD) }}
        />
      </head>
      <body className="min-h-full antialiased">
        <BootScripts />
        {children}
      </body>
    </html>
  );
}
