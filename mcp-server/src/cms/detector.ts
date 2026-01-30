import { connectionFailed, notABlog, MCPError } from '../utils/errors';

export interface CMSDetectionResult {
  cms: 'wordpress' | 'joomla' | 'unknown';
  version: string | null;
  api_available: boolean;
  public_access: boolean;
  detection_method: 'rest_api' | 'meta_tag' | 'generator_header' | 'none';
}

export async function detectCMS(url: string): Promise<CMSDetectionResult | MCPError> {
  // Normalise URL
  let baseUrl = url.trim();
  if (!baseUrl.startsWith('http://') && !baseUrl.startsWith('https://')) {
    baseUrl = 'https://' + baseUrl;
  }
  baseUrl = baseUrl.replace(/\/+$/, '');

  // Try WordPress detection first
  const wpResult = await detectWordPress(baseUrl);
  if (wpResult.cms === 'wordpress') {
    return wpResult;
  }

  // Try Joomla detection
  const joomlaResult = await detectJoomla(baseUrl);
  if (joomlaResult.cms === 'joomla') {
    return joomlaResult;
  }

  // Check if site is reachable at all
  try {
    const response = await fetch(baseUrl, {
      method: 'GET',
      headers: { 'User-Agent': 'WritingStyleGenerator/1.0' },
    });
    
    if (!response.ok) {
      return connectionFailed(baseUrl);
    }

    // Site reachable but no CMS detected
    return notABlog(baseUrl);
  } catch (error) {
    return connectionFailed(baseUrl);
  }
}

async function detectWordPress(baseUrl: string): Promise<CMSDetectionResult> {
  const result: CMSDetectionResult = {
    cms: 'unknown',
    version: null,
    api_available: false,
    public_access: false,
    detection_method: 'none',
  };

  // Method 1: Check REST API endpoint
  try {
    const apiResponse = await fetch(`${baseUrl}/wp-json/wp/v2/posts?per_page=1`, {
      method: 'GET',
      headers: { 'User-Agent': 'WritingStyleGenerator/1.0' },
    });

    // Verify response is JSON (some sites return HTML from any path)
    const contentType = apiResponse.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');

    if (apiResponse.ok && isJson) {
      result.cms = 'wordpress';
      result.api_available = true;
      result.public_access = true;
      result.detection_method = 'rest_api';
      return result;
    }

    // API exists but returned error (might need auth)
    if ((apiResponse.status === 401 || apiResponse.status === 403) && isJson) {
      result.cms = 'wordpress';
      result.api_available = true;
      result.public_access = false;
      result.detection_method = 'rest_api';
      return result;
    }
  } catch {
    // REST API not available, try other methods
  }

  // Method 2: Check HTML for generator meta tag
  try {
    const htmlResponse = await fetch(baseUrl, {
      method: 'GET',
      headers: { 'User-Agent': 'WritingStyleGenerator/1.0' },
    });

    if (htmlResponse.ok) {
      const html = await htmlResponse.text();

      // Check for WordPress generator tag
      const wpGeneratorMatch = html.match(/<meta[^>]*name=["']generator["'][^>]*content=["']WordPress\s*([\d.]*)/i);
      if (wpGeneratorMatch) {
        result.cms = 'wordpress';
        result.version = wpGeneratorMatch[1] || null;
        result.detection_method = 'meta_tag';

        // Check if API is available
        try {
          const apiCheck = await fetch(`${baseUrl}/wp-json/`, {
            headers: { 'User-Agent': 'WritingStyleGenerator/1.0' },
          });
          result.api_available = apiCheck.ok;
        } catch {
          result.api_available = false;
        }

        return result;
      }

      // Check for wp-content or wp-includes paths
      if (html.includes('/wp-content/') || html.includes('/wp-includes/')) {
        result.cms = 'wordpress';
        result.detection_method = 'meta_tag';
        return result;
      }
    }
  } catch {
    // HTML fetch failed
  }

  return result;
}

async function detectJoomla(baseUrl: string): Promise<CMSDetectionResult> {
  const result: CMSDetectionResult = {
    cms: 'unknown',
    version: null,
    api_available: false,
    public_access: false,
    detection_method: 'none',
  };

  // Method 1: Check Joomla 4+ API endpoint
  try {
    const apiResponse = await fetch(`${baseUrl}/api/index.php/v1/content/articles?page[limit]=1`, {
      method: 'GET',
      headers: { 'User-Agent': 'WritingStyleGenerator/1.0' },
    });

    // Verify response is JSON (Joomla 3.x returns HTML from this path)
    const contentType = apiResponse.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json') || contentType.includes('application/vnd.api+json');

    if (apiResponse.ok && isJson) {
      result.cms = 'joomla';
      result.api_available = true;
      result.public_access = true;
      result.detection_method = 'rest_api';
      return result;
    }

    // API exists but needs auth (401/403 with JSON content-type)
    if ((apiResponse.status === 401 || apiResponse.status === 403) && isJson) {
      result.cms = 'joomla';
      result.api_available = true;
      result.public_access = false;
      result.detection_method = 'rest_api';
      return result;
    }
  } catch {
    // API not available
  }

  // Method 2: Check HTML for Joomla indicators
  try {
    const htmlResponse = await fetch(baseUrl, {
      method: 'GET',
      headers: { 'User-Agent': 'WritingStyleGenerator/1.0' },
    });

    if (htmlResponse.ok) {
      const html = await htmlResponse.text();

      // Check for Joomla generator tag
      const joomlaGeneratorMatch = html.match(/<meta[^>]*name=["']generator["'][^>]*content=["']Joomla![^"']*([\d.]*)/i);
      if (joomlaGeneratorMatch) {
        result.cms = 'joomla';
        result.version = joomlaGeneratorMatch[1] || null;
        result.detection_method = 'meta_tag';

        // Check version for API support (4.0+)
        if (result.version) {
          const majorVersion = parseInt(result.version.split('.')[0], 10);
          if (majorVersion >= 4) {
            try {
              const apiCheck = await fetch(`${baseUrl}/api/index.php/v1/`, {
                headers: { 'User-Agent': 'WritingStyleGenerator/1.0' },
              });
              result.api_available = apiCheck.status !== 404;
            } catch {
              result.api_available = false;
            }
          }
        }

        return result;
      }

      // Check for /administrator/ path or Joomla-specific paths
      if (html.includes('/administrator/') || html.includes('/media/jui/')) {
        result.cms = 'joomla';
        result.detection_method = 'meta_tag';
        return result;
      }
    }
  } catch {
    // HTML fetch failed
  }

  return result;
}
