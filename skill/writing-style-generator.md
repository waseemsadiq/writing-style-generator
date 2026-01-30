---
name: writing-style-generator
description: Generate personalised writing style skills from multiple sources (local files, URLs, YouTube videos). Use when asked to "create a writing style", "capture someone's voice", "analyse writing samples", or "generate a style skill". Produces installable skills with content-type presets, hook patterns, and before/after examples.
---

# Writing Style Generator

Create personalised writing style skills from any combination of sources.

## Supported Input Sources

| Source      | How to Use                                  |
| ----------- | ------------------------------------------- |
| Local files | Provide file paths (`.md`, `.txt`, `.docx`) |
| URLs        | Provide article/page URLs                   |
| YouTube     | Provide video URLs (transcripts extracted)  |

## Workflow

### Phase 1: Gather Sources

Collect all provided sources. Tag each as:

- **Written** (files, URLs) → Polished style
- **Spoken** (YouTube) → Natural cadence

### Phase 2: Analyse Patterns

For each source, extract:

- **Voice & Tone**: Formal/casual, warm/direct, humorous/serious
- **Vocabulary**: Signature words, forbidden words, regional markers
- **Structural patterns**: Paragraph length, list usage, heading style
- **Opening hooks**: Question, statement, anecdote, data lead
- **Content-type variations**: Differences across blogs, emails, social

Weight spoken content for natural phrases; written for structure.

### Phase 3: Identify Gaps

Check coverage across these dimensions:

| Dimension     | What to Look For                            |
| ------------- | ------------------------------------------- |
| Content types | Only blogs? Ask about emails, social        |
| Topics        | Only tech? Ask about personal/casual topics |
| Openers       | All questions? Ask about other hook styles  |
| Tone range    | All casual? Ask about formal contexts       |

### Phase 4: Ask Clarifying Questions

Fill gaps with targeted questions. Examples:

> "Your samples are all blog posts. How do you write emails? More direct?"
> "I noticed you avoid exclamation marks. Is that intentional?"
> "Your technical articles are precise. How does your tone shift for personal topics?"

Group questions (max 3-5 at a time) to avoid overwhelming.

### Phase 5: Generate Draft Skill

Create the writing style skill using the template in [references/skill-template.md](references/skill-template.md).

Include all required sections:

- Core Identity
- Content-Type Presets
- Opening Hook Patterns
- Vocabulary & Voice Markers
- Before/After Examples
- Topic-Specific Nuances
- Quick Reference Card
- Forbidden Elements
- Quality Check
- Iteration Path

### Phase 6: Review & Refine

Present the draft skill to the user. Ask:

> "Does this capture your voice? Any markers missing or wrong?"

Iterate based on feedback until approved.

### Phase 7: Package

Save the final skill to a `.md` file ready for installation.

## Before/After Examples

Always include 2-3 transformation examples in generated skills:

```markdown
## Style Transformation Examples

**Generic:** "This tool helps teams work better together."
**[Name]'s style:** "[Transformed version in their voice]"
```

Generate these by:

1. Taking a generic sentence
2. Applying extracted voice markers, vocabulary, and patterns
3. Validating with user: "Does this sound like you?"

## Quick Reference Card

Every generated skill includes a cheat sheet:

```markdown
## Quick Reference

**Voice markers:** [top 5 signature words/phrases]
**Forbidden words:** [words they never use]
**Punctuation:** [preferences]
**Signature close:** [how they end pieces]
```

## Iteration Path

Include this section in every generated skill:

```markdown
## Updating This Skill

To refine over time:

1. Collect new writing samples
2. Ask: "Improve [name]-writing-style using: [new samples]"
3. Review and approve changes

Recommended refresh: Every 6 months or after major style evolution.
```

## Output Structure

See [references/skill-template.md](references/skill-template.md) for the complete template.
