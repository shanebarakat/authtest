/**
 * OAuth Callback Route Tests
 *
 * Tests the GET handler in app/(auth)/callback/route.ts
 * which handles OAuth callback from GitHub.
 */

// Mock NextResponse before any imports
const mockRedirect = jest.fn();

jest.mock('next/server', () => ({
  NextResponse: {
    redirect: (url: URL) => {
      mockRedirect(url);
      return {
        status: 307,
        headers: {
          get: (key: string) => (key === 'location' ? url.toString() : null),
        },
      };
    },
  },
}));

// Create mock before jest.mock
const mockExchangeCodeForSession = jest.fn();

jest.mock('@/lib/supabase/server', () => ({
  createClient: jest.fn().mockImplementation(() =>
    Promise.resolve({
      auth: {
        exchangeCodeForSession: mockExchangeCodeForSession,
      },
    })
  ),
}));

// Import after mocking
import { GET } from '@/app/(auth)/callback/route';

// Helper to create a mock Request-like object
function createMockRequest(url: string, headers: Record<string, string> = {}) {
  return {
    url,
    headers: {
      get: (key: string) => headers[key] || null,
    },
  };
}

describe('OAuth Callback Route', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      NODE_ENV: 'development',
    };
    mockExchangeCodeForSession.mockResolvedValue({ error: null });
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('successful authentication', () => {
    it('exchanges code for session when code is present', async () => {
      const request = createMockRequest('http://localhost:3000/callback?code=auth-code-123');

      await GET(request as any);

      expect(mockExchangeCodeForSession).toHaveBeenCalledWith('auth-code-123');
    });

    it('redirects to /dashboard by default after successful auth', async () => {
      const request = createMockRequest('http://localhost:3000/callback?code=auth-code-123');

      await GET(request as any);

      expect(mockRedirect).toHaveBeenCalled();
      const redirectUrl = mockRedirect.mock.calls[0][0];
      expect(redirectUrl.toString()).toBe('http://localhost:3000/dashboard');
    });

    it('redirects to custom "next" path when provided', async () => {
      const request = createMockRequest('http://localhost:3000/callback?code=auth-code-123&next=/profile');

      await GET(request as any);

      expect(mockRedirect).toHaveBeenCalled();
      const redirectUrl = mockRedirect.mock.calls[0][0];
      expect(redirectUrl.toString()).toBe('http://localhost:3000/profile');
    });

    it('uses origin URL in development environment', async () => {
      process.env.NODE_ENV = 'development';
      const request = createMockRequest('http://localhost:3000/callback?code=auth-code-123');

      await GET(request as any);

      expect(mockRedirect).toHaveBeenCalled();
      const redirectUrl = mockRedirect.mock.calls[0][0];
      expect(redirectUrl.toString()).toContain('http://localhost:3000');
    });
  });

  describe('production environment', () => {
    beforeEach(() => {
      process.env.NODE_ENV = 'production';
    });

    it('uses origin URL when no forwarded host', async () => {
      const request = createMockRequest('https://myapp.com/callback?code=auth-code-123');

      await GET(request as any);

      expect(mockRedirect).toHaveBeenCalled();
      const redirectUrl = mockRedirect.mock.calls[0][0];
      expect(redirectUrl.toString()).toBe('https://myapp.com/dashboard');
    });

    it('uses x-forwarded-host when present in production', async () => {
      const request = createMockRequest('http://localhost:3000/callback?code=auth-code-123', {
        'x-forwarded-host': 'myapp.vercel.app',
      });

      await GET(request as any);

      expect(mockRedirect).toHaveBeenCalled();
      const redirectUrl = mockRedirect.mock.calls[0][0];
      expect(redirectUrl.toString()).toBe('https://myapp.vercel.app/dashboard');
    });
  });

  describe('error handling', () => {
    it('redirects to /login with error when no code is provided', async () => {
      const request = createMockRequest('http://localhost:3000/callback');

      await GET(request as any);

      expect(mockRedirect).toHaveBeenCalled();
      const redirectUrl = mockRedirect.mock.calls[0][0];
      expect(redirectUrl.toString()).toBe('http://localhost:3000/login?error=auth_callback_error');
    });

    it('redirects to /login with error when code exchange fails', async () => {
      mockExchangeCodeForSession.mockResolvedValue({
        error: { message: 'Invalid code' },
      });

      const request = createMockRequest('http://localhost:3000/callback?code=invalid-code');

      await GET(request as any);

      expect(mockRedirect).toHaveBeenCalled();
      const redirectUrl = mockRedirect.mock.calls[0][0];
      expect(redirectUrl.toString()).toBe('http://localhost:3000/login?error=auth_callback_error');
    });
  });

  describe('query parameter handling', () => {
    it('extracts code from query parameters', async () => {
      const request = createMockRequest('http://localhost:3000/callback?code=test-code-456');

      await GET(request as any);

      expect(mockExchangeCodeForSession).toHaveBeenCalledWith('test-code-456');
    });

    it('extracts next parameter when provided', async () => {
      const request = createMockRequest('http://localhost:3000/callback?code=auth-code&next=/settings');

      await GET(request as any);

      const redirectUrl = mockRedirect.mock.calls[0][0];
      expect(redirectUrl.toString()).toContain('/settings');
    });

    it('defaults next to /dashboard when not provided', async () => {
      const request = createMockRequest('http://localhost:3000/callback?code=auth-code');

      await GET(request as any);

      const redirectUrl = mockRedirect.mock.calls[0][0];
      expect(redirectUrl.toString()).toContain('/dashboard');
    });

    it('handles empty code parameter', async () => {
      const request = createMockRequest('http://localhost:3000/callback?code=');

      await GET(request as any);

      const redirectUrl = mockRedirect.mock.calls[0][0];
      expect(redirectUrl.toString()).toContain('/login');
    });
  });

  describe('URL construction', () => {
    it('preserves path from next parameter', async () => {
      const request = createMockRequest('http://localhost:3000/callback?code=auth-code&next=/user/profile');

      await GET(request as any);

      const redirectUrl = mockRedirect.mock.calls[0][0];
      expect(redirectUrl.toString()).toBe('http://localhost:3000/user/profile');
    });
  });

  describe('security considerations', () => {
    it('only processes code exchange, does not expose tokens', async () => {
      const mockSession = { access_token: 'secret', refresh_token: 'also-secret' };
      mockExchangeCodeForSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      const request = createMockRequest('http://localhost:3000/callback?code=auth-code');
      await GET(request as any);

      const redirectUrl = mockRedirect.mock.calls[0][0];
      expect(redirectUrl.toString()).not.toContain('secret');
      expect(redirectUrl.toString()).not.toContain('access_token');
    });
  });
});
