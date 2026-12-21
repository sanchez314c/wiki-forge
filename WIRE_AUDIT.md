# WikiForge Wire Audit
Generated: 2026-05-04

## Summary
- **Wires traced**: 42
- **Dead wires fixed**: 4
- **Partial / documented**: 2
- **Build status**: PASS (TypeScript clean, all 11 routes compiled)

---

## Pages → API Routes

| Source | Target | Status |
|--------|--------|--------|
| `/analyze` page → POST `/api/analyze` | `url`, `provider`, `model`, `providerConfig` | LIVE |
| `/citations` page → POST `/api/citations` | `url`, `provider`, `model`, `providerConfig` | LIVE |
| `/writer` page → POST `/api/writer` | `topic`, `platform`, `sectionType`, `context`, `instructions`, `provider`, `model`, `providerConfig` | LIVE |
| `/settings` page → POST `/api/writer` (test) | `topic`, `platform`, `sectionType`, `instructions`, `provider`, `model`, `providerConfig` | LIVE (provider connectivity test) |

---

## API Routes → Lib Imports

| Source | Target | Status |
|--------|--------|--------|
| `/api/analyze` → `fetchWikipediaPage` | Used to parse page content, sections, citations | LIVE |
| `/api/analyze` → `chatCompletion` | Used for AI suggestions (optional, skipped if no provider) | LIVE |
| `/api/analyze` → `detectPlatform` | Guards non-wikipedia URLs with early 400 | LIVE |
| `/api/citations` → `fetchWikipediaPage` | Used to extract missing citations | LIVE |
| `/api/citations` → `chatCompletion` | Used for AI source suggestion + wiki markup generation | LIVE |
| `/api/citations` → `detectPlatform` | **FIXED** — was missing; non-wikipedia URLs fell through to `fetchWikipediaPage` which threw a vague error. Now returns clean 400. | FIXED |
| `/api/writer` → `chatCompletion` | Core content generation | LIVE |
| `/api/writer` ← `fetchWikipediaPage` | Not imported — writer is prompt-only, no page fetching needed | LIVE (correct absence) |

---

## localStorage Keys

| Key | Written by | Read by | Status |
|-----|-----------|---------|--------|
| `wikiforge_settings` | `/settings` page | `/analyze`, `/citations`, `/writer` pages; `Sidebar`; `/` (dashboard) | LIVE |
| `wikiforge_history` | `/analyze` page (on success) | `/` (dashboard) | LIVE |

---

## Type Exports → Consumers

| Type | Exported from | Imported by | Status |
|------|--------------|-------------|--------|
| `AIProvider` | `types/index.ts` | `providers.ts` (types `PROVIDERS[]` and `getProvider` return) | LIVE |
| `UserSettings` | `types/index.ts` | `settings/page.tsx` | LIVE |
| `ProviderConfig` | `types/index.ts` | `providers.ts`, `settings/page.tsx` | LIVE |
| `ChatMessage` | `types/index.ts` | `providers.ts` | LIVE |
| `WikiPage` | `types/index.ts` | `wikipedia.ts` (return type of `fetchWikipediaPage`) | LIVE |
| `WikiSection` | `types/index.ts` | `wikipedia.ts` | LIVE |
| `Citation` | `types/index.ts` | `wikipedia.ts` | LIVE |
| `MissingCitation` | `types/index.ts` | `wikipedia.ts` | LIVE |
| `SuggestedSource` | `types/index.ts` | **DEAD** — field `MissingCitation.suggestedSources` was never populated by `findMissingCitations()`, never read by any route or page. Both removed. | FIXED |

---

## Provider Config → `chatCompletion` Dispatch

| Provider ID | Handler branch | Status |
|-------------|---------------|--------|
| `anthropic` | `buildAnthropicRequest` → `/v1/messages`, `x-api-key` header | LIVE |
| `google` | `buildGeminiRequest` → `/models/{model}:generateContent?key=`, no auth header | LIVE |
| `openai` | OpenAI-compatible fallback → `/chat/completions`, `Authorization: Bearer` | LIVE |
| `groq` | OpenAI-compatible fallback | LIVE |
| `openrouter` | OpenAI-compatible fallback + `HTTP-Referer`/`X-Title` headers | LIVE |
| `zai` | OpenAI-compatible fallback | LIVE |
| `ollama` | OpenAI-compatible fallback — **FIXED**: `safeAiBaseUrl` blocked `localhost`, making Ollama permanently non-functional. `allowLocal=true` flag added for `ollama` provider ID. | FIXED |
| `custom` | OpenAI-compatible fallback | LIVE (user provides their own base URL) |

---

## Library Function Exports

| Function | File | Exported | Used externally | Status |
|----------|------|----------|-----------------|--------|
| `fetchWikipediaPage` | `wikipedia.ts` | yes | `/api/analyze`, `/api/citations` | LIVE |
| `extractWikiTitle` | `wikipedia.ts` | ~~yes~~ → no | Only called internally by `fetchWikipediaPage` | FIXED — `export` removed |
| `extractImdbId` | `wikipedia.ts` | yes | No current caller | PARTIAL — kept exported, marked with comment; IMDb support is planned |
| `detectPlatform` | `utils.ts` | yes | `/api/analyze`, `/api/citations` (after fix) | LIVE |
| `chatCompletion` | `providers.ts` | yes | All 3 API routes | LIVE |
| `getProvider` | `providers.ts` | yes | Called internally by `chatCompletion` | LIVE (internal use) |
| `PROVIDERS` | `providers.ts` | yes | `settings/page.tsx` | LIVE |

---

## Dead Wire Fixes Applied

### 1. `extractWikiTitle` — removed `export`
**File**: `src/lib/wiki/wikipedia.ts`
Only called inside `fetchWikipediaPage`. No external consumer. `export` keyword removed; function remains private to the module.

### 2. `SuggestedSource` + `MissingCitation.suggestedSources` — removed dead scaffolding
**File**: `src/types/index.ts`
`findMissingCitations()` never populated `suggestedSources`. No API route or page ever read it. Both the field and the `SuggestedSource` interface removed. The AI-sourced suggestions in `/api/citations` use their own inline type, unrelated to this.

### 3. `/api/citations` missing platform guard — added `detectPlatform` check
**File**: `src/app/api/citations/route.ts`
`/api/analyze` rejected non-wikipedia URLs with a clean 400 early. `/api/citations` did not — it would call `fetchWikipediaPage` on an IMDb or arbitrary URL and throw a confusing internal error. Added identical platform guard + `detectPlatform` import.

### 4. Ollama provider blocked by `safeAiBaseUrl` — added `allowLocal` flag
**File**: `src/lib/ai/providers.ts`
`safeAiBaseUrl` blocked `localhost`/`127.0.0.1` as a security measure against SSRF. Correct for external providers. Wrong for Ollama, which is explicitly a local provider and the only one with `http://localhost:11434/v1` as its default base URL. Added `allowLocal` boolean parameter; `chatCompletion` passes `true` when `providerId === 'ollama'`. All other providers retain the block.

---

## Partial / Documented Gaps (not bugs, not fixed)

| Item | Notes |
|------|-------|
| `extractImdbId` | Exported, no current caller. IMDb support is planned (CLAUDE.md, CLAUDE project notes). Kept exported with clarifying comment. |
| Dashboard "Citations Added" counter hardcoded to `0` | Known — documented in `CLAUDE.md`. Requires tracking write events in localStorage, separate feature. |
