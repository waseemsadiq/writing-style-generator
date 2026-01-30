import { tools, ToolName } from './tools';
import { detectCMS } from '../cms/detector';
import { WordPressClient, getWordPressAuthInstructions } from '../cms/wordpress';
import { JoomlaClient, getJoomlaAuthInstructions } from '../cms/joomla';
import { SessionManager } from '../session/manager';
import { invalidInput, MCPError } from '../utils/errors';

interface MCPRequest {
  jsonrpc: '2.0';
  id: string | number;
  method: string;
  params?: Record<string, unknown>;
}

interface MCPResponse {
  jsonrpc: '2.0';
  id: string | number;
  result?: unknown;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

export class MCPServer {
  private sessionManager: SessionManager;

  constructor(kv: KVNamespace, encryptionSecret: string) {
    this.sessionManager = new SessionManager(kv, encryptionSecret);
  }

  async handleRequest(request: MCPRequest): Promise<MCPResponse> {
    const { id, method, params } = request;

    try {
      switch (method) {
        case 'initialize':
          return this.success(id, {
            protocolVersion: '2024-11-05',
            capabilities: {
              tools: {},
            },
            serverInfo: {
              name: 'writing-style-generator',
              version: '1.0.0',
            },
          });

        case 'tools/list':
          return this.success(id, { tools });

        case 'tools/call':
          const toolName = params?.name as ToolName;
          const toolArgs = params?.arguments as Record<string, unknown>;
          const result = await this.callTool(toolName, toolArgs);
          
          if ('error' in result && result.error === true) {
            return this.success(id, {
              content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
              isError: true,
            });
          }
          
          return this.success(id, {
            content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
          });

        default:
          return this.error(id, -32601, `Method not found: ${method}`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return this.error(id, -32603, message);
    }
  }

  private async callTool(name: ToolName, args: Record<string, unknown>): Promise<object> {
    switch (name) {
      case 'detect_cms':
        return this.detectCMS(args);

      case 'get_auth_instructions':
        return this.getAuthInstructions(args);

      case 'connect_blog':
        return this.connectBlog(args);

      case 'list_posts':
        return this.listPosts(args);

      case 'fetch_posts':
        return this.fetchPosts(args);

      default:
        return invalidInput(`Unknown tool: ${name}`);
    }
  }

  private async detectCMS(args: Record<string, unknown>): Promise<object> {
    const url = args.url as string;
    if (!url) {
      return invalidInput('URL is required');
    }

    return detectCMS(url);
  }

  private getAuthInstructions(args: Record<string, unknown>): object {
    const cms = args.cms as string;
    const accessType = args.access_type as string || 'private';

    if (accessType === 'public') {
      return {
        requires_auth: false,
        message: 'No authentication needed for public posts. You can proceed with connect_blog without credentials.',
      };
    }

    if (cms === 'wordpress') {
      return getWordPressAuthInstructions();
    }

    if (cms === 'joomla') {
      return getJoomlaAuthInstructions();
    }

    return invalidInput('CMS must be "wordpress" or "joomla"');
  }

  private async connectBlog(args: Record<string, unknown>): Promise<object> {
    let url = args.url as string;
    const cms = args.cms as 'wordpress' | 'joomla';
    const credentials = args.credentials as Record<string, string> | undefined;

    if (!url || !cms) {
      return invalidInput('URL and CMS type are required');
    }

    // Normalise URL
    url = url.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    url = url.replace(/\/+$/, '');

    let client: WordPressClient | JoomlaClient;
    let parsedCredentials: object | null = null;

    if (cms === 'wordpress') {
      const wpCreds = credentials?.username && credentials?.app_password
        ? { username: credentials.username, app_password: credentials.app_password }
        : null;
      client = new WordPressClient(url, wpCreds);
      parsedCredentials = wpCreds;
    } else if (cms === 'joomla') {
      const joomlaCreds = credentials?.api_token
        ? { api_token: credentials.api_token }
        : null;
      client = new JoomlaClient(url, joomlaCreds);
      parsedCredentials = joomlaCreds;
    } else {
      return invalidInput('CMS must be "wordpress" or "joomla"');
    }

    // Test connection
    const connectionResult = await client.testConnection();
    if (connectionResult !== true) {
      return connectionResult;
    }

    // Load metadata
    const metadata = await client.loadMetadata();
    if ('error' in metadata) {
      return metadata;
    }

    // Create session
    const sessionId = await this.sessionManager.createSession({
      url,
      cms,
      credentials: parsedCredentials,
      site_name: url.replace(/^https?:\/\//, '').replace(/\/$/, ''),
    });

    return {
      connected: true,
      session_id: sessionId,
      site_name: url.replace(/^https?:\/\//, '').replace(/\/$/, ''),
      access_level: parsedCredentials ? 'authenticated' : 'public',
      available_content: metadata,
    };
  }

  private async listPosts(args: Record<string, unknown>): Promise<object> {
    const sessionId = args.session_id as string;
    const filters = (args.filters || {}) as Record<string, unknown>;

    if (!sessionId) {
      return invalidInput('Session ID is required');
    }

    const session = await this.sessionManager.getSession(sessionId);
    if ('error' in session) {
      return session;
    }

    const credentials = await this.sessionManager.getCredentials(session);

    let client: WordPressClient | JoomlaClient;
    if (session.cms === 'wordpress') {
      client = new WordPressClient(session.url, credentials as { username: string; app_password: string } | null);
    } else {
      client = new JoomlaClient(session.url, credentials as { api_token: string } | null);
    }

    // Load metadata to populate category/author lookups
    await client.loadMetadata();

    const limit = Math.min(Number(filters.limit) || 20, 100);
    const result = await client.listPosts({
      category: filters.category as string | undefined,
      author: filters.author as string | undefined,
      date_from: filters.date_from as string | undefined,
      date_to: filters.date_to as string | undefined,
      status: (filters.status as string) || 'published',
      limit,
      offset: Number(filters.offset) || 0,
    });

    if ('error' in result) {
      return result;
    }

    let message: string | null = null;
    if (result.total < 3) {
      message = `Only ${result.total} post(s) found. More posts will produce a more accurate writing style. Consider broadening your filters.`;
    }

    return {
      posts: result.posts,
      pagination: {
        total: result.total,
        returned: result.posts.length,
        offset: Number(filters.offset) || 0,
        has_more: result.total > (Number(filters.offset) || 0) + result.posts.length,
      },
      message,
    };
  }

  private async fetchPosts(args: Record<string, unknown>): Promise<object> {
    const sessionId = args.session_id as string;
    const postIds = args.post_ids as string[] | 'all';
    const filters = (args.filters || {}) as Record<string, unknown>;

    if (!sessionId) {
      return invalidInput('Session ID is required');
    }

    const session = await this.sessionManager.getSession(sessionId);
    if ('error' in session) {
      return session;
    }

    const credentials = await this.sessionManager.getCredentials(session);

    let client: WordPressClient | JoomlaClient;
    if (session.cms === 'wordpress') {
      client = new WordPressClient(session.url, credentials as { username: string; app_password: string } | null);
    } else {
      client = new JoomlaClient(session.url, credentials as { api_token: string } | null);
    }

    // Load metadata
    await client.loadMetadata();

    let idsToFetch: string[];

    if (postIds === 'all') {
      // Get post IDs from list
      const limit = Math.min(Number(filters.limit) || 20, 100);
      const listResult = await client.listPosts({
        category: filters.category as string | undefined,
        author: filters.author as string | undefined,
        date_from: filters.date_from as string | undefined,
        date_to: filters.date_to as string | undefined,
        status: 'published',
        limit,
        offset: 0,
      });

      if ('error' in listResult) {
        return listResult;
      }

      idsToFetch = listResult.posts.map(p => p.id);
    } else {
      idsToFetch = postIds;
    }

    const posts = await client.fetchPosts(idsToFetch);

    if ('error' in posts) {
      return posts;
    }

    // Calculate summary
    const totalWords = posts.reduce((sum, p) => sum + p.word_count, 0);
    const categories = [...new Set(posts.map(p => p.category))];
    const authors = [...new Set(posts.map(p => p.author))];
    const dates = posts.map(p => p.date).filter(d => d).sort();

    return {
      posts,
      summary: {
        posts_fetched: posts.length,
        total_words: totalWords,
        categories_covered: categories,
        authors_covered: authors,
        date_range: dates.length > 0 
          ? `${dates[0]} to ${dates[dates.length - 1]}`
          : 'Unknown',
      },
      ready_for_analysis: posts.length >= 3,
      message: posts.length >= 3
        ? `${posts.length} posts fetched (${totalWords.toLocaleString()} words). Ready for writing style analysis.`
        : `${posts.length} post(s) fetched. For better results, consider fetching at least 3 posts.`,
    };
  }

  private success(id: string | number, result: unknown): MCPResponse {
    return { jsonrpc: '2.0', id, result };
  }

  private error(id: string | number, code: number, message: string, data?: unknown): MCPResponse {
    return { jsonrpc: '2.0', id, error: { code, message, data } };
  }
}
