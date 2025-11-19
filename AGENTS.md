# WikiForge — Agent Instructions

## Repository Purpose

WikiForge is a Next.js 16 web app that helps Wikipedia and IMDb contributors analyze page quality, find missing citations, and generate platform-correct content. It uses a multi-provider AI abstraction and the MediaWiki REST API.

**No database. No auth. No server-side state.** All persistence is localStorage.

## For Coding Agents

### Stack
- Next.js 16 (App Router) — TypeScript 5
- React 19 — Tailwind CSS v4 (CSS-first, no tailwind.config.js)
- Port: **3847** (configured in `run-source-linux.sh`)

### Key Entry Points
| File | Purpose |
|---|---|
| `src/lib/ai/providers.ts` | Add/modify AI providers, `chatCompletion()` function |
| `src/lib/wiki/wikipedia.ts` | Wikipedia/MediaWiki API logic |
| `src/app/globals.css` | Full design system — CSS custom properties |
| `src/types/index.ts` | All shared TypeScript interfaces |
| `src/app/api/*/route.ts` | API route handlers (analyze, citations, writer) |

### Rules When Modifying This Codebase

1. **Read before editing** — always read the target file before making changes
2. **No mutations** — return new objects, never modify in place
3. **No hardcoded secrets** — API keys come from the request body, never from env
4. **TypeScript strict** — no `any` unless absolutely necessary, prefer explicit types
5. **No new dependencies without justification** — this project intentionally has minimal deps
6. **CSS in globals.css** — do not create separate CSS modules or styled-components
7. **Error responses** — API routes must return `{ error: string }` with appropriate HTTP status
8. **Keep API handlers lean** — heavy logic goes in `src/lib/`, not in route handlers

### Adding a New AI Provider

1. Add an entry to the `PROVIDERS` array in `src/lib/ai/providers.ts`
2. If the API format is new (not Anthropic/Gemini/OpenAI-compatible), add a request builder
3. Add the provider to the Settings page UI (`src/app/settings/page.tsx`)
4. Test with the existing connection-test flow

### Adding a New Tool/Feature

1. Create a new directory under `src/app/<feature>/page.tsx`
2. If the feature needs server-side processing, add `src/app/api/<feature>/route.ts`
3. Add the nav entry to `src/components/Sidebar.tsx`
4. Add shared types to `src/types/index.ts`

### Running the Project

```bash
./run-source-linux.sh     # Recommended — starts on port 3847
npm run dev               # Alt — starts on port 3000
npm run build && npm start # Production
```

### Testing

Tests live in `tests/`. The project has no test runner configured yet. When adding tests, use Jest + Testing Library (standard for Next.js). Install with:

```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom jest-environment-jsdom
```

## For Research/Analysis Agents

- Architecture: `ARCHITECTURE.md`
- Setup: `SETUP.md`
- Feature backlog: `implement.md`
- Design system tokens: `src/app/globals.css` (`:root` block)
- All TypeScript interfaces: `src/types/index.ts`

## Author

J. Michaels | GitHub: sanchez314c | https://github.com/sanchez314c
