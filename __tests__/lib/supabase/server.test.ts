/**
 * Server-side Supabase client tests
 *
 * Note: These tests mock the Next.js cookies() function and @supabase/ssr
 * to verify the server client creation logic.
 */

// Mock @supabase/ssr
const mockCreateServerClient = jest.fn();

jest.mock('@supabase/ssr', () => ({
  createServerClient: (...args: unknown[]) => mockCreateServerClient(...args),
}));

// Create cookie store mock that we can reference
const mockGetAll = jest.fn();
const mockSet = jest.fn();

jest.mock('next/headers', () => ({
  cookies: jest.fn().mockImplementation(() =>
    Promise.resolve({
      getAll: mockGetAll,
      set: mockSet,
    })
  ),
}));

// Import after mocking
import { createClient } from '@/lib/supabase/server';

describe('Supabase Server Client', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_SUPABASE_URL: 'https://test-project.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key-12345',
    };
    mockCreateServerClient.mockReturnValue({
      auth: { getUser: jest.fn() },
      from: jest.fn(),
    });
    mockGetAll.mockReturnValue([]);
    mockSet.mockReturnValue(undefined);
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('createClient', () => {
    it('calls createServerClient from @supabase/ssr', async () => {
      await createClient();
      expect(mockCreateServerClient).toHaveBeenCalled();
    });

    it('passes the Supabase URL from environment variables', async () => {
      await createClient();
      expect(mockCreateServerClient).toHaveBeenCalledWith(
        'https://test-project.supabase.co',
        expect.any(String),
        expect.any(Object)
      );
    });

    it('passes the anon key from environment variables', async () => {
      await createClient();
      expect(mockCreateServerClient).toHaveBeenCalledWith(
        expect.any(String),
        'test-anon-key-12345',
        expect.any(Object)
      );
    });

    it('returns the Supabase client', async () => {
      const expectedClient = { auth: { getUser: jest.fn() }, from: jest.fn() };
      mockCreateServerClient.mockReturnValue(expectedClient);

      const client = await createClient();
      expect(client).toBe(expectedClient);
    });

    it('provides cookies configuration object', async () => {
      await createClient();
      expect(mockCreateServerClient).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        expect.objectContaining({
          cookies: expect.objectContaining({
            getAll: expect.any(Function),
            setAll: expect.any(Function),
          }),
        })
      );
    });
  });

  describe('cookie handlers', () => {
    it('getAll returns cookies from the cookie store', async () => {
      const mockCookies = [
        { name: 'session', value: 'abc123' },
        { name: 'token', value: 'xyz789' },
      ];
      mockGetAll.mockReturnValue(mockCookies);

      await createClient();

      // Get the cookies config that was passed
      const cookiesConfig = mockCreateServerClient.mock.calls[0][2].cookies;
      const result = cookiesConfig.getAll();

      expect(result).toEqual(mockCookies);
    });

    it('setAll sets each cookie in the cookie store', async () => {
      await createClient();

      // Get the cookies config that was passed
      const cookiesConfig = mockCreateServerClient.mock.calls[0][2].cookies;

      const cookiesToSet = [
        { name: 'session', value: 'abc123', options: { path: '/' } },
        { name: 'token', value: 'xyz789', options: { httpOnly: true } },
      ];

      cookiesConfig.setAll(cookiesToSet);

      expect(mockSet).toHaveBeenCalledTimes(2);
      expect(mockSet).toHaveBeenCalledWith('session', 'abc123', { path: '/' });
      expect(mockSet).toHaveBeenCalledWith('token', 'xyz789', { httpOnly: true });
    });

    it('setAll handles errors silently (Server Component context)', async () => {
      mockSet.mockImplementation(() => {
        throw new Error('Cannot set cookies in Server Component');
      });

      await createClient();

      const cookiesConfig = mockCreateServerClient.mock.calls[0][2].cookies;

      // Should not throw
      expect(() => {
        cookiesConfig.setAll([{ name: 'test', value: 'value', options: {} }]);
      }).not.toThrow();
    });
  });

  describe('environment variables', () => {
    it('uses NEXT_PUBLIC_SUPABASE_URL', async () => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://custom.supabase.co';
      await createClient();
      expect(mockCreateServerClient).toHaveBeenCalledWith(
        'https://custom.supabase.co',
        expect.any(String),
        expect.any(Object)
      );
    });

    it('uses NEXT_PUBLIC_SUPABASE_ANON_KEY', async () => {
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'custom-anon-key';
      await createClient();
      expect(mockCreateServerClient).toHaveBeenCalledWith(
        expect.any(String),
        'custom-anon-key',
        expect.any(Object)
      );
    });
  });

  describe('async behavior', () => {
    it('createClient is async and returns a promise', () => {
      const result = createClient();
      expect(result).toBeInstanceOf(Promise);
    });

    it('awaits cookies() before creating client', async () => {
      const { cookies } = await import('next/headers');
      await createClient();
      expect(cookies).toHaveBeenCalled();
    });
  });
});
