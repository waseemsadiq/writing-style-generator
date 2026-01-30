# Writing Style Generator MCP Server

A Cloudflare Workers-based MCP server that fetches blog posts from WordPress and Joomla sites.

## Overview

This MCP server provides tools for Claude Desktop to:
- Detect CMS type (WordPress/Joomla)
- Connect to blogs (with or without authentication)
- List posts with filters
- Fetch full post content as clean markdown

## Available Tools

| Tool | Description |
|------|-------------|
| `detect_cms` | Check if a URL is WordPress or Joomla |
| `get_auth_instructions` | Get step-by-step guide for API credentials |
| `connect_blog` | Connect to a blog and create a session |
| `list_posts` | List available posts with filters |
| `fetch_posts` | Fetch full post content as markdown |

## Supported Platforms

- **WordPress** 5.6+ with REST API
- **Joomla** 4+ with Web Services API enabled

## Using the Public Instance

Non-technical users can use the hosted instance:

```json
{
  "mcpServers": {
    "writing-style-generator": {
      "url": "https://writing-style-generator-mcp.waseem2202.workers.dev"
    }
  }
}
```

See [../docs/quick-start.md](../docs/quick-start.md) for setup instructions.

## Self-Hosting

Want to deploy your own? See [../docs/self-hosting.md](../docs/self-hosting.md)

### Quick Deploy

```bash
# Install dependencies
npm install

# Login to Cloudflare
wrangler login

# Create KV namespace
wrangler kv namespace create SESSIONS

# Update wrangler.toml with namespace ID

# Set encryption secret (recommended)
wrangler secret put ENCRYPTION_SECRET

# Deploy
npm run deploy
```

## Development

### Run Locally

```bash
npm run dev
```

Server runs at `http://localhost:8787`

### Test with cURL

```bash
# Test connection
curl -X POST http://localhost:8787 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "initialize",
    "params": {}
  }'

# Detect CMS
curl -X POST http://localhost:8787 \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/call",
    "params": {
      "name": "detect_cms",
      "arguments": {
        "url": "https://example.com"
      }
    }
  }'
```

## Project Structure

```
mcp-server/
├── src/
│   ├── index.ts              # Cloudflare Worker entry point
│   ├── mcp/
│   │   ├── server.ts         # MCP protocol handler
│   │   └── tools.ts          # Tool definitions
│   ├── cms/
│   │   ├── detector.ts       # CMS detection logic
│   │   ├── wordpress.ts      # WordPress client
│   │   └── joomla.ts         # Joomla client
│   ├── converters/
│   │   └── html-to-md.ts     # HTML to Markdown converter
│   ├── utils/
│   │   ├── crypto.ts         # Encryption utilities
│   │   └── errors.ts         # Error handling
│   └── session/
│       └── manager.ts        # Session management (KV)
├── package.json
├── tsconfig.json
└── wrangler.toml             # Cloudflare Workers config
```

## Security

- **Credentials encrypted** - Using AES-256-GCM at rest in Cloudflare KV
- **Session expiry** - All sessions expire after 1 hour
- **No logging** - Credentials never logged or stored permanently
- **HTTPS only** - All connections use TLS

## Configuration

### Environment Variables

Set via `wrangler secret put`:

```bash
wrangler secret put ENCRYPTION_SECRET
```

### wrangler.toml

```toml
name = "writing-style-generator-mcp"
main = "src/index.ts"
compatibility_date = "2024-01-01"

[[kv_namespaces]]
binding = "SESSIONS"
id = "YOUR_NAMESPACE_ID"  # From: wrangler kv namespace create SESSIONS

[vars]
ENVIRONMENT = "production"
```

## Monitoring

### View Logs

```bash
wrangler tail
```

### Check KV Storage

```bash
wrangler kv:key list --binding SESSIONS
```

## Costs

Cloudflare Workers Free Tier:
- 100,000 requests/day
- Unlimited KV reads
- 1,000 KV writes/day

**Plenty for personal use.** Average session uses ~5 requests.

## Troubleshooting

### "Namespace not found"

Update `wrangler.toml` with your KV namespace ID.

### "ENCRYPTION_SECRET not set"

```bash
wrangler secret put ENCRYPTION_SECRET
```

Enter a random 32+ character string.

### Deploy fails

Check authentication:

```bash
wrangler whoami
```

If not logged in: `wrangler login`

## License

MIT

## Related

- [Main README](../README.md) - Project overview
- [Quick Start](../docs/quick-start.md) - User guide
- [Self-Hosting](../docs/self-hosting.md) - Deployment guide
- [Skill README](../skill/README.md) - Claude skill installation
