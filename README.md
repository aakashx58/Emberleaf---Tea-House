# Emberleaf — Taste Autumn

An editorial scroll-driven story page for the Emberleaf tea house. Built as a Next.js 15 applet for AI Studio, it blends smooth Lenis scrolling, canvas-rendered sprite sheets, and AI-generated content into an immersive editorial experience across 8 scroll states.

<p align="center">
  <b>TASTE AUTUMN</b> — a scrolling narrative of tea blends, harvests, and ingredient art.
</p>

<img width="1919" height="895" alt="image" src="https://github.com/user-attachments/assets/44d9cbf3-2082-4469-8cbc-936cb30544de" />

## 📖 About

Emberleaf is a single-page editorial story that reveals itself as the user scrolls. Each scroll state transitions ingredients, tins, lids, labels, and background fields with lerped animations driven by Lenis smooth-scroll. Canvas keying is applied to sprite sheets (dunes, flowers, ingredients, tins, funnel) so assets tint cleanly against the editorial color palette.

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS 4, class-variance-authority, tailwind-merge
- **Scroll/animation:** Lenis (smooth scroll), Framer Motion
- **Graphics:** HTML5 Canvas sprite sheets, lucide-react icons
- **AI:** @google/genai (Gemini) — API key injected at runtime by AI Studio
- **Deploy target:** Cloud Run (standalone output), via AI Studio / firebase-tools

## 🗂️ Project structure

```
emberleaf/
├── app/
│   ├── layout.tsx        # Root layout, metadata, fonts (Marcellus)
│   ├── page.tsx          # Home page — mounts EmberleafStory
│   └── globals.css       # Global styles & CSS variables
├── components/
│   └── EmberleafStory.tsx # Scroll-driven story engine (8 states, Lenis, canvas)
├── lib/
│   ├── emberleaf-data.ts  # Scene states, sprites, asset URLs, scene builder
│   ├── canvas-keys.ts     # Canvas color-key helpers (white/funnel keys)
│   └── utils.ts           # Utility helpers
├── .vscode/
│   └── launch.json        # VS Code debug configurations
├── .env.example           # Example environment variables
├── metadata.json          # AI Studio applet metadata
├── next.config.ts         # Next.js config (standalone output, image domains)
├── package.json
├── tsconfig.json
├── eslint.config.mjs
└── README.md
```

## 🚀 Getting started

### Prerequisites

- Node.js 20+
- npm (or pnpm/yarn)

### Install

```bash
cd emberleaf
npm install
```

### Environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env.local
```

| Variable | Description |
|----------|-------------|
| `GEMINI_API_KEY` | Gemini AI API key (injected by AI Studio at runtime) |
| `APP_URL` | Hosted app URL (injected by AI Studio with the Cloud Run service URL) |

> AI Studio automatically injects `GEMINI_API_KEY` and `APP_URL` from user secrets at runtime. You typically only need them locally if you're calling the Gemini API directly outside of AI Studio.

### Run the dev server

```bash
npm run dev
```

Open <http://localhost:3000>.

### Build for production

```bash
npm run build
```

### Start production server

```bash
npm run start
```

### Lint

```bash
npm run lint
```

### Clean

```bash
npm run clean
```

## 🎮 How it works

`EmberleafStory` is the heart of the app. It:

1. Builds scene metrics for 8 scroll states (0 → 7) via `buildScene()`.
2. Drives a `requestAnimationFrame` loop that lerps between states based on scroll progress.
3. Uses Lenis for smooth, momentum-based scrolling with snap-to-state settling.
4. Loads and decodes sprite sheets, applying canvas color keys so ingredients, tins, lids, dunes, flowers, and the glass funnel tint correctly.
5. Respects `prefers-reduced-motion` — falls back to instant jumps and disables smooth scroll when enabled.
6. Supports keyboard navigation: `ArrowUp/Down`, `PageUp/Down`, `Space`, `Home`, `End`.

Navigation links (BLENDS, HARVESTS, SHOPPING, STORES) scroll directly to their target state.

## ☁️ Deployment

This project is configured with `output: 'standalone'` for efficient containerized deployment to Cloud Run via AI Studio. The `.env.example` variables (`GEMINI_API_KEY`, `APP_URL`) are injected automatically by AI Studio from the Secrets panel.

```bash
# Build standalone output
npm run build

# Output is in .next/standalone — ready for container deployment
```

## 🧩 Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `next dev` | Start dev server with Turbopack |
| `build` | `next build` | Build for production |
| `start` | `next start` | Start production server |
| `lint` | `eslint .` | Run ESLint |
| `clean` | `next clean` | Remove .next cache |

## 📄 License

Private project — Emberleaf tea house.
