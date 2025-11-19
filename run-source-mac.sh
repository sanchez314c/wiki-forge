#!/bin/bash
set -e
# WikiForge — Run from Source (macOS)
# Usage: ./run-source-mac.sh

PORT=3847

echo "╔═══════════════════════════════════════╗"
echo "║       WikiForge — AI Citation Engine  ║"
echo "╚═══════════════════════════════════════╝"
echo ""

cd "$(dirname "$0")" || exit 1

# Check for node
if ! command -v node &> /dev/null; then
    echo "[!] Node.js not found. Install via: brew install node"
    exit 1
fi

# Check for nvm and use correct version if available
if [ -f ".nvmrc" ] && command -v nvm &> /dev/null; then
    echo "[*] Switching Node version via nvm..."
    nvm use 2>/dev/null || true
fi

# Check node_modules
if [ ! -d "node_modules" ]; then
    echo "[*] Installing dependencies..."
    npm install
    echo ""
fi

echo "[*] Starting dev server on port $PORT..."
echo "[*] Open: http://localhost:$PORT"
echo ""

PORT="$PORT" npx next dev --port "$PORT"
