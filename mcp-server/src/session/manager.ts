import { encrypt, decrypt } from '../utils/crypto';
import { sessionExpired, MCPError } from '../utils/errors';

export interface Session {
  id: string;
  url: string;
  cms: 'wordpress' | 'joomla';
  credentials_encrypted: string | null;
  site_name: string;
  created_at: string;
  expires_at: string;
}

export interface SessionData {
  url: string;
  cms: 'wordpress' | 'joomla';
  credentials: object | null;
  site_name: string;
}

const SESSION_TTL_SECONDS = 3600; // 1 hour

export class SessionManager {
  private kv: KVNamespace;
  private encryptionSecret: string;

  constructor(kv: KVNamespace, encryptionSecret: string) {
    this.kv = kv;
    this.encryptionSecret = encryptionSecret;
  }

  async createSession(data: SessionData): Promise<string> {
    const sessionId = crypto.randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000);

    let credentialsEncrypted: string | null = null;
    if (data.credentials) {
      credentialsEncrypted = await encrypt(
        JSON.stringify(data.credentials),
        this.encryptionSecret
      );
    }

    const session: Session = {
      id: sessionId,
      url: data.url,
      cms: data.cms,
      credentials_encrypted: credentialsEncrypted,
      site_name: data.site_name,
      created_at: now.toISOString(),
      expires_at: expiresAt.toISOString(),
    };

    await this.kv.put(
      `session:${sessionId}`,
      JSON.stringify(session),
      { expirationTtl: SESSION_TTL_SECONDS }
    );

    return sessionId;
  }

  async getSession(sessionId: string): Promise<Session | MCPError> {
    const data = await this.kv.get(`session:${sessionId}`);

    if (!data) {
      return sessionExpired();
    }

    const session = JSON.parse(data) as Session;

    // Check if expired (belt and suspenders with KV TTL)
    if (new Date(session.expires_at) < new Date()) {
      await this.kv.delete(`session:${sessionId}`);
      return sessionExpired();
    }

    return session;
  }

  async getCredentials(session: Session): Promise<object | null> {
    if (!session.credentials_encrypted) {
      return null;
    }

    const decrypted = await decrypt(
      session.credentials_encrypted,
      this.encryptionSecret
    );

    return JSON.parse(decrypted);
  }

  async deleteSession(sessionId: string): Promise<void> {
    await this.kv.delete(`session:${sessionId}`);
  }

  async extendSession(sessionId: string): Promise<boolean> {
    const session = await this.getSession(sessionId);
    
    if ('error' in session) {
      return false;
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000);
    session.expires_at = expiresAt.toISOString();

    await this.kv.put(
      `session:${sessionId}`,
      JSON.stringify(session),
      { expirationTtl: SESSION_TTL_SECONDS }
    );

    return true;
  }
}
