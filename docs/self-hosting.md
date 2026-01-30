# Self-Hosting Guide

Deploy your own MCP server on Cloudflare Workers (free tier works).

## Prerequisites

- Node.js 18+
- Cloudflare account (free tier)
- Wrangler CLI: `npm install -g wrangler`

## Step 1: Clone and Install

```bash
git clone https://github.com/YOUR_USERNAME/writing-style-generator.git
cd writing-style-generator/mcp-server
npm install
```

## Step 2: Configure Cloudflare

### Login to Cloudflare

```bash
wrangler login
```

### Create KV Namespace

This stores encrypted session data:

```bash
wrangler kv namespace create SESSIONS
```

Copy the namespace ID from the output (looks like `a1b2c3d4...`).

### Update wrangler.toml

Open `mcp-server/wrangler.toml` and update the namespace ID:

```toml
[[kv_namespaces]]
binding = "SESSIONS"
id = "YOUR_NAMESPACE_ID_HERE"  # Replace with your namespace ID
```

### Set Encryption Secret (Recommended)

This encrypts credentials at rest:

```bash
wrangler secret put ENCRYPTION_SECRET
```

Enter a random 32+ character string when prompted. You can generate one:

```bash
# macOS/Linux
openssl rand -base64 32

# Or use any password generator
```

## Step 3: Deploy

```bash
npm run deploy
```

Your server will be available at:
```
https://writing-style-generator-mcp.YOUR_ACCOUNT.workers.dev
```

## Step 4: Configure Claude Desktop

Add your MCP server URL to Claude Desktop config:

```json
{
  "mcpServers": {
    "writing-style-generator": {
      "url": "https://writing-style-generator-mcp.YOUR_ACCOUNT.workers.dev"
    }
  }
}
```

## Development

### Run Locally

```bash
cd mcp-server
npm run dev
```

The server runs at `http://localhost:8787`

### Test Locally

Update your Claude config to use localhost:

```json
{
  "mcpServers": {
    "writing-style-generator": {
      "url": "http://localhost:8787"
    }
  }
}
```

### View Logs

```bash
wrangler tail
```

## Updating

Pull latest changes and redeploy:

```bash
git pull
cd mcp-server
npm install
npm run deploy
```

## Monitoring

### View KV Storage

```bash
wrangler kv:key list --binding SESSIONS
```

### Check Deployment

```bash
curl -X POST https://your-worker.workers.dev \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}'
```

Should return server info with protocol version.

## Cost Estimate

Cloudflare Workers Free Tier:
- 100,000 requests/day
- Unlimited KV reads
- 1,000 KV writes/day

**This is plenty for personal use.** Average session:
- 1 detect_cms call
- 1 connect_blog call
- 1-2 list_posts calls
- 1 fetch_posts call

= ~5 requests per style generation

## Security Best Practices

1. **Use ENCRYPTION_SECRET** - Don't skip this in production
2. **Rotate secrets** - Change your encryption secret periodically
3. **Monitor usage** - Check Cloudflare dashboard for unusual activity
4. **Keep updated** - Pull latest security patches regularly

## Troubleshooting

### "Namespace not found"

Ensure your `wrangler.toml` has the correct namespace ID from step 2.

### "Authentication failed"

If you set `ENCRYPTION_SECRET`, make sure it's configured:

```bash
wrangler secret put ENCRYPTION_SECRET
```

### "429 Too Many Requests"

You've hit Cloudflare's free tier limits. Either:
- Wait for the daily reset
- Upgrade to paid tier
- Use rate limiting in your code

### Deploy fails

Check you're logged in:

```bash
wrangler whoami
```

If not logged in, run `wrangler login` again.

## Advanced Configuration

### Custom Domain

Want `mcp.yourdomain.com` instead of `.workers.dev`?

1. Add domain to Cloudflare
2. Add route in `wrangler.toml`:

```toml
routes = [
  { pattern = "mcp.yourdomain.com", zone_name = "yourdomain.com" }
]
```

3. Deploy: `npm run deploy`

### Session Timeout

Edit `src/session/manager.ts` to change the 1-hour default:

```typescript
const SESSION_TTL = 60 * 60; // 1 hour in seconds
```

## Support

- Issues: [GitHub Issues](https://github.com/YOUR_USERNAME/writing-style-generator/issues)
- MCP Server docs: [mcp-server/README.md](../mcp-server/README.md)
