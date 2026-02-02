# WikiForge — Claude Context

## Project Overview

WikiForge is a Next.js 16 (App Router) web application providing AI-powered tools for Wikipedia and IMDb contributors. It is a frontend-first, no-database application that proxies AI provider calls through Next.js API routes to keep API keys out of browser network logs.

## Core Architecture

- **Framework**: Next.js 16, App Router, TypeScript 5
- **UI**: React 19, Tailwind CSS v4 (CSS-first, no tailwind.config.js)
- **AI**: Multi-provider abstraction in `src/lib/ai/providers.ts`
- **Wikipedia**: MediaWiki REST API in `src/lib/wiki/wikipedia.ts`
- **State**: localStorage only — no server-side state, no database, no auth
- **Port**: 3847 (via `run-source-linux.sh`)

## Key Directories

```
src/
  app/           # Next.js App Router pages + API routes
  components/    # Shared UI components (Sidebar.tsx)
  lib/           # AI provider abstraction + Wikipedia API client
  types/         # Shared TypeScript interfaces
docs/            # Technical documentation
tests/           # Test files (to be populated)
resources/       # Static resources, icons
legacy/          # Deprecated code moved here before deletion
archive/         # Timestamped backups
```

## Development Commands

```bash
./run-source-linux.sh     # Start dev server (port 3847)
./run-source-mac.sh       # Start dev server on Mac
npm run dev               # Next.js default (port 3000)
npm run build             # Production build
npm run lint              # ESLint check
```

## AI Provider Pattern

The `chatCompletion()` function in `src/lib/ai/providers.ts` normalizes three API formats:
1. **Anthropic** — `/v1/messages` endpoint, `x-api-key` header
2. **Google Gemini** — `/models/{model}:generateContent`, API key as query param
3. **OpenAI-compatible** — `/chat/completions`, `Authorization: Bearer`

Adding a new provider: append to the `PROVIDERS` array. If the API format differs from the three above, add a new request builder.

## Design System

All styles in `src/app/globals.css`. CSS custom properties on `:root` — no Tailwind config file. Key tokens:
- `--wf-accent`: `#c49b2a` (amber/gold)
- `--wf-bg-*`: layered dark backgrounds
- `--wf-text-*`: text hierarchy

## BYOK (Bring Your Own Key)

API keys are stored in `localStorage` under `wikiforge_settings`. They are sent in the POST body to API routes and never stored server-side. This is intentional — users own their keys.

## Known Constraints

- No server-side state — analysis history lives in `wikiforge_history` localStorage key
- IMDb analysis not yet implemented (platform detection exists, parser doesn't)
- Citation health checking function exists but is not wired into the analyze route
- Citations-added dashboard counter is hardcoded to 0

## Coding Standards

- TypeScript strict mode
- No mutations — return new objects
- Validate at API route boundaries
- Error messages must not leak API keys or internal stack traces
- Keep API route handlers under 150 lines; extract helpers to `lib/`
