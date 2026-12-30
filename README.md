# likainuo.com — Personal Website & Interactive Lab

Source repository for **[likainuo.com](https://likainuo.com)**, my bilingual (English / Spanish) personal website, writing catalog, and interactive economics/data notebook.

## Overview

Built with **TypeScript, Next.js (App Router), and CSS** and deployed on **Vercel** with Cloudflare DNS and R2 media delivery. I started from a lightweight, zero-dependency HTML/CSS/JS foundation so the core typography and layout stay fast on mobile and desktop, then integrated Next.js routes for interactive data tools.

### Key Routes

- **`/` (`app/v2/`)** — Main bilingual (`EN` / `ES`) home page featuring a direct-DOM scroll-driven character animation engine (`ImageBitmap` atlas scrubbing + staged MP4 loop transitions), academic coursework notes, athletics/Go background, and a downloadable 1-page PDF resume.
- **`/lab` (`app/lab/` · `components/postcard/PricingLab.tsx`)** — **Pricing & Consumer Markets Lab**: an interactive empirical notebook comparing cross-border digital storefront prices in nominal USD against World Bank PPP benchmarks and local work-hour affordability. Full Python data pipeline, World Bank / FRED / Steam dataset, and OLS regression analysis live in **[`likainuo/pricing-lab`](https://github.com/likainuo/pricing-lab)**.
- **`/catalog` (`app/catalog/` · `lib/catalog.ts`)** — Structured index of projects, empirical notes, and AP coursework.
- **`/album` (`app/album/`)** — Personal photo timeline configured with explicit search-engine privacy rules (`robots.ts` + `noindex`).

## Local Development

```bash
pnpm install
pnpm dev
```

Production build check:

```bash
pnpm build
```

## License

MIT © Kainuo (Alfred) Li
