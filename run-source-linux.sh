#!/bin/bash
set -e
# WikiForge — Run from Source (Linux)
# Usage: ./run-source-linux.sh

PORT=3847

echo "╔═══════════════════════════════════════╗"
echo "║       WikiForge — AI Citation Engine  ║"
echo "╚═══════════════════════════════════════╝"
echo ""

cd "$(dirname "$0")" || exit 1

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
