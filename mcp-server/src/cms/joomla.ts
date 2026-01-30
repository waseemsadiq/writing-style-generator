import { htmlToMarkdown, countWords } from '../converters/html-to-md';
import { invalidCredentials, apiDisabled, MCPError, createError, ErrorCodes } from '../utils/errors';
import { BlogPost, BlogMetadata } from './wordpress';

export interface JoomlaCredentials {
  api_token: string;
}

interface JoomlaArticle {
  id: number;
  attributes: {
    title: string;
    text: string;
    introtext: string;
    created: string;
    state: number;
    catid: number;
    created_by: number;
    alias: string;
  };
}

interface JoomlaCategory {
  id: number;
  attributes: {
    title: string;
  };
}

interface JoomlaUser {
  id: number;
  attributes: {
    name: string;
  };
}

interface JoomlaApiResponse<T> {
  data: T[];
  meta?: {
    'total-pages'?: number;
  };
}

export class JoomlaClient {
  private baseUrl: string;
  private credentials: JoomlaCredentials | null;
  private categories: Map<number, string> = new Map();
  private authors: Map<number, string> = new Map();

  constructor(baseUrl: string, credentials: JoomlaCredentials | null = null) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.credentials = credentials;
  }

  private getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'User-Agent': 'WritingStyleGenerator/1.0',
      'Content-Type': 'application/json',
    };

    if (this.credentials) {
      headers['Authorization'] = `Bearer ${this.credentials.api_token}`;
    }

    return headers;
  }

  async testConnection(): Promise<true | MCPError> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/index.php/v1/content/articles?page[limit]=1`,
        { headers: this.getAuthHeaders() }
      );

      if (response.ok) {
        return true;
      }

      if (response.status === 401 || response.status === 403) {
        return invalidCredentials('joomla');
      }

      return apiDisabled('joomla');
    } catch (error) {
      return apiDisabled('joomla');
    }
  }

  async loadMetadata(): Promise<BlogMetadata | MCPError> {
    try {
      // Load categories
      const catResponse = await fetch(
        `${this.baseUrl}/api/index.php/v1/content/categories?page[limit]=100`,
        { headers: this.getAuthHeaders() }
      );

      if (catResponse.ok) {
        const catData = await catResponse.json() as JoomlaApiResponse<JoomlaCategory>;
        catData.data.forEach(cat => this.categories.set(cat.id, cat.attributes.title));
      }

      // Load users (if accessible)
      try {
        const userResponse = await fetch(
          `${this.baseUrl}/api/index.php/v1/users?page[limit]=100`,
          { headers: this.getAuthHeaders() }
        );

        if (userResponse.ok) {
          const userData = await userResponse.json() as JoomlaApiResponse<JoomlaUser>;
          userData.data.forEach(user => this.authors.set(user.id, user.attributes.name));
        }
      } catch {
        // Users endpoint may not be accessible
      }

      // Get articles for count and date range
      const articlesResponse = await fetch(
        `${this.baseUrl}/api/index.php/v1/content/articles?page[limit]=1&filter[state]=1`,
        { headers: this.getAuthHeaders() }
      );

      if (!articlesResponse.ok) {
        return apiDisabled('joomla');
      }

      // Joomla doesn't provide total count in headers easily, so we estimate
      // by fetching with high offset
      let totalPosts = 0;
      let offset = 0;
      const step = 100;

      while (true) {
        const countResponse = await fetch(
          `${this.baseUrl}/api/index.php/v1/content/articles?page[limit]=${step}&page[offset]=${offset}&filter[state]=1`,
          { headers: this.getAuthHeaders() }
        );

        if (!countResponse.ok) break;

        const countData = await countResponse.json() as JoomlaApiResponse<JoomlaArticle>;
        totalPosts += countData.data.length;

        if (countData.data.length < step) break;
        offset += step;

        // Safety limit
        if (offset > 1000) break;
      }

      // Get date range
      const newestResponse = await fetch(
        `${this.baseUrl}/api/index.php/v1/content/articles?page[limit]=1&filter[state]=1&list[ordering]=created&list[direction]=desc`,
        { headers: this.getAuthHeaders() }
      );
      const newestData = await newestResponse.json() as JoomlaApiResponse<JoomlaArticle>;

      const oldestResponse = await fetch(
        `${this.baseUrl}/api/index.php/v1/content/articles?page[limit]=1&filter[state]=1&list[ordering]=created&list[direction]=asc`,
        { headers: this.getAuthHeaders() }
      );
      const oldestData = await oldestResponse.json() as JoomlaApiResponse<JoomlaArticle>;

      return {
        total_posts: totalPosts,
        categories: Array.from(this.categories.values()),
        authors: Array.from(this.authors.values()),
        date_range: {
          oldest: oldestData.data[0]?.attributes.created?.split('T')[0] || '',
          newest: newestData.data[0]?.attributes.created?.split('T')[0] || '',
        },
      };
    } catch (error) {
      return createError(
        ErrorCodes.FETCH_FAILED,
        'Failed to load blog metadata',
        'Check that the Joomla Web Services API is enabled.',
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
      params.set('page[limit]', String(filters.limit || 20));
      params.set('page[offset]', String(filters.offset || 0));

      // State filter: 1 = published, 0 = unpublished
      if (filters.status === 'published') {
        params.set('filter[state]', '1');
      } else if (filters.status === 'draft') {
        params.set('filter[state]', '0');
      }

      // Category filter
      if (filters.category) {
        for (const [id, name] of this.categories) {
          if (name.toLowerCase() === filters.category.toLowerCase()) {
            params.set('filter[category]', String(id));
            break;
          }
        }
      }

      const response = await fetch(
        `${this.baseUrl}/api/index.php/v1/content/articles?${params.toString()}`,
        { headers: this.getAuthHeaders() }
      );

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          return invalidCredentials('joomla');
        }
        return apiDisabled('joomla');
      }

      const data = await response.json() as JoomlaApiResponse<JoomlaArticle>;

      const posts: BlogPost[] = data.data.map(article => {
        const content = article.attributes.text || article.attributes.introtext || '';
        return {
          id: String(article.id),
          title: article.attributes.title,
          author: this.authors.get(article.attributes.created_by) || 'Unknown',
          date: article.attributes.created?.split('T')[0] || '',
          category: this.categories.get(article.attributes.catid) || 'Uncategorized',
          status: article.attributes.state === 1 ? 'published' : 'draft',
          word_count: countWords(htmlToMarkdown(content)),
          excerpt: htmlToMarkdown(article.attributes.introtext || '').slice(0, 150),
          url: `${this.baseUrl}/${article.attributes.alias}`,
        };
      });

      // Estimate total (Joomla API doesn't always provide this)
      const total = data.meta?.['total-pages'] 
        ? data.meta['total-pages'] * (filters.limit || 20)
        : posts.length;

      return { posts, total };
    } catch (error) {
      return createError(
        ErrorCodes.FETCH_FAILED,
        'Failed to list articles',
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
          `${this.baseUrl}/api/index.php/v1/content/articles/${id}`,
          { headers: this.getAuthHeaders() }
        );

        if (!response.ok) {
          continue;
        }

        const data = await response.json() as { data: JoomlaArticle };
        const article = data.data;
        const content = article.attributes.text || article.attributes.introtext || '';
        const contentMarkdown = htmlToMarkdown(content);

        posts.push({
          id: String(article.id),
          title: article.attributes.title,
          author: this.authors.get(article.attributes.created_by) || 'Unknown',
          date: article.attributes.created?.split('T')[0] || '',
          category: this.categories.get(article.attributes.catid) || 'Uncategorized',
          status: article.attributes.state === 1 ? 'published' : 'draft',
          word_count: countWords(contentMarkdown),
          excerpt: htmlToMarkdown(article.attributes.introtext || '').slice(0, 150),
          url: `${this.baseUrl}/${article.attributes.alias}`,
          content_markdown: contentMarkdown,
        });
      }

      return posts;
    } catch (error) {
      return createError(
        ErrorCodes.FETCH_FAILED,
        'Failed to fetch article content',
        'Some articles may not be accessible.',
        true
      );
    }
  }
}

export function getJoomlaAuthInstructions(): object {
  return {
    requires_auth: true,
    instructions: [
      {
        step: 1,
        title: 'Log into your Joomla admin',
        description: 'Go to yoursite.com/administrator and sign in with your administrator account.',
      },
      {
        step: 2,
        title: 'Enable Web Services (if not already enabled)',
        description: 'Go to System → Global Configuration → API. Make sure "Enable Web Services" is set to "Yes". Save if you made changes.',
      },
      {
        step: 3,
        title: 'Go to API Tokens',
        description: 'Go to Users → Manage → API Tokens (or System → API Tokens in some versions).',
      },
      {
        step: 4,
        title: 'Create a new token',
        description: 'Click "New" to create a new API token. Give it a name like "Writing Style Generator".',
      },
      {
        step: 5,
        title: 'Set permissions',
        description: 'Under Token Permissions, make sure "Content" has at least "Read" access. You don\'t need write permissions.',
      },
      {
        step: 6,
        title: 'Save and copy the token',
        description: 'Click "Save & Close". The token will be shown once. Copy it immediately as you won\'t see it again.',
      },
    ],
    credential_format: {
      api_token: 'The API token you generated (a long string of letters and numbers)',
    },
  };
}
