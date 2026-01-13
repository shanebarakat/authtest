/**
 * Middleware tests for authentication flow
 *
 * Tests the updateSession function which handles:
 * - Session refresh via Supabase
 * - Protected route access control
 * - Authenticated user redirection from auth pages
 */

// Mock next/server before any imports
const mockNextResponseNext = jest.fn();
const mockNextResponseRedirect = jest.fn();

jest.mock('next/server', () => ({
  NextResponse: {
    next: (...args: unknown[]) => mockNextResponseNext(...args),
    redirect: (...args: unknown[]) => mockNextResponseRedirect(...args),
  },
}));

// Mock createServerClient before any imports
const mockGetUser = jest.fn();
const mockCreateServerClient = jest.fn();

jest.mock('@supabase/ssr', () => ({
  createServerClient: (...args: unknown[]) => mockCreateServerClient(...args),
}));

// Import after mocking
import { updateSession } from '@/lib/supabase/middleware';

describe('updateSession middleware', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_SUPABASE_URL: 'https://test.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key',
    };

    // Default mock implementation
    mockCreateServerClient.mockReturnValue({
      auth: {
        getUser: mockGetUser,
      },
    });
    mockGetUser.mockResolvedValue({ data: { user: null }, error: null });

    // Mock NextResponse.next() to return a response-like object
    mockNextResponseNext.mockImplementation(({ request }) => ({
      cookies: {
        set: jest.fn(),
      },
      headers: new Map(),
      status: 200,
      request,
    }));

    // Mock NextResponse.redirect() to return a redirect response
    mockNextResponseRedirect.mockImplementation((url: URL) => ({
      cookies: {
        set: jest.fn(),
      },
      headers: new Map([['location', url.toString()]]),
      status: 307,
    }));
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  // Helper to create mock NextRequest
  function createMockRequest(pathname: string, cookies: Record<string, string> = {}) {
    const url = new URL(`http://localhost:3000${pathname}`);
    const cookieEntries = Object.entries(cookies).map(([name, value]) => ({ name, value }));

    return {
      cookies: {
        getAll: jest.fn().mockReturnValue(cookieEntries),
        set: jest.fn(),
      },
      nextUrl: {
        pathname,
        clone: jest.fn().mockReturnValue(url),
      },
      url: url.toString(),
    };
  }

  describe('Supabase client creation', () => {
    it('creates server client with environment variables', async () => {
      const request = createMockRequest('/');
      await updateSession(request as any);

      expect(mockCreateServerClient).toHaveBeenCalledWith(
        'https://test.supabase.co',
        'test-anon-key',
        expect.any(Object)
      );
    });

    it('provides cookie handlers to client', async () => {
      const request = createMockRequest('/');
      await updateSession(request as any);

      const config = mockCreateServerClient.mock.calls[0][2];
      expect(config.cookies).toBeDefined();
      expect(config.cookies.getAll).toBeInstanceOf(Function);
      expect(config.cookies.setAll).toBeInstanceOf(Function);
    });

    it('calls getUser to check authentication', async () => {
      const request = createMockRequest('/');
      await updateSession(request as any);

      expect(mockGetUser).toHaveBeenCalled();
    });
  });

  describe('protected routes - unauthenticated user', () => {
    beforeEach(() => {
      mockGetUser.mockResolvedValue({ data: { user: null }, error: null });
    });

    it('redirects unauthenticated users from /dashboard to /login', async () => {
      const request = createMockRequest('/dashboard');
      await updateSession(request as any);

      expect(mockNextResponseRedirect).toHaveBeenCalled();
      const redirectUrl = mockNextResponseRedirect.mock.calls[0][0];
      expect(redirectUrl.pathname).toBe('/login');
    });

    it('redirects unauthenticated users from /dashboard/settings to /login', async () => {
      const request = createMockRequest('/dashboard/settings');
      await updateSession(request as any);

      expect(mockNextResponseRedirect).toHaveBeenCalled();
    });
  });

  describe('protected routes - authenticated user', () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
    };

    beforeEach(() => {
      mockGetUser.mockResolvedValue({ data: { user: mockUser }, error: null });
    });

    it('allows authenticated users to access /dashboard', async () => {
      const request = createMockRequest('/dashboard');
      await updateSession(request as any);

      // Should call next(), not redirect()
      expect(mockNextResponseRedirect).not.toHaveBeenCalled();
    });
  });

  describe('auth pages - authenticated user', () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com',
    };

    beforeEach(() => {
      mockGetUser.mockResolvedValue({ data: { user: mockUser }, error: null });
    });

    it('redirects authenticated users from /login to /dashboard', async () => {
      const request = createMockRequest('/login');
      await updateSession(request as any);

      expect(mockNextResponseRedirect).toHaveBeenCalled();
      const redirectUrl = mockNextResponseRedirect.mock.calls[0][0];
      expect(redirectUrl.pathname).toBe('/dashboard');
    });

    it('redirects authenticated users from /signup to /dashboard', async () => {
      const request = createMockRequest('/signup');
      await updateSession(request as any);

      expect(mockNextResponseRedirect).toHaveBeenCalled();
      const redirectUrl = mockNextResponseRedirect.mock.calls[0][0];
      expect(redirectUrl.pathname).toBe('/dashboard');
    });
  });

  describe('auth pages - unauthenticated user', () => {
    beforeEach(() => {
      mockGetUser.mockResolvedValue({ data: { user: null }, error: null });
    });

    it('allows unauthenticated users to access /login', async () => {
      const request = createMockRequest('/login');
      await updateSession(request as any);

      // For /login with no user, should not redirect to /dashboard
      const redirectCalls = mockNextResponseRedirect.mock.calls;
      const hasRedirectToDashboard = redirectCalls.some(
        (call) => call[0]?.pathname === '/dashboard'
      );
      expect(hasRedirectToDashboard).toBe(false);
    });

    it('allows unauthenticated users to access /signup', async () => {
      const request = createMockRequest('/signup');
      await updateSession(request as any);

      const redirectCalls = mockNextResponseRedirect.mock.calls;
      const hasRedirectToDashboard = redirectCalls.some(
        (call) => call[0]?.pathname === '/dashboard'
      );
      expect(hasRedirectToDashboard).toBe(false);
    });
  });

  describe('public routes', () => {
    it('allows access to home page for unauthenticated users', async () => {
      mockGetUser.mockResolvedValue({ data: { user: null }, error: null });
      const request = createMockRequest('/');
      await updateSession(request as any);

      // Should not redirect
      expect(mockNextResponseRedirect).not.toHaveBeenCalled();
    });

    it('allows access to home page for authenticated users', async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: 'user-123' } },
        error: null,
      });
      const request = createMockRequest('/');
      await updateSession(request as any);

      // Should not redirect
      expect(mockNextResponseRedirect).not.toHaveBeenCalled();
    });
  });

  describe('cookie handling', () => {
    it('reads cookies from request', async () => {
      const request = createMockRequest('/', {
        'sb-access-token': 'test-token',
      });
      await updateSession(request as any);

      const config = mockCreateServerClient.mock.calls[0][2];
      const cookies = config.cookies.getAll();
      expect(cookies).toEqual([{ name: 'sb-access-token', value: 'test-token' }]);
    });
  });
});
