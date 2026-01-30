# Usage Examples

Real-world examples of using the Writing Style Generator.

## Example 1: Basic Usage (Public Blog)

**User asks:**
```
Generate a writing style from my blog at techwriter.example.com
```

**What happens:**

1. **MCP detects CMS:**
   ```
   ✓ WordPress detected
   ✓ REST API available
   ✓ Public access enabled
   ```

2. **MCP connects and lists posts:**
   ```
   Found 47 posts:
   - "Getting Started with React Hooks" (1,200 words)
   - "Why I Switched to TypeScript" (800 words)
   - "Building REST APIs in Node" (1,500 words)
   ...
   ```

3. **MCP fetches posts:**
   ```
   ✓ Fetched 20 posts (18,500 words)
   ✓ Ready for analysis
   ```

4. **Skill analyses and generates:**
   - Extracts voice markers ("I think", "Here's the thing", "Let's dive in")
   - Identifies patterns (short paragraphs, bullet lists, code examples)
   - Creates content-type presets
   - Generates before/after examples

5. **Output:**
   A new skill file `techwriter-writing-style.md` ready to install.

---

## Example 2: WordPress with Authentication

**User asks:**
```
Create a writing style from my private WordPress blog including draft posts
```

**What happens:**

1. **MCP detects need for auth:**
   ```
   This blog requires authentication to access draft posts.

   Would you like instructions for getting WordPress credentials?
   ```

2. **User confirms, gets instructions:**
   ```
   Step 1: Go to Users → Profile → Application Passwords
   Step 2: Create new password named "Writing Style Generator"
   Step 3: Provide your username and the generated password
   ```

3. **User provides credentials:**
   ```
   Username: john@example.com
   Password: xxxx xxxx xxxx xxxx
   ```

4. **MCP connects with auth:**
   ```
   ✓ Connected with authenticated access
   ✓ Found 73 posts (including 12 drafts)
   ```

5. **Proceeds with analysis...**

---

## Example 3: Joomla Blog

**User asks:**
```
Generate a writing style from joomlablog.example.com
```

**What happens:**

1. **MCP detects Joomla:**
   ```
   ✓ Joomla 4.2 detected
   ✓ Web Services API available
   ✗ Public access disabled
   ```

2. **MCP requests API token:**
   ```
   Joomla requires an API token. Here's how to create one:

   1. Go to System → API Tokens
   2. Click "New"
   3. Set permissions: Content → Read
   4. Copy the token (shown only once)
   ```

3. **User provides token:**
   ```
   API Token: a1b2c3d4e5f6...
   ```

4. **MCP connects and fetches:**
   ```
   ✓ Connected
   ✓ Found 32 articles
   ✓ Fetched 15 articles (12,000 words)
   ```

5. **Proceeds with analysis...**

---

## Example 4: Filtered Posts

**User asks:**
```
Create a writing style from my blog, but only use posts from the "Technical Tutorials" category from the last year
```

**What happens:**

1. **MCP connects and shows categories:**
   ```
   Available categories:
   - Technical Tutorials (23 posts)
   - Product Reviews (15 posts)
   - Personal Blog (8 posts)
   ```

2. **MCP applies filters:**
   ```
   Filtering:
   - Category: "Technical Tutorials"
   - Date: Last 12 months

   Found 18 matching posts
   ```

3. **MCP fetches filtered posts:**
   ```
   ✓ Fetched 18 posts (14,200 words)
   ✓ All from "Technical Tutorials"
   ✓ Date range: 2024-01-15 to 2025-01-15
   ```

4. **Proceeds with analysis...**

---

## Example 5: Updating an Existing Style

**User asks:**
```
Update my existing techwriter-writing-style skill with new posts from the last 6 months
```

**What happens:**

1. **Skill recognizes this is an update:**
   ```
   Found existing style: techwriter-writing-style
   Last updated: 6 months ago
   ```

2. **MCP fetches recent posts:**
   ```
   Fetching posts from: 2024-07-15 to 2025-01-15
   Found 12 new posts (9,800 words)
   ```

3. **Skill merges with existing analysis:**
   ```
   Comparing to previous style...

   Changes detected:
   - New phrase: "deep dive" (used 8 times)
   - Increased use of numbered lists
   - More technical terminology
   ```

4. **Skill updates and shows diff:**
   ```
   Voice Markers:
   + Added: "deep dive", "under the hood"
   - Removed: (none)

   Structural Patterns:
   ~ Updated: More numbered lists in tutorials
   ```

5. **Output:**
   Updated `techwriter-writing-style.md` with changes highlighted.

---

## Example 6: Multi-Author Blog

**User asks:**
```
Generate a writing style from my company blog, but only posts by Sarah Johnson
```

**What happens:**

1. **MCP lists authors:**
   ```
   Available authors:
   - Sarah Johnson (34 posts)
   - Mike Chen (28 posts)
   - Emma Davis (19 posts)
   ```

2. **MCP filters by author:**
   ```
   Filtering by author: Sarah Johnson
   Found 34 posts (28,000 words)
   ```

3. **MCP fetches and analyses:**
   ```
   ✓ Fetched 20 posts by Sarah Johnson
   ✓ Style reflects only Sarah's voice
   ```

4. **Output:**
   Skill file `sarah-johnson-writing-style.md`

---

## Example 7: Troubleshooting

**User asks:**
```
Generate a writing style from my blog at myblog.example.com
```

**Problem: API disabled**

```
✗ Joomla detected but API not available

The Joomla Web Services API appears to be disabled.

To fix:
1. Log into Joomla admin
2. Go to System → Global Configuration
3. Click "API" tab
4. Enable "Web Services API"
5. Save and try again
```

**User enables API and retries:**
```
✓ Joomla API now accessible
✓ Proceeding with connection...
```

---

## Tips for Best Results

### 1. Quantity Matters
- **Minimum:** 3 posts (basic analysis)
- **Good:** 10-15 posts (solid style capture)
- **Ideal:** 20+ posts (comprehensive voice profile)

### 2. Variety Helps
Mix different content types if possible:
- Long-form articles
- Short updates
- Different topics
- Various time periods

### 3. Consistency Wins
For best accuracy:
- Use posts from one author
- Filter out guest posts
- Exclude heavily edited content

### 4. Update Regularly
Writing style evolves:
- Re-run every 6 months
- After major style changes
- When entering new content types

---

## Common Workflows

### Personal Blog Owner
```
1. Run once: Generate initial style
2. Test: Write a few pieces in your style
3. Refine: Provide feedback on accuracy
4. Maintain: Update every 6 months
```

### Content Team Lead
```
1. Generate styles for each writer
2. Use for onboarding (show new writers the style)
3. Use for consistency (check drafts against style)
4. Update quarterly
```

### Solo Creator
```
1. Generate style from all content sources
2. Use across platforms (blog, newsletter, social)
3. Maintain consistency
4. Update after major pivots
```
