# Writing Style Generator Skill

A Claude Desktop skill that analyses blog posts and generates personalised writing style skills.

## Installation

Copy the skill file to your Claude Desktop skills directory:

### macOS / Linux
```bash
cp writing-style-generator.md ~/.claude/skills/
```

### Windows
```cmd
copy writing-style-generator.md %USERPROFILE%\.claude\skills\
```

## Prerequisites

This skill requires the Writing Style Generator MCP server. You can either:

1. **Use the public instance** (easiest):
   ```json
   {
     "mcpServers": {
       "writing-style-generator": {
         "url": "https://writing-style-generator-mcp.waseem2202.workers.dev"
       }
     }
   }
   ```

2. **Self-host** (see [../docs/self-hosting.md](../docs/self-hosting.md))

## Usage

In Claude Desktop:

```
Generate a writing style from my blog at example.com
```

The skill will:
1. Use the MCP to fetch blog posts
2. Analyse voice, vocabulary, and patterns
3. Generate a custom writing style skill
4. Save it ready for installation

## What Gets Generated

The skill creates a new `.md` file with:

- **Core Identity** - Voice description and personality
- **Content-Type Presets** - Blog, email, social, docs templates
- **Opening Hook Patterns** - How you typically start pieces
- **Vocabulary & Voice Markers** - Signature words and phrases
- **Before/After Examples** - Style transformations
- **Topic-Specific Nuances** - How tone shifts by subject
- **Quick Reference Card** - Cheat sheet for quick use
- **Forbidden Elements** - What to avoid
- **Quality Check** - Self-review checklist
- **Iteration Path** - How to update the style

## Supported Sources

- **WordPress blogs** (5.6+ with REST API)
- **Joomla blogs** (4+ with Web Services API)

## Examples

See [../docs/examples.md](../docs/examples.md) for detailed usage examples.

## Files

- `writing-style-generator.md` - Main skill file
- `references/skill-template.md` - Template for generated skills
- `references/style-analysis-guide.md` - Analysis techniques

## Updating Generated Styles

To refresh a style with new posts:

```
Update my [name]-writing-style skill with new posts from the last 6 months
```

The skill will fetch recent posts and merge them with the existing analysis.

## Tips for Best Results

1. **More is better** - Aim for 10-20 posts minimum
2. **Consistent authorship** - Single author works best
3. **Variety helps** - Mix of topics and content types
4. **Update regularly** - Refresh every 6 months as style evolves

## Troubleshooting

### "MCP server not found"

Check your Claude Desktop config includes the MCP server URL.

### "Not enough content"

Fetch more posts (minimum 3, ideal 10+) for accurate analysis.

### "Style doesn't feel right"

Provide specific feedback:
```
The generated style is too formal. My blog posts are more casual and conversational.
```

The skill will refine the analysis based on your input.

## Development

Want to contribute or modify the skill?

1. Edit `writing-style-generator.md`
2. Test with various blogs
3. Update references if needed
4. Submit PR

## License

MIT
