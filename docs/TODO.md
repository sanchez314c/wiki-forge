# TODO — Known Issues, Planned Features, and Technical Debt

## Known Issues

### High Priority

* **No automated tests** — tests/ directory is empty. Every change requires manual testing.
* **Streaming not implemented** — AI responses wait for full completion, causing slow perceived performance.
* **No retry logic** — API calls fail on first error. No exponential backoff or retry.

### Medium Priority

* **Citations Added counter hardcoded to 0** — Feature not tracked.
* **IMDb support stub exists but not implemented** — Only Wikipedia works currently.
* **Citation health checking function exists but never called** — `checkCitationUrl()` is unused.
* **No loading states for errors** — Only success loading state exists. Error UI is basic.

### Low Priority

* **Section level offset** — UI subtracts 2 from level for display (Wikipedia == is level 2). This is confusing.
* **Strong-claim heuristic false positives** — Flags legitimate claims that happen to use strong words.
* **No mobile optimization** — Interface is desktop-first. Mobile layout is untested.

## Planned Features

### Core Features

* [ ] **IMDb parsing and analysis** — Implement the stub that exists. Parse IMDb pages for Mini Bio, Trivia, Quotes sections.
* [ ] **Real citation URL health checking** — Check if citation URLs are still alive. Performance concerns to address.
* [ ] **Track citations added** — Increment counter when user marks citation as added. Requires backend state or browser extension.
* [ ] **Streaming AI responses** — Stream responses in real-time instead of waiting for completion. StreamChunk type exists but unused.

### Enhancements

* [ ] **Export analysis results** — Allow downloading analysis as PDF or JSON.
* [ ] **Batch analysis** — Analyze multiple URLs in one run.
* [ ] **Citation comparison** — Compare citations across multiple article versions.
* [ ] **Historical analysis** — Track article quality over time using Wikipedia revision history.

### AI Features

* [ ] **Real web search integration** — Use Google Programmable Search or Bing Search API for actual source discovery (not hallucinated).
* [ ] **Multi-language support** — Support for non-English Wikipedias.
* [ ] **Citation quality scoring** — Rate sources by reliability (e.g., academic journals > blogs).

### UI/UX

* [ ] **Mobile optimization** — Responsive design for phones and tablets.
* [ ] **Dark/light theme toggle** — Currently dark-only.
* [ ] **Custom accent color** — Allow users to choose accent color.
* [ ] **Keyboard shortcuts** — Power user shortcuts for common actions.

## Technical Debt

### Code Quality

* [ ] **Add TypeScript strict null checks** — Some files use loose null handling.
* [ ] **Extract large components** — Analyze page (page.tsx) is 235 lines. Consider splitting.
* [ ] **Consolidate duplicate code** — Settings page has repeated provider card rendering logic.
* [ ] **Remove backup files** — `.backup.*` files litter the codebase. Clean up or move to archive/.

### Architecture

* [ ] **Proper wikitext parser** — Replace regex-based parsing with a proper MediaWiki wikitext parser.
* [ ] **Error boundary components** — Add React error boundaries to prevent white-screen crashes.
* [ ] **Logging system** — Replace console.log with proper logging (e.g., pino, winston).
* [ ] **Metrics collection** — Add analytics (privacy-respecting) to understand usage.

### Performance

* [ ] **Optimize citation hunting** — Batch multiple citations into single AI call, or parallel requests.
* [ ] **Add response caching** — Cache Wikipedia API responses and AI suggestions.
* [ ] **Lazy load components** — Use React.lazy() for code splitting.
* [ ] **Optimize bundle size** — Analyze and reduce JavaScript bundle.

### Security

* [ ] **Add rate limiting** — Prevent abuse of API routes.
* [ ] **Add CSP headers** — Content Security Policy to prevent XSS.
* [ ] **Add CSRF protection** — Although not strictly necessary for localStorage-only app.

### Documentation

* [ ] **Add JSDoc comments** — Document public functions and interfaces.
* [ ] **Add architecture diagrams** — Visual diagrams of system components.
* [ ] **Add contribution examples** — Show example PRs for common tasks.
* [ ] **Add video tutorials** — Screen recordings of common workflows.

## Wishlist

### Nice-to-Have Features

* [ ] **Browser extension** — Chrome/Firefox extension to analyze Wikipedia pages inline.
* [ ] **CLI tool** — Command-line interface for batch analysis.
* [ ] **API for developers** — Public API for third-party integrations.
* [ ] **Collaborative features** — Share analyses with others, comment on suggestions.
* [ ] **Machine learning models** — Train custom models for citation quality assessment.

### Integrations

* [ ] **Wayback Machine** — Check archived versions of dead citation URLs.
* [ ] **Crossref API** — Find DOI links for academic sources.
* [ ] **Wikidata integration** — Use structured data from Wikidata.
* [ ] **Wikipedia talk page analysis** — Analyze article discussions for contentions.

### Research

* [ ] **Citation network analysis** — Visualize how articles cite each other.
* [ ] **Editor behavior study** — Understand how editors use the tool (privacy-respecting).
* [ ] **Quality metrics validation** — Correlate WikiForge scores with Wikipedia quality assessments.

## Help Wanted

If you want to contribute, these are good starting points:

* **Add tests** — Set up Vitest and write first test suite.
* **Improve error handling** — Add better error messages and recovery options.
* **Mobile optimization** — Make the UI responsive on phones.
* **Documentation** — Improve docs, add examples, write tutorials.
* **Bug fixes** — Check [GitHub Issues](https://github.com/sanchez314c/wikiforge/issues) for bugs to fix.

See [CONTRIBUTING.md](../CONTRIBUTING.md) for contribution guidelines.

## Timeline

No fixed timeline. Development is community-driven and depends on contributor availability.

Priority order:
1. High priority issues
2. Core features
3. Enhancements
4. Technical debt
5. Wishlist

---

**Last Updated**: 2026-04-11

For the latest version, see the GitHub repository.
