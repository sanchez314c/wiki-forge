# Build & Compilation Guide

## Build System

WikiForge uses Next.js 16 with Turbopack for building and compilation.

## Prerequisites

* Node.js 18+
* npm 9+

## Development Build

### Start Development Server

```bash
npm run dev
```

* Port: 3000 (default)
* Hot reload: Enabled
* TypeScript errors: Shown in terminal

### Custom Port

```bash
PORT=3847 npm run dev
```

Or use the provided script:

```bash
./run-source-linux.sh
```

## Production Build

### Build Command

```bash
npm run build
```

This creates an optimized production build in the `.next/` directory.

### Build Output

```
.next/
├── static/              # Static assets (CSS, JS, images)
├── server/              # Server-side bundle
├── client/              # Client-side bundle
└── cache/               # Build cache
```

### Build Optimization

Next.js automatically applies:
* Code splitting
* Tree shaking
* Minification
* CSS optimization
* Font optimization

## Running Production Build

### Start Production Server

```bash
npm start
```

* Port: 3000 (default)
* Environment: production

### Custom Port

```bash
PORT=3847 npm start
```

## Platform-Specific Builds

### Linux

Standard Node.js build:
```bash
npm run build
npm start
```

### macOS

Same as Linux:
```bash
npm run build
npm start
```

### Windows

Using PowerShell or Command Prompt:
```bash
npm run build
npm start
```

Or use the batch file:
```bash
run-source-windows.bat
```

## Build Configuration

### next.config.ts

Currently empty (all defaults):

```typescript
const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
```

### tsconfig.json

TypeScript configuration:
* Target: ES2022
* Module: esnext
* Strict mode: enabled
* JSX: react-jsx
* Path aliases: `@/*` → `./src/*`

## Troubleshooting Build Issues

### Build Fails with TypeScript Errors

Check the error message for specific file and line. Common issues:
* Missing type definitions
* Incorrect import paths
* Type mismatches

Fix:
```bash
# Clear cache and rebuild
rm -rf .next
npm run build
```

### Build Fails with Module Not Found

Install missing dependencies:
```bash
npm install
```

### Build is Slow

First builds are slower due to Turbopack cache warming. Subsequent builds are faster.

To speed up builds:
* Ensure sufficient disk space
* Close other applications
* Use faster storage (SSD vs HDD)

### Production Build Works But Dev Doesn't

Clear the Next.js cache:
```bash
rm -rf .next
npm run dev
```

## Build Scripts

### package.json Scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  }
}
```

### Custom Run Scripts

* `run-source-linux.sh` — Dev server on port 3847 (Linux)
* `run-source-mac.sh` — Dev server on port 3847 (macOS)
* `run-source-windows.bat` — Dev server (Windows)

## Static Export

WikiForge is not configured for static export. It requires a Node.js server because:
* API routes must run server-side
* Wikipedia API calls need server-side proxying
* AI provider requests are proxied

For static export, the architecture would need to be redesigned to use:
* Client-side API calls (no proxy)
* Serverless functions or external API
* No server-side rendering

## Environment Variables

WikiForge does not use environment variables. All configuration is runtime via the Settings UI.

## Build Artifacts

### What Gets Built

* All page components
* API routes
* Static assets from `public/`
* CSS (processed from Tailwind)
* Fonts (Geist Sans/Mono)

### What Doesn't Get Built

* Source TypeScript files (transpiled to JS)
* Tailwind source (processed to CSS)
* node_modules (bundled as needed)

## Deployment Builds

For deployment, see [DEPLOYMENT.md](DEPLOYMENT.md).

## Performance

### Build Time

* First build: ~30-60 seconds
* Incremental build: ~5-10 seconds

### Bundle Size

To analyze bundle size:
```bash
npm run build
# Check terminal output for bundle sizes
```

## Continuous Integration

WikiForge does not currently have CI/CD configured. To add:

1. Create `.github/workflows/ci.yml`
2. Add build and test steps
3. Configure to run on push/PR

Example workflow:
```yaml
name: CI
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm install
      - run: npm run build
```

## Additional Resources

* [Next.js Build Documentation](https://nextjs.org/docs/app/building-your-application)
* [Turbopack Documentation](https://turbo.build/pack)
* [TypeScript Compiler Options](https://www.typescriptlang.org/tsconfig)
