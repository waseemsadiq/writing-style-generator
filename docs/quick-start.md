# Quick Start Guide

For users who want to use the public MCP server without self-hosting.

## Prerequisites

- Claude Desktop installed
- A blog on WordPress (5.6+) or Joomla (4+)

## Step 1: Install the Skill

Copy the skill to your Claude Desktop skills directory:

### macOS / Linux

```bash
cp skill/writing-style-generator.md ~/.claude/skills/
```

### Windows

```cmd
copy skill\writing-style-generator.md %USERPROFILE%\.claude\skills\
```

## Step 2: Add MCP Server

Open your Claude Desktop MCP configuration file:

### macOS / Linux

```bash
nano ~/.claude/config.json
```

### Windows

```cmd
notepad %USERPROFILE%\.claude\config.json
```

Add the MCP server configuration:

```json
{
  "mcpServers": {
    "writing-style-generator": {
      "url": "https://writing-style-generator-mcp.waseem2202.workers.dev"
    }
  }
}
```

Save and restart Claude Desktop.

## Step 3: Generate Your Writing Style

In Claude Desktop, ask:

```
Generate a writing style from my blog at example.com
```

The process will:

1. **Detect** - Check if your site is WordPress or Joomla
2. **Connect** - Ask if you want public posts only or need credentials
3. **List** - Show available posts with filters
4. **Fetch** - Download and convert posts to markdown
5. **Analyse** - Extract your voice, vocabulary, and patterns
6. **Generate** - Create a personalised writing style skill

## Authentication (Optional)

### For Public Posts

No authentication needed! The MCP will fetch published posts.

### For Draft Posts or Private Blogs

The MCP will guide you through getting API credentials:

**WordPress:**
1. Go to Users → Profile → Application Passwords
2. Create a new password
3. Provide username and password to Claude

**Joomla:**
1. Go to System → API Tokens
2. Create new token with Content Read permission
3. Provide token to Claude

## Troubleshooting

### "API not available"

**WordPress:** Check that REST API is enabled (it usually is by default)

**Joomla:** Go to System → Global Configuration → API and enable Web Services

### "No posts found"

- Check your blog URL is correct
- Try different filters (category, date range)
- Ensure posts are published (not drafts)

### "Connection failed"

- Verify your blog URL is accessible
- Check if the site is behind authentication
- Try adding `https://` to the URL

## Next Steps

Once your writing style skill is generated:

1. **Test it** - Ask Claude to write something in your style
2. **Refine it** - Provide feedback to improve accuracy
3. **Update it** - Re-run with new posts every 6 months

See [examples.md](examples.md) for detailed usage examples.
