# FAQ

## General

### What is WikiForge?

WikiForge is an AI-powered toolkit for Wikipedia and IMDb contributors. It provides three tools:
* Page Analyzer — Quality scoring and issue detection
* Citation Hunter — AI-suggested sources for missing citations
* Content Writer — Platform-correct content generation

### Is WikiForge free?

Yes. WikiForge is open-source (MIT license) and free to use. However, you need your own API keys for AI providers (OpenAI, Anthropic, Google, etc.), which may have costs associated with them.

### Do I need an account?

No. WikiForge runs entirely in your browser with no user accounts or authentication.

### What happens to my data?

All data is stored locally in your browser's localStorage. Nothing is sent to WikiForge servers except through AI provider APIs (which you control).

### Can I use WikiForge offline?

Partial. The UI loads, but Wikipedia and AI features require internet access.

## Installation and Setup

### How do I install WikiForge?

See [INSTALLATION.md](INSTALLATION.md) for detailed instructions. Briefly:
```bash
git clone https://github.com/sanchez314c/wikiforge.git
cd wikiforge
npm install
npm run dev
```

### What are the system requirements?

* Node.js 18 or higher
* npm 9 or higher
* 4GB RAM minimum (8GB recommended)
* Modern web browser (Firefox, Chrome, Safari, Edge)

### Can I run WikiForge on my own server?

Yes. See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment options including Vercel, Docker, and VPS.

### Does WikiForge work on mobile?

The interface is desktop-optimized but should work on tablets and larger phones. Mobile optimization is planned for the future.

## AI Providers

### Which AI providers are supported?

* OpenAI (GPT-4o, GPT-4o-mini, GPT-4-turbo, GPT-3.5-turbo)
* Anthropic (Claude Opus 4.6, Sonnet 4.6, Haiku 4.5)
* Google Gemini (2.0 Flash, 2.0 Pro, 1.5 Flash)
* Groq (Llama 3.3 70B, Llama 3.1 8B, Mixtral 8x7B)
* OpenRouter (200+ models)
* Z.ai
* Ollama (local models, no API key required)
* Custom OpenAI-compatible endpoints

### Do I need an API key?

For most providers, yes. Ollama is the exception (runs locally, no key). You can use OpenRouter to access multiple providers with one key.

### Where do I get API keys?

* OpenAI: platform.openai.com
* Anthropic: console.anthropic.com
* Google: makersuite.google.com/app/apikey
* Groq: console.groq.com
* OpenRouter: openrouter.ai/keys

### Are my API keys secure?

Keys are stored in your browser's localStorage and are never sent to WikiForge servers. They are only sent directly to the AI provider you've configured.

### Can I use Ollama for free?

Yes. Ollama runs locally on your computer and requires no API key. Install Ollama, then configure it in WikiForge Settings.

### Which provider should I use?

* Best quality: GPT-4o or Claude Opus
* Fastest: Groq (Llama models)
* Free: Ollama (local)
* Most options: OpenRouter

## Features

### Why is IMDb not working?

IMDb support is not yet implemented. The stub exists but the parser needs to be built. Wikipedia support is fully functional.

### How accurate is the quality score?

The score is a heuristic based on citation coverage and missing citations. It's a starting point for human evaluation, not a definitive quality metric.

### Are the AI-suggested citations real?

The AI generates plausible sources, but you should always verify them before adding to Wikipedia. The sources are hallucinated based on the claim, not from a real web search.

### Can I export analysis results?

Not directly. You can copy-paste the results or use your browser's print function to save as PDF.

### How do I track citations I've added?

Currently, the "Citations Added" counter is hardcoded to 0. This feature is planned for the future.

## Troubleshooting

### Why is the analysis stuck loading?

* Check your internet connection
* Verify Wikipedia is accessible
* Try a different Wikipedia URL
* Check browser console for errors (F12)

### Why is AI not responding?

* Verify your API key is correct
* Check the provider's status page for outages
* Ensure you have available API quota
* Try the test button in Settings

### Why do I get "Invalid URL"?

* Ensure the URL starts with http:// or https://
* Check that it's a valid Wikipedia URL format
* URLs longer than 2048 characters are rejected

### Why is Ollama not connecting?

* Ensure Ollama is running: `ollama serve`
* Check the base URL in Settings (default: http://localhost:11434/v1)
* Verify Ollama is installed correctly

### Clearing settings and starting over

Open browser DevTools (F12), go to Console, and run:
```javascript
localStorage.clear()
location.reload()
```

## Development

### Can I contribute to WikiForge?

Yes! See [CONTRIBUTING.md](../CONTRIBUTING.md) for guidelines.

### What tech stack does WikiForge use?

* Next.js 16 (App Router)
* React 19
* TypeScript 5
* Tailwind CSS v4
* Node.js 18+

See [TECHSTACK.md](TECHSTACK.md) for full details.

### How do I add a new AI provider?

Edit `src/lib/ai/providers.ts` and add the provider configuration. See [DEVELOPMENT.md](DEVELOPMENT.md) for details.

### Are there any tests?

Not yet. The tests/ directory is empty. We're working on adding tests.

### Why is there no database?

WikiForge is designed to be stateless. All user data is stored client-side in localStorage. This simplifies deployment and privacy.

## Privacy and Security

### Is WikiForge private?

Yes. All data is stored locally in your browser. No tracking, no analytics, no accounts.

### Can WikiForge see my API keys?

No. Keys are stored in your browser's localStorage and sent directly to AI providers, not to WikiForge servers.

### What data does WikiForge send to AI providers?

* For analysis: Page content, section titles, missing citations
* For citation hunting: Article title, section, claim text
* For content writing: Your topic, platform, instructions

### Does WikiForge work with Wikipedia's bot policy?

WikiForge is a tool for human editors, not an automated bot. You should always verify AI-generated content before adding to Wikipedia.

## Legal

### Is AI-generated content allowed on Wikipedia?

Wikipedia requires human oversight. AI can help draft content, but you must:
* Verify all facts
* Add proper citations
* Ensure neutral point of view
* Disclose AI assistance if relevant

### Can I use WikiForge for commercial purposes?

WikiForge is MIT-licensed, so yes. However, AI providers have their own terms of service.

### Who owns the content I generate?

You own the content you create with WikiForge. The AI providers' terms may apply to generated content.

## Getting Help

### Where can I get help?

* Check this FAQ
* Read the documentation in docs/
* Open a GitHub Issue
* Start a GitHub Discussion

### How do I report bugs?

Open a GitHub Issue using the bug report template. See [CONTRIBUTING.md](../CONTRIBUTING.md).

### How do I request features?

Open a GitHub Issue using the feature request template.

## Future Plans

### What's coming next?

* IMDb parsing and analysis
* Real citation URL health checking
* Track citations added to articles
* Streaming AI responses
* Mobile optimization
* Automated tests

See [TODO.md](TODO.md) for the full list.
