@echo off
:: WikiForge — Run from Source (Windows)
:: Usage: run-source-windows.bat

set PORT=3847

echo ╔═══════════════════════════════════════╗
echo ║       WikiForge — AI Citation Engine  ║
echo ╚═══════════════════════════════════════╝
echo.

cd /d "%~dp0"

:: Check for node
where node >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [!] Node.js not found. Install from: https://nodejs.org
    pause
    exit /b 1
)

:: Install dependencies if missing
if not exist "node_modules\" (
    echo [*] Installing dependencies...
    npm install
    echo.
)

echo [*] Starting dev server on port %PORT%...
echo [*] Open: http://localhost:%PORT%
echo.

set PORT=%PORT%
npx next dev --port %PORT%

pause
