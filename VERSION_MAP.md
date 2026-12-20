# WikiForge — Version Map

## Current Version

| Component | Version |
|---|---|
| WikiForge | 0.1.0 |
| Next.js | 16.2.4 |
| React | 19.2.5 |
| TypeScript | 6.x |
| Tailwind CSS | 4.x |
| Node.js (required) | 22+ (recommended: 24, see .nvmrc) |
| npm (required) | 10+ |

## Dependency Versions (key)

| Package | Version | Notes |
|---|---|---|
| `next` | 16.2.4 | App Router |
| `react` | 19.2.5 | |
| `react-dom` | 19.2.5 | |
| `clsx` | ^2.1.1 | Class name utility |
| `lucide-react` | ^1.14.0 | Icon library |
| `tailwind-merge` | ^3.5.0 | Tailwind class conflict resolution |
| `tailwindcss` | ^4 | CSS-first config |
| `typescript` | ^6 | |
| `eslint` | ^9 | Pinned — see VERSION_PINS.md |
| `eslint-config-next` | 16.2.4 | Must match next version |

## Version Pins

See `VERSION_PINS.md` for pinned dependencies and reasons.

## Version History

### v0.1.1 — Dependency Update (May 2026)
- All dependencies bumped to latest
- Node.js minimum raised to 22+ (LTS 24 recommended)
- ESLint pinned to v9 (v10 incompatible with eslint-config-next)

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
