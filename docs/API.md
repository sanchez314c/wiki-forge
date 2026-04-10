# WikiForge API Reference

WikiForge provides a REST API via Next.js API routes. All endpoints are POST requests that accept JSON payloads.

## Base URL

When running locally:
* Development: `http://localhost:3847/api`
* Production: `http://localhost:3000/api` (or your deployed URL)

## Authentication

WikiForge does not use authentication. AI provider API keys are passed in the request body and are never stored server-side.

---

## POST /api/analyze

Analyze a Wikipedia page for quality, missing citations, and improvement suggestions.

### Request

```json
{
  "url": "string (required, max 2048 chars)",
  "provider": "string (optional, provider ID)",
  "model": "string (optional, model name)",
  "providerConfig": {
    "apiKey": "string",
    "baseUrl": "string (optional)",
    "model": "string (optional)"
  }
}
```

### Response (200 OK)

```json
{
  "title": "string",
  "url": "string",
  "score": "number (0-100)",
  "totalCitations": "number",
  "missingCitations": [
    {
      "claim": "string",
      "section": "string",
      "severity": "high|medium|low"
    }
  ],
  "sections": [
    {
      "title": "string",
      "level": "number",
      "citationCount": "number",
      "hasCitations": "boolean"
    }
  ],
  "issues": [
    {
      "type": "string",
      "severity": "string",
      "description": "string",
      "section": "string (optional)",
      "suggestion": "string (optional)"
    }
  ],
  "suggestions": ["string"]
}
```

### Errors

* **400 Bad Request** — Invalid URL, URL too long, unsupported platform
* **500 Internal Server Error** — Wikipedia API error, analysis failed

### Example

```bash
curl -X POST http://localhost:3847/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://en.wikipedia.org/wiki/Ada_Lovelace",
    "provider": "openai",
    "model": "gpt-4o",
    "providerConfig": {
      "apiKey": "sk-..."
    }
  }'
```

---

## POST /api/citations

Find AI-suggested sources for missing citations on a Wikipedia page.

### Request

```json
{
  "url": "string (required, max 2048 chars)",
  "provider": "string (required, provider ID)",
  "model": "string (optional, model name)",
  "providerConfig": {
    "apiKey": "string",
    "baseUrl": "string (optional)",
    "model": "string (optional)"
  }
}
```

### Response (200 OK)

```json
{
  "results": [
    {
      "claim": "string",
      "section": "string",
      "severity": "high|medium|low",
      "sources": [
        {
          "title": "string",
          "url": "string",
          "snippet": "string",
          "relevance": "number (0-100)"
        }
      ],
      "wikiMarkup": "string (optional)"
    }
  ],
  "message": "string (only if no missing citations)"
}
```

### Errors

* **400 Bad Request** — Invalid URL, URL too long
* **500 Internal Server Error** — Wikipedia API error, citation search failed

### Example

```bash
curl -X POST http://localhost:3847/api/citations \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://en.wikipedia.org/wiki/Example",
    "provider": "anthropic",
    "providerConfig": {
      "apiKey": "sk-ant-..."
    }
  }'
```

---

## POST /api/writer

Generate content in platform-correct style (Wikipedia, IMDb, or general).

### Request

```json
{
  "topic": "string (required, 1-500 chars)",
  "platform": "wikipedia|imdb|general",
  "sectionType": "string (1-200 chars)",
  "context": "string (optional, max 10000 chars)",
  "instructions": "string (optional, max 2000 chars)",
  "provider": "string (required)",
  "model": "string (optional)",
  "providerConfig": {
    "apiKey": "string",
    "baseUrl": "string (optional)",
    "model": "string (optional)"
  }
}
```

### Response (200 OK)

```json
{
  "content": "string (generated content)"
}
```

### Errors

* **400 Bad Request** — Missing topic, no provider configured
* **500 Internal Server Error** — Content generation failed

### Example

```bash
curl -X POST http://localhost:3847/api/writer \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "Grace Hopper",
    "platform": "wikipedia",
    "sectionType": "Early Life",
    "provider": "google",
    "providerConfig": {
      "apiKey": "AIza..."
    }
  }'
```

---

## Platform Prompts

### Wikipedia

NPOV (Neutral Point of View), encyclopedic tone, no peacock terms, no weasel words, citation placeholders.

### IMDb

Third person for bios, present/past tense based on living status, factual, film titles and dates.

### General

Biographical, neutral tone, proper grammar, logical organization.

---

## Error Response Format

All errors return JSON:

```json
{
  "error": "Error message describing what went wrong"
}
```

Common error messages:
* "URL is required"
* "Invalid URL scheme"
* "Currently only Wikipedia URLs are supported"
* "No AI provider configured"
* "Wikipedia API error: [details]"
* "Anthropic API error (401): [details]"

---

## Rate Limiting

WikiForge does not enforce rate limiting. However:

* Wikipedia may rate-limit based on IP address
* AI providers have their own rate limits
* Be respectful of external APIs

---

## WebSocket / Streaming

Currently not supported. All requests are standard HTTP POST with JSON responses.

---

## CORS

CORS is not configured. The API is designed for same-origin requests from the WikiForge frontend only.

---

## TypeScript Interfaces

For type safety, import the interfaces from `src/types/index.ts`:

```typescript
import type {
  WikiPage,
  AnalysisResult,
  WriterRequest,
  WriterResponse,
  ChatMessage,
  UserSettings,
  ProviderConfig
} from '@/types';
```

---

## Testing the API

### Using curl

```bash
# Test analyze endpoint
curl -X POST http://localhost:3847/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"url": "https://en.wikipedia.org/wiki/Test"}'

# Test writer endpoint (requires provider)
curl -X POST http://localhost:3847/api/writer \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "Test",
    "platform": "general",
    "sectionType": "Overview",
    "provider": "ollama",
    "providerConfig": {"apiKey": ""}
  }'
```

### Using the Settings Page Test Button

The Settings page has a test button for each provider that calls the `/api/writer` endpoint with a minimal prompt.

---

## Integration Examples

### JavaScript/TypeScript

```typescript
const response = await fetch('/api/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    url: 'https://en.wikipedia.org/wiki/Example',
    provider: 'openai',
    model: 'gpt-4o',
    providerConfig: { apiKey: 'sk-...' }
  })
});

const data = await response.json();
console.log(data.score);
```

### Python

```python
import requests

response = requests.post('http://localhost:3847/api/analyze', json={
    'url': 'https://en.wikipedia.org/wiki/Example',
    'provider': 'openai',
    'providerConfig': {'apiKey': 'sk-...'}
})

data = response.json()
print(data['score'])
```
