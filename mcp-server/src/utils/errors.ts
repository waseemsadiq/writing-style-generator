export interface MCPError {
  error: true;
  code: string;
  message: string;
  suggestion?: string;
  recoverable: boolean;
}

export const ErrorCodes = {
  CONNECTION_FAILED: 'connection_failed',
  NOT_A_BLOG: 'not_a_blog',
  UNSUPPORTED_CMS: 'unsupported_cms',
  INVALID_CREDENTIALS: 'invalid_credentials',
  INSUFFICIENT_PERMISSIONS: 'insufficient_permissions',
  API_DISABLED: 'api_disabled',
  RATE_LIMITED: 'rate_limited',
  SESSION_EXPIRED: 'session_expired',
  POST_NOT_FOUND: 'post_not_found',
  FETCH_FAILED: 'fetch_failed',
  INVALID_INPUT: 'invalid_input',
} as const;

export function createError(
  code: string,
  message: string,
  suggestion?: string,
  recoverable = true
): MCPError {
  return {
    error: true,
    code,
    message,
    suggestion,
    recoverable,
  };
}

export function connectionFailed(url: string): MCPError {
  return createError(
    ErrorCodes.CONNECTION_FAILED,
    `Could not reach ${url}. The site may be down or the URL may be incorrect.`,
    'Check the URL is correct and the site is accessible in your browser.',
    true
  );
}

export function notABlog(url: string): MCPError {
  return createError(
    ErrorCodes.NOT_A_BLOG,
    `No WordPress or Joomla installation detected at ${url}.`,
    'Make sure this is the main URL of your blog, not a specific post.',
    true
  );
}

export function unsupportedCMS(cms: string): MCPError {
  return createError(
    ErrorCodes.UNSUPPORTED_CMS,
    `Detected ${cms}, which is not currently supported.`,
    'This tool supports WordPress and Joomla 4+ only.',
    false
  );
}

export function invalidCredentials(cms: string): MCPError {
  const suggestion = cms === 'wordpress'
    ? 'Check your username and application password. Include the spaces in the password.'
    : 'Check your API token is correct and has not expired.';
  
  return createError(
    ErrorCodes.INVALID_CREDENTIALS,
    'The credentials were rejected by the site.',
    suggestion,
    true
  );
}

export function apiDisabled(cms: string): MCPError {
  const suggestion = cms === 'wordpress'
    ? 'The WordPress REST API may be disabled. Check with your hosting provider or site admin.'
    : 'Joomla Web Services API may not be enabled. Go to System → Global Configuration → API.';
  
  return createError(
    ErrorCodes.API_DISABLED,
    'The site API is not accessible.',
    suggestion,
    false
  );
}

export function sessionExpired(): MCPError {
  return createError(
    ErrorCodes.SESSION_EXPIRED,
    'Your session has expired.',
    'Please reconnect to the blog using connect_blog.',
    true
  );
}

export function invalidInput(message: string): MCPError {
  return createError(
    ErrorCodes.INVALID_INPUT,
    message,
    undefined,
    true
  );
}
