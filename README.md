> **IN PROGRESS. USE AT YOUR OWN RISK.**
> This project is unfinished and changes without notice.

# WikiForge — AI Citation Engine

An AI-powered toolkit for Wikipedia and IMDb contributors. Analyze page quality, hunt missing citations, and draft platform-correct content — all from your browser, with your own API keys.

---

## Features

**Page Analyzer**
- Paste a Wikipedia URL and get a quality score (0–100)
- Detects explicit `[citation needed]` tags and heuristic strong-claim patterns
- Shows citation counts per section with expandable section view
- AI-powered improvement suggestions (optional, requires a configured provider)
- Saves analysis history to localStorage for the dashboard

**Citation Hunter**
- Fetches a Wikipedia page's wikitext and identifies unsupported claims
- AI suggests 2-3 plausible sources per claim with relevance scores
- Generates ready-to-paste `{{cite web}}` / `{{cite news}}` wiki markup
- Handles up to 15 missing citations per run

**Content Writer**
- Generates section content in the correct platform style:
  - Wikipedia NPOV (neutral, encyclopedic, third-person, no peacock terms)
  - IMDb Mini Bio / Trivia / Quotes format
  - General biographical writing
- Section type presets (Early Life, Career, Trivia, etc.)
- Supports custom instructions and existing context as input

**BYOK Settings**
- All API keys stored in `localStorage` — they never leave the browser
- 8 provider options out of the box:
  - OpenAI (GPT-4o, GPT-4o-mini, GPT-4-turbo, GPT-3.5-turbo)
  - Anthropic (Claude Opus 4.6, Sonnet 4.6, Haiku 4.5)
  - Google Gemini (2.0 Flash, 2.0 Pro, 1.5 Flash)
  - Groq (Llama 3.3 70B, Llama 3.1 8B, Mixtral 8x7B)
  - OpenRouter (200+ models via unified gateway)
  - Z.ai
  - Ollama (local models, no key required)
  - Custom OpenAI-compatible endpoint
- Per-provider connection testing and key visibility toggle

---

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19 + Tailwind CSS v4 |
| Language | TypeScript 5 |
| Icons | lucide-react |
| Styling | Custom design system (`globals.css`), dark scholarly theme with amber/gold accents |
| AI | Multi-provider abstraction (`src/lib/ai/providers.ts`) |
| Wikipedia | MediaWiki REST API (wikitext + parsed HTML) |

No database. No backend persistence. No auth.

---

## Installation

**Prerequisites**
- Node.js 18+ (LTS recommended)
- npm 9+

**Steps**

```bash
git clone <repo-url>
cd wikiforge
npm install
```

**Run (dev)**

```bash
./run-source-linux.sh
# or manually:
npm run dev
```

Opens at `http://localhost:3847` (or `http://localhost:3000` with `npm run dev`).

**Build for production**

```bash
npm run build
npm start
```

---

## Configuration

WikiForge has no `.env` file or server-side configuration. Everything is configured at runtime through the Settings UI.

1. Open the app and click **Settings** in the sidebar
2. Enter your API key for any supported provider
3. Select a model and click **Set as Active Provider**
4. Use **Test** to verify the connection before running analysis

Settings persist in `localStorage` under the key `wikiforge_settings`. Analysis history is stored under `wikiforge_history`.

**Ollama (local)**

If you have Ollama running locally, no API key is needed. The default base URL is `http://localhost:11434/v1`. You can override it in Settings if your Ollama instance runs on a different host or port.

---

## Usage

**Analyze a page**
1. Go to **Page Analyzer**
2. Paste a Wikipedia URL (e.g. `https://en.wikipedia.org/wiki/Ada_Lovelace`)
3. Click **Analyze**
4. Review the score, issues, missing citations, and section breakdown
5. If you have an AI provider configured, you'll also get 5 improvement suggestions

**Hunt citations**
1. Go to **Citation Hunter**
2. Paste a Wikipedia URL
3. Click **Find Citations**
4. For each flagged claim, the AI suggests sources and generates wiki markup you can copy directly

**Write content**
1. Go to **Content Writer**
2. Enter the topic, select your platform (Wikipedia / IMDb / General) and section type
3. Add any existing context or custom instructions
4. Click **Generate** and copy the output

---

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for a full breakdown.

---

## License

MIT
