# WikiForge Installation

## Prerequisites

* **Node.js**: 18.0.0 or higher (LTS recommended)
* **npm**: 9.0.0 or higher
* **Git**: For cloning the repository

Check your versions:
```bash
node --version
npm --version
git --version
```

## Installation Steps

### 1. Clone the Repository

```bash
git clone https://github.com/sanchez314c/wikiforge.git
cd wikiforge
```

### 2. Install Dependencies

```bash
npm install
```

This installs all runtime and development dependencies as specified in `package.json`.

### 3. Verify Installation

Run the development server:
```bash
./run-source-linux.sh
```

Or use npm directly:
```bash
npm run dev
```

The application should start on:
* **Port 3847** (via `run-source-linux.sh`)
* **Port 3000** (via `npm run dev`)

Open your browser to the appropriate port.

## Configuration

WikiForge requires no server-side configuration. All configuration is done through the Settings UI in the browser.

### AI Provider Setup

1. Open the application in your browser
2. Click **Settings** in the sidebar
3. Select a provider (OpenAI, Anthropic, Google, etc.)
4. Enter your API key
5. Select a model
6. Click **Set as Active Provider**
7. Click the test button to verify connection

**Note**: API keys are stored in your browser's localStorage and are never sent to WikiForge servers.

### Ollama (Local AI)

If using Ollama for local AI inference:

1. Ensure Ollama is running: `ollama serve`
2. In Settings, select **Ollama (Local)**
3. No API key required
4. Configure base URL if not `http://localhost:11434/v1`
5. Select your model (e.g., llama3.3, qwen2.5)

## Production Build

### Build for Production

```bash
npm run build
```

This creates an optimized production build in the `.next/` directory.

### Start Production Server

```bash
npm start
```

The production server runs on port 3000 by default.

## Platform-Specific Notes

### Linux

* Use `run-source-linux.sh` to start on port 3847
* No additional dependencies required

### macOS

* Use `run-source-mac.sh` to start on port 3847
* Same dependencies as Linux

### Windows

* Use `run-source-windows.bat` to start
* Requires PowerShell or Command Prompt

## Troubleshooting

### Port Already in Use

If port 3847 or 3000 is already in use:

```bash
# Find process using the port
lsof -i :3847

# Kill the process
kill <PID>

# Or use a different port
PORT=4000 npm run dev
```

### Module Not Found Errors

If you see module not found errors:

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Build Errors

If the build fails:

1. Ensure you're using Node.js 18+
2. Clear the Next.js cache:
   ```bash
   rm -rf .next
   npm run build
   ```

### Ollama Connection Refused

If Ollama connection fails:

1. Verify Ollama is running: `ps aux | grep ollama`
2. Start Ollama: `ollama serve`
3. Verify base URL in Settings matches Ollama's address

## Verification

To verify your installation:

1. Open the application in your browser
2. You should see the Dashboard with three tool cards
3. Sidebar should show "No Provider" in the status indicator
4. Click Settings and configure a provider
5. Test the connection
6. Return to Dashboard — status should show "AI Ready"

## Next Steps

* See [QUICK_START.md](QUICK_START.md) for a quick walkthrough
* See [DEVELOPMENT.md](DEVELOPMENT.md) for development setup
* See [FAQ.md](FAQ.md) for common questions
