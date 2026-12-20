# likainuo.com

Personal bilingual (**English / Español**) website of **Kainuo (Alfred) Li** — 10th grader at Providence Senior High School in Charlotte, NC.

**Live site:** [https://likainuo.com](https://likainuo.com)

## Highlights
- **Scroll-driven interactive hero** with calm / laugh / shy states and responsive desktop/mobile layouts
- **Bilingual EN / ES switching** via lightweight client-side i18n (`public/kainuo/i18n.js`)
- **`/catalog`** — Structured overview of academics, projects, athletics, and downloadable 1-page resume
- **`/lab`** — Interactive Pricing & Consumer Markets notebook (also packaged standalone in [`likainuo/pricing-lab`](https://github.com/likainuo/pricing-lab))
- **Privacy & SEO** — `Person` JSON-LD structured data, clean canonical metadata, and `robots` controls

## Stack
- Next.js 16 (App Router) + TypeScript + Tailwind CSS
- Vanilla HTML / CSS / JS landing engine (`public/kainuo/`)
- Deployed on Vercel

## Local Development
```bash
pnpm install
pnpm dev
```

## License
MIT © Kainuo Li
