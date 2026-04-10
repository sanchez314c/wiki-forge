# Deployment Guide

WikiForge is a Next.js application that can be deployed to various platforms. This guide covers common deployment scenarios.

## Prerequisites

* Built production bundle: `npm run build`
* Node.js 18+ runtime environment
* Environment variables (if any) — WikiForge uses none

## Deployment Options

### 1. Vercel (Recommended)

Vercel is the recommended platform for Next.js applications.

#### Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel
```

#### Deploy via GitHub Integration

1. Push code to GitHub
2. Import project in Vercel dashboard
3. Vercel auto-detects Next.js and builds

#### Configuration

No additional configuration needed. Vercel handles:
* Automatic builds on git push
* Preview deployments for PRs
* CDN for static assets
* Serverless functions for API routes

### 2. Docker

#### Dockerfile

Create a `Dockerfile` in the project root:

```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

#### Build and Run

```bash
# Build image
docker build -t wikiforge .

# Run container
docker run -p 3000:3000 wikiforge
```

### 3. VPS (Ubuntu/Linux)

#### Prerequisites

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 (process manager)
sudo npm install -g pm2
```

#### Deploy

```bash
# Clone repository
git clone https://github.com/sanchez314c/wikiforge.git
cd wikiforge

# Install dependencies
npm install

# Build
npm run build

# Start with PM2
pm2 start npm --name "wikiforge" -- start

# Save PM2 config
pm2 save
pm2 startup
```

#### Configure Reverse Proxy (Nginx)

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### SSL with Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### 4. Railway

Railway is a simple deployment platform.

1. Connect GitHub repository to Railway
2. Railway detects Next.js automatically
3. Configure:
   * Build Command: `npm run build`
   * Start Command: `npm start`
4. Deploy

### 5. Render

Render offers free and paid tiers for Next.js apps.

1. Create new Web Service on Render
2. Connect GitHub repository
3. Configure:
   * Build Command: `npm run build`
   * Start Command: `npm start`
4. Deploy

## Environment Configuration

WikiForge requires no environment variables. All configuration is done through the Settings UI in the browser.

## Post-Deployment Checklist

- [ ] Application loads at the deployed URL
- [ ] All three tools work (Analyzer, Citations, Writer)
- [ ] Settings page saves configuration
- [ ] AI providers connect successfully
- [ ] Wikipedia API calls work
- [ ] No console errors
- [ ] Responsive design works on mobile

## Monitoring

### Health Check

WikiForge does not have a built-in health endpoint. To add one, create `src/app/api/health/route.ts`:

```typescript
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ status: 'ok', timestamp: Date.now() });
}
```

### Logging

Logs are available from:
* Vercel: Dashboard > Logs
* Docker: `docker logs <container>`
* PM2: `pm2 logs wikiforge`

## Performance Optimization

### Enable Caching

For production, consider adding caching headers in `next.config.ts`:

```typescript
const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=60, stale-while-revalidate'
          }
        ]
      }
    ];
  }
};
```

### CDN

Static assets are automatically served from the Next.js built-in CDN when using Vercel.

## Scaling

### Vertical Scaling

Increase server resources:
* More CPU
* More RAM
* Faster storage

### Horizontal Scaling

Use a load balancer with multiple instances:
* Vercel handles this automatically
* For VPS, use Nginx load balancing

## Rollback Strategy

### Vercel

Rollback to previous deployment via dashboard or CLI:
```bash
vercel rollback
```

### Docker

```bash
# Pull previous image
docker pull wikiforge:previous-tag

# Stop current container
docker stop wikiforge

# Start previous version
docker run -d --name wikiforge wikiforge:previous-tag
```

### PM2

```bash
# List previous versions
pm2 list

# Restart specific version
pm2 restart wikiforge
```

## Troubleshooting

### Build Fails on Deployment

* Check Node.js version (must be 18+)
* Clear cache: `rm -rf .next`
* Rebuild locally first

### API Routes Return 404

* Ensure `npm run build` completed successfully
* Check that API route files exist in `src/app/api/`

### Wikipedia API Calls Fail

* Check internet connectivity
* Verify Wikipedia is accessible from server
* Check firewall rules

### AI Providers Not Connecting

* This is a client-side issue (API keys in browser)
* Not a deployment issue
* Users must configure their own API keys

## Cost Considerations

* Vercel: Free tier available, then pay-as-you-go
* Railway: Free tier with $5 credit monthly
* Render: Free tier available
* VPS: Pay for server resources only

## Security

* API keys are stored client-side (not server-side)
* No server-side secrets to manage
* Consider adding rate limiting for public deployments
* Use HTTPS in production

## Backup and Recovery

* Code is stored in Git
* No database to backup (localStorage only)
* User data is client-side (not backed up)

## Additional Resources

* [Next.js Deployment Documentation](https://nextjs.org/docs/deployment)
* [Vercel Deployment Guide](https://vercel.com/docs)
* [Docker Deployment](https://docs.docker.com/)
