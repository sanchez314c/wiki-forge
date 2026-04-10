# WikiForge Architecture

## System Overview

WikiForge is a Next.js 16 application using the App Router pattern. The application consists of:

* **Frontend**: React 19 components with TypeScript
* **Backend**: Next.js API routes that proxy AI provider requests
* **State**: Browser localStorage (no server-side database)
* **External Services**: Wikipedia MediaWiki API, AI provider APIs

## Directory Structure

```
wikiforge/
├── src/
│   ├── app/                 # Next.js App Router
│   │   ├── analyze/         # Page Analyzer UI
│   │   ├── citations/       # Citation Hunter UI
│   │   ├── writer/          # Content Writer UI
│   │   ├── settings/        # Settings UI
│   │   ├── api/             # API routes
│   │   │   ├── analyze/     # POST /api/analyze
│   │   │   ├── citations/   # POST /api/citations
│   │   │   └── writer/      # POST /api/writer
│   │   ├── layout.tsx       # Root layout with Sidebar
│   │   ├── page.tsx         # Dashboard
│   │   └── globals.css      # Global styles and design tokens
│   ├── components/          # Shared React components
│   │   └── Sidebar.tsx      # Navigation sidebar
│   ├── lib/                 # Utility libraries
│   │   ├── ai/
│   │   │   └── providers.ts # Multi-provider AI abstraction
│   │   └── wiki/
│   │       └── wikipedia.ts # Wikipedia API client
│   └── types/
│       └── index.ts         # Shared TypeScript interfaces
├── public/                  # Static assets
├── docs/                    # Documentation
└── archive/                 # Archived files
```

## Component Architecture

### Frontend Components

**Sidebar** (`src/components/Sidebar.tsx`)
* Fixed-position navigation (260px width)
* Route-based active state highlighting
* Displays AI provider status from localStorage
* Re-checks provider status on route change

**Page Components**
* All use `'use client'` directive (client-side interactivity)
* Manage local state with React hooks
* Read/write to localStorage for persistence
* Fetch data from API routes

### Backend API Routes

**POST /api/analyze**
* Fetches Wikipedia page via MediaWiki API
* Parses wikitext for citations and missing citations
* Calculates quality score (0-100)
* Optionally calls AI for improvement suggestions
* Returns: score, issues, sections, suggestions

**POST /api/citations**
* Fetches Wikipedia page
* For each missing citation (max 15):
  * Calls AI to suggest 2-3 sources
  * Generates wiki markup
* Returns: array of claims with suggested sources

**POST /api/writer**
* Validates inputs (topic, platform, section type)
* Selects system prompt based on platform
* Calls AI with system + user prompts
* Returns: generated content text

## Data Flow

### Page Analysis Flow

```
User enters URL
    ↓
Frontend validates URL
    ↓
POST /api/analyze with provider config
    ↓
API route fetches from Wikipedia API
    ↓
Parse wikitext for citations/sections
    ↓
Calculate score
    ↓
If AI configured: request suggestions
    ↓
Return results to frontend
    ↓
Display analysis + save to localStorage history
```

### Citation Hunter Flow

```
User enters URL
    ↓
POST /api/citations with provider config
    ↓
API route fetches from Wikipedia API
    ↓
Extract missing citations
    ↓
For each missing citation (max 15):
  • Call AI for sources
  • Parse JSON response
  • Add to results
    ↓
Return array of claims with sources
```

### Content Writer Flow

```
User enters topic, platform, instructions
    ↓
POST /api/writer with provider config
    ↓
Select platform-specific system prompt
    ↓
Build user prompt from inputs
    ↓
Call AI
    ↓
Return generated content
```

## AI Provider Abstraction

The `chatCompletion()` function in `src/lib/ai/providers.ts` normalizes three API formats:

1. **Anthropic**: `/v1/messages`, `x-api-key` header, system message separate
2. **Google Gemini**: `/models/{model}:generateContent?key=`, API key as query param
3. **OpenAI-compatible**: `/chat/completions`, `Authorization: Bearer` header

Supported providers:
* OpenAI (GPT-4o, GPT-4o-mini, GPT-4-turbo, GPT-3.5-turbo)
* Anthropic (Claude Opus 4.6, Sonnet 4.6, Haiku 4.5)
* Google Gemini (2.0 Flash, 2.0 Pro, 1.5 Flash)
* Groq (Llama 3.3 70B, Llama 3.1 8B, Mixtral 8x7B)
* OpenRouter (200+ models)
* Z.ai
* Ollama (local, no API key)
* Custom OpenAI-compatible endpoints

## Wikipedia API Integration

WikiForge uses the MediaWiki REST API:

* **Base URL**: `https://en.wikipedia.org/w/api.php`
* **Endpoints**:
  * `action=parse` — Get parsed HTML, sections, categories
  * `action=query` — Get wikitext for citation analysis
* **Timeout**: 15 seconds (AbortSignal.timeout)
* **Rate Limiting**: None enforced (relies on Wikipedia's limits)

## State Management

### localStorage Keys

**wikiforge_settings**
```typescript
{
  providers: {
    [providerId]: {
      apiKey: string,
      baseUrl?: string,
      model?: string
    }
  },
  activeProvider: string,
  activeModel: string
}
```

**wikiforge_history**
```typescript
[
  {
    title: string,
    url: string,
    score: number,
    issues: number,
    timestamp: string
  }
  // Max 20 entries
]
```

### State Synchronization

* Settings page writes to localStorage on change
* Sidebar re-checks localStorage on route change
* Dashboard reads history on mount
* Analysis pages write to history after completion

## Security Architecture

### Client-Side Keys

* API keys stored in localStorage (never server-side)
* Keys sent in POST body to API routes
* API routes proxy requests to providers
* Keys never logged or included in error messages

### URL Validation

* HTTP/HTTPS schemes only
* Max 2048 characters
* Private IP ranges blocked for external link checking

### Error Handling

* Errors parsed to extract message only
* Raw error bodies never exposed
* API keys sanitized from all responses

## Known Limitations

1. **IMDb Support**: Stub exists but parser not implemented
2. **Citation Health Checking**: Function exists but never called
3. **Citations Added Counter**: Hardcoded to 0
4. **No Retry Logic**: API calls fail on first error
5. **No Streaming**: All requests wait for full response
6. **No Tests**: tests/ directory is empty

## Future Enhancements

* IMDb parsing and analysis
* Real citation URL health checking
* Track citations added to articles
* Streaming AI responses
* Retry logic with exponential backoff
* Automated tests
