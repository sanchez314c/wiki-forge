# Troubleshooting Guide

## Installation Issues

### npm install fails

**Symptom**: `npm install` exits with errors

**Solutions**:
1. Ensure Node.js 18+ is installed:
   ```bash
   node --version
   ```

2. Clear npm cache:
   ```bash
   npm cache clean --force
   ```

3. Delete node_modules and package-lock.json:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

4. Try a different npm registry:
   ```bash
   npm install --registry https://registry.npmjs.org/
   ```

### Port already in use

**Symptom**: Error "Port 3000 is already in use"

**Solutions**:
1. Find the process using the port:
   ```bash
   lsof -i :3000
   ```

2. Kill the process:
   ```bash
   kill <PID>
   ```

3. Or use a different port:
   ```bash
   PORT=3847 npm run dev
   ```

### Build fails with TypeScript errors

**Symptom**: `npm run build` fails with type errors

**Solutions**:
1. Clear Next.js cache:
   ```bash
   rm -rf .next
   npm run build
   ```

2. Check TypeScript version:
   ```bash
   npx tsc --version
   ```

3. Verify tsconfig.json is correct

4. Update dependencies:
   ```bash
   npm update
   ```

## Runtime Issues

### Page won't load

**Symptom**: Browser shows blank page or error

**Solutions**:
1. Check browser console (F12) for errors
2. Verify dev server is running
3. Clear browser cache
4. Try a different browser

### Settings won't save

**Symptom**: Changes in Settings don't persist

**Solutions**:
1. Check browser localStorage is enabled
2. Open DevTools (F12) → Application → Local Storage
3. Look for `wikiforge_settings` key
4. If corrupted, clear localStorage:
   ```javascript
   localStorage.clear()
   ```

### Sidebar shows "No Provider"

**Symptom**: Sidebar status indicator shows no provider even after configuration

**Solutions**:
1. Go to Settings and verify provider is configured
2. Click "Set as Active Provider"
3. Refresh the page
4. Check browser console for errors

## Wikipedia API Issues

### "Currently only Wikipedia URLs are supported"

**Symptom**: Error message when analyzing non-Wikipedia URL

**Solution**: IMDb support is not yet implemented. Only Wikipedia URLs work currently.

### Wikipedia API timeout

**Symptom**: Analysis hangs or times out

**Solutions**:
1. Check internet connection
2. Verify Wikipedia is accessible:
   ```bash
   curl https://en.wikipedia.org/wiki/Test
   ```

3. Wikipedia may be rate-limiting — wait a few minutes
4. Try a different Wikipedia page

### "Wikipedia API error"

**Symptom**: Generic Wikipedia API error

**Solutions**:
1. Verify the URL is valid
2. Check that the page exists
3. Wikipedia may be down — check status
4. Try again later

## AI Provider Issues

### "No AI provider configured"

**Symptom**: Error when trying to use AI features

**Solutions**:
1. Go to Settings
2. Configure a provider (API key required for most)
3. Click "Set as Active Provider"
4. Test connection with test button

### API key rejected

**Symptom**: Provider returns authentication error

**Solutions**:
1. Verify API key is correct
2. Check key hasn't expired
3. Ensure key has required permissions
4. Regenerate key if needed

### "Anthropic API error (401)"

**Symptom**: Anthropic provider returns 401 error

**Solutions**:
1. Check API key format (should start with `sk-ant-`)
2. Verify key is valid in Anthropic console
3. Check account has credits
4. Try regenerating key

### "Gemini API error (400)"

**Symptom**: Google Gemini returns 400 error

**Solutions**:
1. Verify API key format (should start with `AIza`)
2. Check key is enabled for Generative Language API
3. Verify model name is correct
4. Check Google Cloud console for quotas

### Ollama connection refused

**Symptom**: Ollama provider fails to connect

**Solutions**:
1. Ensure Ollama is running:
   ```bash
   ollama serve
   ```

2. Verify Ollama is installed:
   ```bash
   ollama --version
   ```

3. Check base URL in Settings (default: `http://localhost:11434/v1`)

4. Test Ollama directly:
   ```bash
   curl http://localhost:11434/api/tags
   ```

### AI suggestions not appearing

**Symptom**: Analysis completes but no AI suggestions shown

**Solutions**:
1. Verify provider is configured and active
2. Check browser console for AI errors
3. Provider may have timed out — try again
4. API quota may be exhausted — check provider dashboard

## Browser-Specific Issues

### Firefox: localStorage not working

**Symptom**: Settings won't save in Firefox

**Solutions**:
1. Check Firefox isn't in private browsing mode
2. Verify localStorage is enabled:
   * Settings → Privacy & Security → Cookies and Site Data
3. Clear site data and reload

### Chrome: CORS errors

**Symptom**: Console shows CORS errors

**Solutions**:
1. Ensure using same origin (localhost)
2. Check no browser extensions are interfering
3. Disable CORS blockers temporarily
4. Try incognito mode

### Safari: Page not updating

**Symptom**: Changes don't appear without hard refresh

**Solutions**:
1. Hard refresh: Cmd+Shift+R
2. Clear cache: Cmd+Option+E
3. Disable cache in DevTools while debugging

## Performance Issues

### Slow analysis

**Symptom**: Analysis takes > 30 seconds

**Solutions**:
1. Wikipedia API may be slow — try again
2. AI provider may be slow — try different model
3. Check internet connection speed
4. Close other browser tabs

### High memory usage

**Symptom**: Browser using lots of RAM

**Solutions**:
1. Close other tabs
2. Clear analysis history in localStorage
3. Restart browser
4. Use a lighter browser (Firefox vs Chrome)

## Platform-Specific Issues

### Linux: Permission denied on run-source-linux.sh

**Symptom**: Script won't run

**Solution**:
```bash
chmod +x run-source-linux.sh
./run-source-linux.sh
```

### macOS: "command not found"

**Symptom**: Commands not found in terminal

**Solution**:
1. Ensure Node.js is in PATH
2. Restart terminal
3. Try full path: `/usr/local/bin/npm`

### Windows: Script won't run

**Symptom**: `run-source-windows.bat` doesn't work

**Solutions**:
1. Right-click → Run as Administrator
2. Use PowerShell instead of Command Prompt
3. Or use npm directly: `npm run dev`

## Data Loss

### Lost my settings

**Symptom**: Provider configuration disappeared

**Solutions**:
1. Settings are stored in localStorage — clearing browser data deletes them
2. Reconfigure providers in Settings
3. Consider backing up localStorage periodically

### Lost analysis history

**Symptom**: Recent analyses no longer shown

**Solutions**:
1. History is stored in localStorage (max 20 entries)
2. Old entries are automatically pruned
3. This is expected behavior — not a bug

## Getting Help

### Issue not covered here

1. Check browser console (F12) for specific errors
2. Search existing [GitHub Issues](https://github.com/sanchez314c/wikiforge/issues)
3. Open a new issue with:
   * Steps to reproduce
   * Expected vs actual behavior
   * Browser and OS version
   * Console errors (if any)

### Verifying installation

Run this to check your setup:

```bash
# Check versions
node --version  # Should be 18+
npm --version   # Should be 9+

# Check dependencies
npm list --depth=0

# Try starting server
npm run dev
```

### Clean slate reset

To start completely fresh:

```bash
# Remove all build artifacts and dependencies
rm -rf node_modules .next package-lock.json

# Reinstall
npm install

# Rebuild
npm run build

# Clear browser localStorage
# Open DevTools Console and run:
localStorage.clear()
```
