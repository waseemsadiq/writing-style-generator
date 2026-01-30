# Writing Style Generator

Generate personalised writing style skills from your blog posts. Supports WordPress and Joomla sites.

## What This Does

1. **MCP Server** - Fetches blog posts from WordPress/Joomla and converts them to clean markdown
2. **Claude Skill** - Analyses the posts and generates a custom writing style skill that captures your unique voice

## Quick Start (Non-Technical Users)

**Step 1: Install the Skill**

Copy the skill file to your Claude Desktop skills directory:

```bash
# macOS/Linux
cp skill/writing-style-generator.md ~/.claude/skills/

# Windows
copy skill\writing-style-generator.md %USERPROFILE%\.claude\skills\
```

**Step 2: Configure the MCP Server**

Add this to your Claude Desktop MCP settings:

```json
{
  "mcpServers": {
    "writing-style-generator": {
      "url": "https://writing-style-generator-mcp.waseem2202.workers.dev"
    }
  }
}
```

**Step 3: Use It**

In Claude Desktop:
```
Generate a writing style from my blog at myblog.com
```

The MCP will fetch your posts, and the skill will create a personalised writing style skill for you.

## Self-Hosting (Technical Users)

Want to run your own MCP server? See [docs/self-hosting.md](docs/self-hosting.md)

## Features

### MCP Server Tools

- **detect_cms** - Auto-detect WordPress or Joomla
- **connect_blog** - Connect with optional authentication
- **list_posts** - Browse with filters (category, author, date)
- **fetch_posts** - Get full content as clean markdown

### Generated Skills Include

- Content-type presets (blog, email, social, docs)
- Opening hook patterns
- Voice markers and vocabulary
- Before/after style examples
- Topic-specific tone variations
- Quick reference card

## Supported Platforms

- **WordPress** 5.6+ with REST API
- **Joomla** 4+ with Web Services API

## Examples

See [docs/examples.md](docs/examples.md) for detailed usage examples.

## Documentation

- [Quick Start Guide](docs/quick-start.md) - For non-technical users
- [Self-Hosting Guide](docs/self-hosting.md) - Deploy your own MCP server
- [Usage Examples](docs/examples.md) - See it in action

## Security

- Credentials encrypted at rest (Cloudflare KV)
- Sessions expire after 1 hour
- All connections use HTTPS
- No credentials logged

## License

MIT

## Contributing

Issues and PRs welcome! See the individual README files in `mcp-server/` and `skill/` for development setup.
