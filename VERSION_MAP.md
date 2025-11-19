# WikiForge — Version Map

## Current Version

| Component | Version |
|---|---|
| WikiForge | 0.1.0 |
| Next.js | 16.1.6 |
| React | 19.2.3 |
| TypeScript | 5.x |
| Tailwind CSS | 4.x |
| Node.js (required) | 18+ (recommended: 24, see .nvmrc) |
| npm (required) | 9+ |

## Dependency Versions (key)

| Package | Version | Notes |
|---|---|---|
| `next` | 16.1.6 | App Router |
| `react` | 19.2.3 | |
| `react-dom` | 19.2.3 | |
| `clsx` | ^2.1.1 | Class name utility |
| `lucide-react` | ^0.575.0 | Icon library |
| `tailwind-merge` | ^3.5.0 | Tailwind class conflict resolution |
| `tailwindcss` | ^4 | CSS-first config |
| `typescript` | ^5 | |
| `eslint` | ^9 | |
| `eslint-config-next` | 16.1.6 | Must match next version |

## Version History

### v0.1.0 — Initial Release (February 2025)
- Page Analyzer: quality scoring, citation detection, AI suggestions
- Citation Hunter: unsupported claim detection, AI source suggestions, wiki markup generation
- Content Writer: multi-platform content generation (Wikipedia NPOV, IMDb, General)
- BYOK Settings: 8 AI provider support, localStorage persistence
- Design system: dark scholarly theme, amber/gold accent, CSS custom properties

## Upgrade Notes

### Upgrading Next.js
- Match `eslint-config-next` version to `next` version exactly
- Test App Router compatibility when upgrading major versions

### Upgrading Tailwind CSS v4
- No `tailwind.config.js` — all config is CSS-first in `globals.css`
- Check `@tailwindcss/postcss` version compatibility with Tailwind version
