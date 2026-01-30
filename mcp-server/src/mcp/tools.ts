export const tools = [
  {
    name: 'detect_cms',
    description: 'Detect whether a URL is a WordPress or Joomla blog and check API availability.',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'The blog URL to check (e.g., "https://example.com" or "example.com")',
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'get_auth_instructions',
    description: 'Get step-by-step instructions for obtaining API credentials for WordPress or Joomla.',
    inputSchema: {
      type: 'object',
      properties: {
        cms: {
          type: 'string',
          enum: ['wordpress', 'joomla'],
          description: 'The CMS type',
        },
        access_type: {
          type: 'string',
          enum: ['public', 'private'],
          description: 'Whether to access public posts only or include private/draft posts',
        },
      },
      required: ['cms'],
    },
  },
  {
    name: 'connect_blog',
    description: 'Connect to a WordPress or Joomla blog and establish a session for fetching posts.',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'The blog URL',
        },
        cms: {
          type: 'string',
          enum: ['wordpress', 'joomla'],
          description: 'The CMS type (from detect_cms result)',
        },
        credentials: {
          type: 'object',
          description: 'Authentication credentials (optional for public access)',
          properties: {
            username: {
              type: 'string',
              description: 'WordPress username (for WordPress only)',
            },
            app_password: {
              type: 'string',
              description: 'WordPress application password (for WordPress only)',
            },
            api_token: {
              type: 'string',
              description: 'Joomla API token (for Joomla only)',
            },
          },
        },
      },
      required: ['url', 'cms'],
    },
  },
  {
    name: 'list_posts',
    description: 'List available blog posts with optional filtering by category, author, date, or status.',
    inputSchema: {
      type: 'object',
      properties: {
        session_id: {
          type: 'string',
          description: 'Session ID from connect_blog',
        },
        filters: {
          type: 'object',
          description: 'Optional filters',
          properties: {
            category: {
              type: 'string',
              description: 'Filter by category name',
            },
            author: {
              type: 'string',
              description: 'Filter by author name',
            },
            date_from: {
              type: 'string',
              description: 'Filter posts from this date (YYYY-MM-DD)',
            },
            date_to: {
              type: 'string',
              description: 'Filter posts until this date (YYYY-MM-DD)',
            },
            status: {
              type: 'string',
              enum: ['published', 'draft', 'all'],
              description: 'Filter by post status (default: published)',
            },
            limit: {
              type: 'number',
              description: 'Maximum posts to return (default: 20, max: 100)',
            },
            offset: {
              type: 'number',
              description: 'Offset for pagination (default: 0)',
            },
          },
        },
      },
      required: ['session_id'],
    },
  },
  {
    name: 'fetch_posts',
    description: 'Fetch full content of selected posts as markdown, ready for writing style analysis.',
    inputSchema: {
      type: 'object',
      properties: {
        session_id: {
          type: 'string',
          description: 'Session ID from connect_blog',
        },
        post_ids: {
          oneOf: [
            {
              type: 'array',
              items: { type: 'string' },
              description: 'Array of post IDs to fetch',
            },
            {
              type: 'string',
              enum: ['all'],
              description: 'Fetch all posts matching filters',
            },
          ],
          description: 'Post IDs to fetch, or "all" to fetch based on filters',
        },
        filters: {
          type: 'object',
          description: 'Filters when post_ids is "all"',
          properties: {
            category: { type: 'string' },
            author: { type: 'string' },
            date_from: { type: 'string' },
            date_to: { type: 'string' },
            limit: {
              type: 'number',
              description: 'Maximum posts to fetch (default: 20)',
            },
          },
        },
      },
      required: ['session_id', 'post_ids'],
    },
  },
];

export type ToolName = 'detect_cms' | 'get_auth_instructions' | 'connect_blog' | 'list_posts' | 'fetch_posts';
