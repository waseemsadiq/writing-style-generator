import { htmlToMarkdown, countWords } from '../converters/html-to-md';
import { invalidCredentials, apiDisabled, MCPError, createError, ErrorCodes } from '../utils/errors';

export interface WordPressCredentials {
  username: string;
  app_password: string;
}

export interface WPPost {
  id: number;
  title: { rendered: string };
  content: { rendered: string };
  excerpt: { rendered: string };
  date: string;
  status: string;
  link: string;
  author: number;
  categories: number[];
}

export interface WPCategory {
  id: number;
  name: string;
  slug: string;
}

export interface WPUser {
  id: number;
  name: string;
  slug: string;
}

export interface BlogPost {
  id: string;
  title: string;
  author: string;
  date: string;
  category: string;
  status: string;
  word_count: number;
  excerpt: string;
  url: string;
  content_markdown?: string;
}

export interface BlogMetadata {
  total_posts: number;
  categories: string[];
  authors: string[];
  date_range: {
    oldest: string;
    newest: string;
  };
}

export class WordPressClient {
  private baseUrl: string;
  private credentials: WordPressCredentials | null;
  private categories: Map<number, string> = new Map();
  private authors: Map<number, string> = new Map();

  constructor(baseUrl: string, credentials: WordPressCredentials | null = null) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.credentials = credentials;
  }

  private getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'User-Agent': 'WritingStyleGenerator/1.0',
      'Content-Type': 'application/json',
    };

    if (this.credentials) {
      const auth = btoa(`${this.credentials.username}:${this.credentials.app_password}`);
      headers['Authorization'] = `Basic ${auth}`;
    }

    return headers;
  }

  async testConnection(): Promise<true | MCPError> {
    try {
      const response = await fetch(`${this.baseUrl}/wp-json/wp/v2/posts?per_page=1`, {
        headers: this.getAuthHeaders(),
      });

      if (response.ok) {
        return true;
      }

      if (response.status === 401 || response.status === 403) {
        return invalidCredentials('wordpress');
      }

      return apiDisabled('wordpress');
    } catch (error) {
      return apiDisabled('wordpress');
    }
  }

  async loadMetadata(): Promise<BlogMetadata | MCPError> {
    try {
      // Load categories
      const catResponse = await fetch(`${this.baseUrl}/wp-json/wp/v2/categories?per_page=100`, {
        headers: this.getAuthHeaders(),
      });
      
      if (catResponse.ok) {
        const cats = await catResponse.json() as WPCategory[];
        cats.forEach(cat => this.categories.set(cat.id, cat.name));
      }

      // Load authors
      const userResponse = await fetch(`${this.baseUrl}/wp-json/wp/v2/users?per_page=100`, {
        headers: this.getAuthHeaders(),
      });
      
      if (userResponse.ok) {
        const users = await userResponse.json() as WPUser[];
        users.forEach(user => this.authors.set(user.id, user.name));
      }

      // Get post count and date range
      const postsResponse = await fetch(
        `${this.baseUrl}/wp-json/wp/v2/posts?per_page=1&orderby=date&order=desc`,
        { headers: this.getAuthHeaders() }
      );

      if (!postsResponse.ok) {
        return apiDisabled('wordpress');
      }

      const totalPosts = parseInt(postsResponse.headers.get('X-WP-Total') || '0', 10);
      const newestPosts = await postsResponse.json() as WPPost[];
      
      // Get oldest post
      const oldestResponse = await fetch(
        `${this.baseUrl}/wp-json/wp/v2/posts?per_page=1&orderby=date&order=asc`,
        { headers: this.getAuthHeaders() }
      );
      const oldestPosts = await oldestResponse.json() as WPPost[];

      return {
        total_posts: totalPosts,
        categories: Array.from(this.categories.values()),
        authors: Array.from(this.authors.values()),
        date_range: {
          oldest: oldestPosts[0]?.date?.split('T')[0] || '',
          newest: newestPosts[0]?.date?.split('T')[0] || '',
        },
      };
    } catch (error) {
      return createError(
        ErrorCodes.FETCH_FAILED,
        'Failed to load blog metadata',
        'Check that the WordPress REST API is accessible.',
        true
      );
    }
  }

  async listPosts(filters: {
    category?: string;
    author?: string;
    date_from?: string;
    date_to?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ posts: BlogPost[]; total: number } | MCPError> {
    try {
      const params = new URLSearchParams();
      params.set('per_page', String(filters.limit || 20));
      params.set('offset', String(filters.offset || 0));
      params.set('orderby', 'date');
      params.set('order', 'desc');

      // Only send status parameter if authenticated (status filtering requires auth)
      // WordPress uses 'publish' not 'published'
      if (this.credentials && filters.status && filters.status !== 'all') {
        const wpStatus = filters.status === 'published' ? 'publish' : filters.status;
        params.set('status', wpStatus);
      }

      if (filters.date_from) {
        params.set('after', `${filters.date_from}T00:00:00`);
      }

      if (filters.date_to) {
        params.set('before', `${filters.date_to}T23:59:59`);
      }

      // Find category ID by name
      if (filters.category) {
        for (const [id, name] of this.categories) {
          if (name.toLowerCase() === filters.category.toLowerCase()) {
            params.set('categories', String(id));
            break;
          }
        }
      }

      // Find author ID by name
      if (filters.author) {
        for (const [id, name] of this.authors) {
          if (name.toLowerCase() === filters.author.toLowerCase()) {
            params.set('author', String(id));
            break;
          }
        }
      }

      const response = await fetch(
        `${this.baseUrl}/wp-json/wp/v2/posts?${params.toString()}`,
        { headers: this.getAuthHeaders() }
      );

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          return invalidCredentials('wordpress');
        }
        return apiDisabled('wordpress');
      }

      const total = parseInt(response.headers.get('X-WP-Total') || '0', 10);
      const wpPosts = await response.json() as WPPost[];

      const posts: BlogPost[] = wpPosts.map(post => ({
        id: String(post.id),
        title: this.decodeHtml(post.title.rendered),
        author: this.authors.get(post.author) || 'Unknown',
        date: post.date.split('T')[0],
        category: post.categories.length > 0 
          ? this.categories.get(post.categories[0]) || 'Uncategorized'
          : 'Uncategorized',
        status: post.status,
        word_count: countWords(htmlToMarkdown(post.content.rendered)),
        excerpt: this.decodeHtml(post.excerpt.rendered).slice(0, 150),
        url: post.link,
      }));

      return { posts, total };
    } catch (error) {
      return createError(
        ErrorCodes.FETCH_FAILED,
        'Failed to list posts',
        'Check your connection and try again.',
        true
      );
    }
  }

  async fetchPosts(postIds: string[]): Promise<BlogPost[] | MCPError> {
    try {
      const posts: BlogPost[] = [];

      for (const id of postIds) {
        const response = await fetch(
          `${this.baseUrl}/wp-json/wp/v2/posts/${id}`,
          { headers: this.getAuthHeaders() }
        );

        if (!response.ok) {
          continue; // Skip failed posts
        }

        const post = await response.json() as WPPost;
        const contentMarkdown = htmlToMarkdown(post.content.rendered);

        posts.push({
          id: String(post.id),
          title: this.decodeHtml(post.title.rendered),
          author: this.authors.get(post.author) || 'Unknown',
          date: post.date.split('T')[0],
          category: post.categories.length > 0
            ? this.categories.get(post.categories[0]) || 'Uncategorized'
            : 'Uncategorized',
          status: post.status,
          word_count: countWords(contentMarkdown),
          excerpt: this.decodeHtml(post.excerpt.rendered).slice(0, 150),
          url: post.link,
          content_markdown: contentMarkdown,
        });
      }

      return posts;
    } catch (error) {
      return createError(
        ErrorCodes.FETCH_FAILED,
        'Failed to fetch post content',
        'Some posts may not be accessible.',
        true
      );
    }
  }

  private decodeHtml(html: string): string {
    return html
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/<[^>]+>/g, '')
      .trim();
  }
}

export function getWordPressAuthInstructions(): object {
  return {
    requires_auth: true,
    instructions: [
      {
        step: 1,
        title: 'Log into your WordPress admin',
        description: 'Go to yoursite.com/wp-admin and sign in with your administrator account.',
      },
      {
        step: 2,
        title: 'Go to your profile',
        description: 'Click on "Users" in the left menu, then click "Profile" (or click your name in the top right corner).',
      },
      {
        step: 3,
        title: 'Find Application Passwords',
        description: 'Scroll down to the "Application Passwords" section. If you don\'t see this section, your WordPress version may be too old (requires 5.6+) or a security plugin may have disabled it.',
      },
      {
        step: 4,
        title: 'Create a new application password',
        description: 'In the "New Application Password Name" field, type "Writing Style Generator" and click "Add New Application Password".',
      },
      {
        step: 5,
        title: 'Copy the password',
        description: 'WordPress will show you a password with spaces (like "xxxx xxxx xxxx xxxx"). Copy this entire password including the spaces. You won\'t be able to see it again.',
      },
    ],
    credential_format: {
      username: 'Your WordPress username (the one you log in with)',
      app_password: 'The generated application password (include the spaces)',
    },
  };
}
