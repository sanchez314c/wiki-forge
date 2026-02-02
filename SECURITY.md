# Security Policy

## Supported Versions

Currently, WikiForge is in active development (v0.1.0). Security updates will be provided for the latest version.

## Reporting a Vulnerability

If you discover a security vulnerability in WikiForge, please report it responsibly.

**Do NOT open a public issue.**

Instead, send an email to: jason@jasonpaulmichaels.co

Please include:
* A description of the vulnerability
* Steps to reproduce the issue
* Potential impact if exploited
* Suggested fix (if known)

I will acknowledge receipt within 48 hours and provide a timeline for resolution. Once fixed, a security advisory will be published.

## Security Considerations for WikiForge

### Client-Side API Keys
WikiForge stores AI provider API keys in browser localStorage. This means:
* Keys are never sent to WikiForge servers
* Keys persist only on the user's device
* Anyone with access to the browser can view the keys
* Clearing localStorage will remove all configured keys

### URL Validation
The application validates URLs before processing:
* Only HTTP/HTTPS schemes are accepted
* URLs longer than 2048 characters are rejected
* Private IP ranges are blocked from external link checking

### External API Calls
WikiForge proxies AI provider requests through Next.js API routes to prevent API keys from appearing in browser network logs. However, the actual API calls are made to third-party services (OpenAI, Anthropic, Google, etc.) outside of WikiForge's control.

### Data Storage
* No user data is stored on WikiForge servers
* Analysis history is stored in browser localStorage (max 20 entries)
* No authentication or user accounts
* No server-side session management

### Wikipedia API
WikiForge uses the public Wikipedia MediaWiki REST API. This API:
* Requires no authentication
* Is rate-limited by Wikipedia
* Returns publicly available content only

## Dependencies

Security vulnerabilities in dependencies should be reported through standard channels:
* npm: https://www.npmjs.com/advisories
* GitHub: https://github.com/sanchez314c/wikiforge/security/advisories

I will update dependencies promptly when security vulnerabilities are disclosed.
