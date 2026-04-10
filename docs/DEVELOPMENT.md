# WikiForge Development

## Development Environment

### Prerequisites

* Node.js 18+ (LTS recommended)
* npm 9+
* Git
* A code editor (VS Code recommended)

### Setup

1. Clone and install:
   ```bash
   git clone https://github.com/sanchez314c/wikiforge.git
   cd wikiforge
   npm install
   ```

2. Start development server:
   ```bash
   ./run-source-linux.sh
   # or
   npm run dev
   ```

3. Open http://localhost:3847

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js dev server (port 3000) |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |

### Custom Scripts

* `./run-source-linux.sh` — Dev server on port 3847
* `./run-source-mac.sh` — Dev server on macOS
* `./run-source-windows.bat` — Dev server on Windows

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── analyze/            # Page Analyzer
│   ├── citations/          # Citation Hunter
│   ├── writer/             # Content Writer
│   ├── settings/           # Settings
│   ├── api/                # API routes
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Dashboard
│   └── globals.css         # Global styles
├── components/             # Shared components
├── lib/                    # Utilities
│   ├── ai/                 # AI provider abstraction
│   └── wiki/               # Wikipedia client
└── types/                  # TypeScript interfaces
```

## Code Standards

### TypeScript

* Strict mode enabled (`tsconfig.json`)
* All functions must have type annotations
* Avoid `any` types
* Use interfaces for public APIs

### React/Next.js

* Use functional components with hooks
* Client components: add `'use client'` directive
* Server components: default (no directive)
* Keep components under 300 lines

### Styling

* Use Tailwind CSS v4 utilities
* Custom styles go in `src/app/globals.css`
* Follow design tokens: `--wf-accent`, `--wf-bg-*`, `--wf-text-*`

### File Naming

* Components: `PascalCase.tsx` (e.g., `Sidebar.tsx`)
* Utilities: `camelCase.ts` (e.g., `wikipedia.ts`)
* API routes: `route.ts` in endpoint directory

## Adding a New AI Provider

1. Edit `src/lib/ai/providers.ts`:

```typescript
{
  id: 'newprovider',
  name: 'New Provider',
  baseUrl: 'https://api.newprovider.com/v1',
  models: ['model-1', 'model-2'],
  requiresKey: true,
  description: 'Description here',
}
```

2. If the API format differs from Anthropic/Gemini/OpenAI, add a new request builder function.

3. Update the `chatCompletion()` function to handle the new provider.

## Testing

Currently, WikiForge has no automated tests. When adding tests:

* Use Vitest for unit tests
* Use Playwright for E2E tests
* Place tests in `tests/` directory
* Aim for 80%+ coverage

## Debugging

### Frontend Debugging

1. Open browser DevTools (F12)
2. Check Console for errors
3. Inspect Network tab for API calls
4. View localStorage in Application tab

### Backend Debugging

1. Check terminal for Next.js logs
2. Add `console.log()` in API routes
3. Check API responses in Network tab

### Common Issues

**API key not working:**
* Verify key in Settings
* Check provider status
* Test connection in Settings

**Wikipedia API errors:**
* Check URL is valid Wikipedia URL
* Verify internet connection
* Wikipedia may be rate-limiting

**AI not responding:**
* Check API key is valid
* Verify model name is correct
* Check provider status page for outages

## Workflow

1. Create a feature branch:
   ```bash
   git checkout -b feature/my-feature
   ```

2. Make changes and test:
   ```bash
   npm run lint
   # Manual testing in browser
   ```

3. Commit changes:
   ```bash
   git add .
   git commit -m "feat: add my feature"
   ```

4. Push and create PR:
   ```bash
   git push origin feature/my-feature
   ```

## Build Optimization

The production build uses Next.js optimizations:

* Automatic code splitting
* Tree shaking
* Minification
* Image optimization (if using next/image)

For custom optimization:
* Edit `next.config.ts`
* Adjust build settings in `tsconfig.json`

## Performance Considerations

* Wikipedia API calls timeout at 15 seconds
* AI requests have no explicit timeout (relies on fetch default)
* LocalStorage reads are synchronous
* Consider adding loading states for long operations

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md) for contribution guidelines.

## Additional Resources

* [Next.js Documentation](https://nextjs.org/docs)
* [React Documentation](https://react.dev)
* [Tailwind CSS v4](https://tailwindcss.com/docs)
* [TypeScript Handbook](https://www.typescriptlang.org/docs/)
