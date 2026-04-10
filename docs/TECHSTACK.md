# WikiForge — Tech Stack Reference

## Framework & Runtime

| Layer | Technology | Version | Notes |
|---|---|---|---|
| Runtime | Node.js | 18+ (24 recommended) | See `.nvmrc` |
| Framework | Next.js | 16.1.6 | App Router, TypeScript |
| Language | TypeScript | 5.x | Strict mode |
| Package Manager | npm | 9+ | |

## Frontend

| Layer | Technology | Version | Notes |
|---|---|---|---|
| UI Library | React | 19.2.3 | Server + Client components |
| Styling | Tailwind CSS | 4.x | CSS-first, no config file |
| CSS Utilities | clsx | ^2.1.1 | Conditional class names |
| CSS Utilities | tailwind-merge | ^3.5.0 | Class conflict resolution |
| Icons | lucide-react | ^0.575.0 | SVG icon library |
| Fonts | Geist Sans / Geist Mono | Next.js built-in | Via `next/font/google` |

## Styling Architecture

WikiForge uses **Tailwind CSS v4's CSS-first approach**. There is no `tailwind.config.js`. Configuration and custom design tokens are defined entirely in `src/app/globals.css`.

```css
/* In globals.css */
@import "tailwindcss";

:root {
  --wf-bg-deep: #0a0a0f;
  --wf-accent: #c49b2a;
  /* ... */
}
```

Custom utility classes (`wf-card`, `wf-btn-primary`, `wf-input`, etc.) are also defined in `globals.css` using Tailwind's `@layer` directives.

## API & Data

| Layer | Technology | Notes |
|---|---|---|
| Wikipedia API | MediaWiki REST API | `action=parse` (sections/HTML) + `action=query` (wikitext) |
| AI Providers | Multi-provider abstraction | Anthropic, Gemini, OpenAI-compatible |
| Persistence | Browser localStorage | API keys, settings, analysis history |
| Server State | None | Stateless proxy only |

## AI Provider Support

| Provider | API Format | Auth Method |
|---|---|---|
| OpenAI | OpenAI `/chat/completions` | `Authorization: Bearer` |
| Anthropic | Anthropic `/v1/messages` | `x-api-key` header |
| Google Gemini | Gemini `/models/{model}:generateContent` | `key` query param |
| Groq | OpenAI-compatible | `Authorization: Bearer` |
| OpenRouter | OpenAI-compatible + extra headers | `Authorization: Bearer` |
| Z.ai | OpenAI-compatible | `Authorization: Bearer` |
| Ollama | OpenAI-compatible | No key required |
| Custom Endpoint | OpenAI-compatible | `Authorization: Bearer` |

## Build & Tooling

| Tool | Version | Config File |
|---|---|---|
| ESLint | 9.x | `eslint.config.mjs` |
| eslint-config-next | 16.1.6 | (must match Next.js version) |
| PostCSS | via `@tailwindcss/postcss` | `postcss.config.mjs` |
| TypeScript Compiler | 5.x | `tsconfig.json` |

## TypeScript Configuration

- `@/` path alias maps to `./src/`
- Target: `ES2017`
- Module: `ESNext`
- Strict mode: not explicitly set (Next.js defaults)
- `next-env.d.ts` auto-generated — do not edit

## Deployment

WikiForge is designed to deploy anywhere Node.js 18+ runs:
- **Vercel** (recommended): zero-config, automatic HTTPS
- **Self-hosted**: `npm run build && npm start`
- **Docker**: standard Next.js Docker setup applies

No environment variables are required. The app is fully configured at runtime via the Settings UI.

## Design System Tokens

| Token | Value | Purpose |
|---|---|---|
| `--wf-bg-deep` | `#0a0a0f` | Deepest background (body) |
| `--wf-bg-primary` | `#0f0f18` | Primary surface |
| `--wf-bg-secondary` | `#141420` | Secondary surface |
| `--wf-bg-card` | `#1a1a2e` | Card background |
| `--wf-bg-hover` | `#1f1f35` | Hover state |
| `--wf-bg-active` | `#242440` | Active/selected state |
| `--wf-accent` | `#c49b2a` | Brand amber/gold |
| `--wf-accent-hover` | `#d4a832` | Accent hover |
| `--wf-text-primary` | `#e8e6d9` | Primary text |
| `--wf-text-secondary` | `#a8a699` | Secondary text |
| `--wf-text-muted` | `#6b6a5e` | Muted/disabled text |
| `--wf-success` | `#4a9e6a` | Success state |
| `--wf-warning` | `#c49b2a` | Warning state |
| `--wf-danger` | `#c44a4a` | Error/danger state |
| `--wf-info` | `#4a7ec4` | Info state |
