# Quick Start Guide

Get WikiForge running in under 5 minutes.

## Prerequisites

* Node.js 18+ installed
* npm 9+ installed
* Git installed

Check versions:
```bash
node --version
npm --version
git --version
```

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/sanchez314c/wikiforge.git
cd wikiforge
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Application

```bash
./run-source-linux.sh
```

Or use npm directly:
```bash
npm run dev
```

### 4. Open in Browser

Navigate to:
* http://localhost:3847 (if using run script)
* http://localhost:3000 (if using npm run dev)

You should see the WikiForge dashboard.

## Configure AI Provider (Optional but Recommended)

1. Click **Settings** in the sidebar
2. Choose a provider (e.g., OpenAI, Anthropic)
3. Enter your API key
4. Select a model
5. Click **Set as Active Provider**
6. Click the test button to verify

**Note**: For local AI without API keys, install [Ollama](https://ollama.ai) and select it in Settings.

## Basic Usage

### Analyze a Wikipedia Page

1. Click **Page Analyzer** in the sidebar
2. Paste a Wikipedia URL (e.g., https://en.wikipedia.org/wiki/Ada_Lovelace)
3. Click **Analyze**
4. View the quality score, issues, and suggestions

### Find Missing Citations

1. Click **Citation Hunter** in the sidebar
2. Paste a Wikipedia URL
3. Click **Find Citations**
4. Review AI-suggested sources for each missing citation

### Generate Content

1. Click **Content Writer** in the sidebar
2. Enter a topic (e.g., "Grace Hopper")
3. Select platform (Wikipedia, IMDb, or General)
4. Select section type (e.g., "Early Life")
5. Add any context or instructions
6. Click **Generate**
7. Copy the generated content

## Stopping the Application

Press `Ctrl+C` in the terminal where the server is running.

## Next Steps

* Read [INSTALLATION.md](INSTALLATION.md) for detailed setup
* Read [ARCHITECTURE.md](ARCHITECTURE.md) to understand how it works
* Read [FAQ.md](FAQ.md) for common questions

## Troubleshooting

**Port already in use?**
```bash
# Find and kill the process
lsof -i :3000
kill <PID>
```

**npm install fails?**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Application won't load?**
* Check browser console (F12) for errors
* Verify the server is running in terminal
* Try a different browser

## Getting Help

* [GitHub Issues](https://github.com/sanchez314c/wikiforge/issues)
* [GitHub Discussions](https://github.com/sanchez314c/wikiforge/discussions)
* [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
