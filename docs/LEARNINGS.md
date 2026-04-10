# Learnings & Development Notes

This document captures lessons learned during WikiForge development, gotchas, and things that didn't work as expected.

## AI Provider Integration

### Lesson: API Format Fragmentation

**Problem**: AI providers have three different API formats:
* Anthropic: Separate system message, `/v1/messages` endpoint
* Gemini: API key as query param, contents array format
* OpenAI-compatible: Standard messages array, `/chat/completions` endpoint

**Solution**: Created `chatCompletion()` wrapper that normalizes all three formats. Adding a new provider requires determining which format it uses.

**Gotcha**: The OpenAI-compatible format is most common (Groq, OpenRouter, Ollama, Z.ai all use it), but Anthropic and Gemini are unique.

### Lesson: Error Message Sanitization

**Problem**: AI providers return detailed error messages that may include sensitive information.

**Solution**: Parse error JSON to extract only the message field. Never include raw error bodies in responses.

**Code**:
```typescript
try { const parsed = JSON.parse(err); errMsg += `: ${parsed?.error?.message || 'Request failed'}`; }
catch { /* non-JSON error body */ }
```

### Lesson: Hallucinated Sources

**Problem**: AI-suggested sources are hallucinated, not from real web search.

**Impact**: Users must verify all sources before adding to Wikipedia. This is a limitation, not a bug.

**Future**: Could integrate real web search API (Google Programmable Search, Bing Search API) for actual source discovery.

## Wikipedia API Integration

### Lesson: Wikitext vs HTML

**Problem**: Wikipedia provides both parsed HTML and raw wikitext. HTML is easier to display but wikitext is needed for citation analysis.

**Solution**: Fetch both via MediaWiki API:
* `action=parse` for HTML and sections
* `action=query` for wikitext

**Gotcha**: The two endpoints return data in different formats, requiring separate parsing logic.

### Lesson: Regex Parsing is Fragile

**Problem**: Citation extraction uses regex patterns like `/<ref[^>]*>(.*?)<\/ref>/gs`.

**Risk**: May break on non-standard wikitext or unusual citation formats.

**Mitigation**: Keep regex patterns simple, test on diverse pages. Consider a proper wikitext parser in the future.

### Lesson: Timeout Handling

**Problem**: Wikipedia API can be slow, causing requests to hang.

**Solution**: Use `AbortSignal.timeout(15000)` for all external fetches.

**Code**:
```typescript
function withTimeout(ms: number = 15000): AbortSignal {
  return AbortSignal.timeout(ms);
}

fetch(url, { signal: withTimeout() })
```

## State Management

### Lesson: localStorage is Volatile

**Problem**: Users can clear browser data, losing all settings and history.

**Mitigation**: This is expected behavior. No server-side state means no data recovery.

**Trade-off**: Simplified deployment and privacy vs. data persistence.

### Lesson: Schema Validation

**Problem**: localStorage can contain corrupted data from previous versions.

**Solution**: Validate schema on read. Dashboard filters history array to ensure valid objects.

**Code**:
```typescript
const validated = parsed.filter(
  (item): item is RecentAnalysis =>
    typeof item === 'object' &&
    item !== null &&
    typeof item.title === 'string' &&
    typeof item.url === 'string' &&
    typeof item.score === 'number' &&
    typeof item.issues === 'number' &&
    typeof item.timestamp === 'string'
);
```

## UI/UX

### Lesson: Sidebar Re-render on Route Change

**Problem**: Settings page saves provider config, but sidebar doesn't update until refresh.

**Solution**: Add `pathname` to useEffect dependency so sidebar re-checks localStorage on route change.

**Code**:
```typescript
useEffect(() => {
  // check localStorage
}, [pathname]); // re-check on route change
```

### Lesson: Strong-Claim Heuristic False Positives

**Problem**: The heuristic for detecting strong claims without citations flags legitimate claims.

**Example**: "She was the first woman to..." gets flagged even if cited in the next sentence.

**Trade-off**: Better to over-flag than under-flag. Users can dismiss false positives.

## Next.js Specific

### Lesson: App Router Data Fetching

**Problem**: API routes fetch Wikipedia data on server, but AI provider config comes from client localStorage.

**Solution**: Send provider config in POST body from client to API route.

**Gotcha**: This means API keys are sent over the network, but only to our server, not directly to AI providers.

### Lesson: Client Components Required for All Pages

**Problem**: All pages use localStorage and interactivity, requiring `'use client'` directive.

**Impact**: No server components, meaning no server-side rendering benefits for pages.

**Trade-off**: Simplified state management vs. lost SSR benefits.

## Security

### Lesson: SSRF Protection

**Problem**: External link checking could be abused to probe internal networks.

**Solution**: Block private IP ranges in `isSafeExternalUrl()` function.

**Ranges blocked**: localhost, 127.0.0.1, ::1, 192.168.x.x, 10.x.x.x, 172.16-31.x.x

### Lesson: API Key Sanitization

**Problem**: Error logs might include API keys if not careful.

**Solution**: Never log providerConfig. Only log provider ID and model.

## Performance

### Lesson: No Streaming = Slower Perceived Performance

**Problem**: AI responses wait for full completion before displaying.

**Impact**: Users stare at loading spinner for 5-10 seconds.

**Future**: Implement streaming responses for real-time output (StreamChunk type exists but unused).

### Lesson: Citation Hunting is Slow

**Problem**: 15 missing citations × 1 AI call each = very slow.

**Mitigation**: Cap at 15 citations. Still slow but manageable.

**Future**: Batch multiple citations into single AI call, or parallel requests.

## Testing

### Lesson: No Tests = Fear of Refactoring

**Problem**: No automated tests means every change risks breaking something.

**Impact**: Refactoring is risky, regression testing is manual.

**Future**: Add Vitest for unit tests, Playwright for E2E tests. Target 80% coverage.

## Deployment

### Lesson: Vercel is Easiest

**Problem**: Self-hosting requires configuring Node.js, PM2, Nginx, SSL.

**Solution**: Use Vercel for zero-config deployment.

**Trade-off**: Vendor lock-in vs. simplicity.

## Things That Didn't Work

### IMDb Parsing

**Attempted**: Added `extractImdbId()` function and platform detection.

**Status**: Stub exists but parser never implemented. Wikipedia parsing is complex enough; IMDb would require scraping HTML (no API).

### Citation Health Checking

**Attempted**: Added `checkCitationUrl()` function with `isAlive` and `lastChecked` fields.

**Status**: Function exists but never called. Would require checking dozens of URLs per analysis, causing performance issues.

### Citations Added Counter

**Attempted**: Dashboard shows "Citations Added" stat.

**Status**: Hardcoded to 0. Tracking would require backend state or browser extension integration.

## Future Improvements

### High Priority
* Add automated tests
* Implement streaming responses
* Add retry logic for failed API calls

### Medium Priority
* Optimize citation hunting (batch or parallel)
* Add real web search for source discovery
* Mobile optimization

### Low Priority
* IMDb parsing (if demand exists)
* Citation health checking (if performant)
* Export analysis results

## Advice for Future Contributors

1. **Read the whole file** before editing. The codebase is small enough that context matters.
2. **Test with real Wikipedia pages**, not just test cases. Edge cases are common.
3. **Preserve error messages** for debugging, but sanitize before sending to clients.
4. **Keep components small**. The analyze page is pushing 300 lines — consider splitting.
5. **Document non-obvious decisions** in code comments. Future you will thank you.
