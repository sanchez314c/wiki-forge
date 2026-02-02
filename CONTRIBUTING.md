# Contributing to WikiForge

Thank you for your interest in contributing to WikiForge. This document outlines the process and standards for contributing to the project.

## Development Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/sanchez314c/wikiforge.git
   cd wikiforge
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   ./run-source-linux.sh
   # or
   npm run dev
   ```

4. Open http://localhost:3847 in your browser

## Code Standards

### TypeScript
- Use TypeScript strict mode (already enabled in tsconfig.json)
- All functions and components must have proper type annotations
- Avoid `any` types
- Use interfaces for public APIs, types for internal use

### React/Next.js
- Use functional components with hooks
- Client components must be marked with `'use client'` directive
- Server components are the default (no directive needed)
- Keep components under 300 lines — extract to sub-components if larger

### Styling
- Use Tailwind CSS v4 utility classes
- For complex custom styles, add to `src/app/globals.css`
- Follow the existing design tokens (--wf-* variables)
- No inline styles except for dynamic values

### File Naming
- Components: PascalCase (e.g., `Sidebar.tsx`)
- Utilities: camelCase (e.g., `wikipedia.ts`)
- API routes: lowercase (e.g., `route.ts` in `/api/analyze/`)

## Pull Request Process

1. Fork the repository and create a feature branch
2. Make your changes following the code standards
3. Test thoroughly:
   - Run `npm run lint` to check for linting errors
   - Test all three core features: Analyzer, Citations, Writer
   - Verify settings page works with at least one provider
4. Update documentation if needed
5. Submit a pull request using the provided template

## Testing

Currently, WikiForge has no automated tests. When adding tests:
- Place tests in `tests/` directory
- Use Vitest for unit tests
- Use Playwright for end-to-end tests
- Aim for 80%+ coverage on new code

## Commit Messages

Use clear, descriptive commit messages:
- `feat: add OpenRouter provider support`
- `fix: handle missing Wikipedia API responses gracefully`
- `docs: update installation instructions for macOS`
- `refactor: extract provider logic to separate module`

## Questions?

Open a GitHub Discussion for questions that don't belong in an issue.

---

By contributing to WikiForge, you agree that your contributions will be licensed under the MIT License. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) for our community standards.
