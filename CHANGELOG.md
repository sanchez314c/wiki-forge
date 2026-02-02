# WikiForge Changelog

## v0.1.2 — Documentation Standardization
**2026-04-11**

### Documentation
- Standardized all documentation to portfolio 27-file standard
- Created CONTRIBUTING.md, CODE_OF_CONDUCT.md, SECURITY.md
- Created GitHub templates (bug_report.md, feature_request.md, PULL_REQUEST_TEMPLATE.md)
- Created 15 documentation files in docs/ (README, ARCHITECTURE, INSTALLATION, DEVELOPMENT, API, BUILD_COMPILE, DEPLOYMENT, FAQ, TROUBLESHOOTING, TECHSTACK, WORKFLOW, QUICK_START, LEARNINGS, PRD, TODO)
- Moved PRD.md to docs/
- Renamed changelog.md to CHANGELOG.md
- Moved displaced docs to archive/ (ARCHITECTURE.md, implement.md, SETUP.md, AUDIT_REPORT.md)
- Removed docs/DOCUMENTATION_INDEX.md (replaced by docs/README.md)

### Files Renamed
- `changelog.md` → `CHANGELOG.md`

### Files Moved
- `PRD.md` → `docs/PRD.md`
- `ARCHITECTURE.md`, `implement.md`, `SETUP.md`, `AUDIT_REPORT.md` → `archive/`

### Files Created
- Root: CONTRIBUTING.md, CODE_OF_CONDUCT.md, SECURITY.md
- GitHub: .github/ISSUE_TEMPLATE/bug_report.md, .github/ISSUE_TEMPLATE/feature_request.md, .github/PULL_REQUEST_TEMPLATE.md
- Docs: README.md, ARCHITECTURE.md, INSTALLATION.md, DEVELOPMENT.md, API.md, BUILD_COMPILE.md, DEPLOYMENT.md, FAQ.md, TROUBLESHOOTING.md, WORKFLOW.md, QUICK_START.md, LEARNINGS.md, TODO.md

---

## v0.1.1 — Security & Robustness Audit Fixes
**2026-03-14 17:08 CST**

### Security Fixes
- **SSRF Prevention** (`wikipedia.ts`): `checkCitationUrl()` now validates URLs against an allowlist before fetching — blocks localhost, RFC 1918 private ranges, `.local`/`.internal` hostnames, and non-HTTP(S) schemes via new `isSafeExternalUrl()` helper
- **Input Validation** (`api/analyze/route.ts`, `api/citations/route.ts`): Added type guard (`typeof url !== 'string'`), length cap (2048 chars), and protocol whitelist (`http:`/`https:` only) to URL inputs; returns HTTP 400 on violation
- **Input Validation** (`api/writer/route.ts`): Added length limits — topic (500 chars), context (10,000 chars), instructions (2,000 chars); `platform` validated against enum; `sectionType` capped at 200 chars; all return HTTP 400 with clear message
- **Information Disclosure** (`providers.ts`): All three API error handlers now parse provider JSON responses and extract only `error.message` — raw response bodies are never forwarded to clients
- **Provider/Model Sanitization**: `provider` and `model` values from request bodies are now sliced to safe lengths (64 / 128 chars) across all three API routes before use

### Bug Fixes
- **Sidebar AI Status** (`Sidebar.tsx`): "AI Ready" indicator now reflects actual localStorage state — shows grey "No Provider" when no AI provider is configured, green "AI Ready" when one is active; re-reads on route change
- **localStorage Schema Validation** (`page.tsx`): History array from localStorage now validates each item's shape before use — prevents silent rendering errors if data is corrupted or manually edited

### Robustness
- **Fetch Timeouts** (`wikipedia.ts`): Added 15-second `AbortSignal.timeout()` to both MediaWiki API fetch calls; `checkCitationUrl` uses an 8-second timeout
- **Shell Scripts** (`run-source-linux.sh`, `run-source-mac.sh`): Added `set -e` to both scripts; quoted `$PORT` variable in final `npx` invocation

### Dependencies
- `npm audit fix` applied: patched 3 vulnerabilities (1 moderate `ajv` ReDoS, 2 high — `flatted` parse DoS, `minimatch` ReDoS)
- Result: 0 vulnerabilities

---

## v0.1.0 — Initial Build
**2026-02-19 19:55 CST**

### Features
- **Page Analyzer**: Paste a Wikipedia URL to get comprehensive quality analysis
  - Citation count per section
  - Missing citation detection (explicit `[citation needed]` + heuristic strong-claim detection)
  - Quality score calculation
  - AI-powered improvement suggestions
- **Citation Hunter**: Find missing citations and discover reliable sources
  - Automatic claim extraction from Wikipedia articles
  - AI-powered source suggestion with relevance scoring
  - Wiki markup generation for easy copy-paste
- **Content Writer**: Generate platform-appropriate content
  - Wikipedia NPOV style
  - IMDb biography format
  - General/freeform writing
  - Section type presets (Early Life, Career, Trivia, etc.)
  - Context-aware generation with custom instructions
- **BYOK Settings**: Bring Your Own Key provider management
  - OpenAI (GPT-4o, GPT-4o-mini, GPT-4-turbo, GPT-3.5-turbo)
  - Anthropic (Claude Opus 4.6, Sonnet 4.6, Haiku 4.5)
  - Google Gemini (2.0 Flash, 2.0 Pro, 1.5 Flash)
  - Groq (Llama 3.3 70B, Llama 3.1 8B, Mixtral 8x7B)
  - OpenRouter (200+ models)
  - Z.ai
  - Ollama (local models)
  - Custom OpenAI-compatible endpoints
  - API key visibility toggle, connection testing, per-provider model selection

### Tech Stack
- Next.js 16 (App Router)
- React 19
- Tailwind CSS v4
- TypeScript
- lucide-react icons
- Dark scholarly theme with amber/gold accents

### Architecture
- Client-side settings storage (localStorage) — keys never leave the browser
- Server-side Wikipedia API integration (MediaWiki API)
- Multi-provider AI abstraction with unified chat completion interface
- Responsive sidebar navigation
