import { createClient } from '@/lib/supabase/client';

// Mock @supabase/ssr
const mockCreateBrowserClient = jest.fn();

jest.mock('@supabase/ssr', () => ({
  createBrowserClient: (...args: unknown[]) => mockCreateBrowserClient(...args),
}));

describe('Supabase Browser Client', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_SUPABASE_URL: 'https://test-project.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key-12345',
    };
    mockCreateBrowserClient.mockReturnValue({
      auth: {},
      from: jest.fn(),
    });
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('createClient', () => {
    it('calls createBrowserClient from @supabase/ssr', () => {
      createClient();
      expect(mockCreateBrowserClient).toHaveBeenCalled();
    });

    it('passes the Supabase URL from environment variables', () => {
      createClient();
      expect(mockCreateBrowserClient).toHaveBeenCalledWith(
        'https://test-project.supabase.co',
        expect.any(String)
      );
    });

    it('passes the anon key from environment variables', () => {
      createClient();
      expect(mockCreateBrowserClient).toHaveBeenCalledWith(
        expect.any(String),
        'test-anon-key-12345'
      );
    });

    it('returns the Supabase client', () => {
      const expectedClient = { auth: {}, from: jest.fn() };
      mockCreateBrowserClient.mockReturnValue(expectedClient);

      const client = createClient();
      expect(client).toBe(expectedClient);
    });

    it('creates a new client on each call', () => {
      createClient();
      createClient();
      expect(mockCreateBrowserClient).toHaveBeenCalledTimes(2);
    });
  });

  describe('environment variables', () => {
    it('uses NEXT_PUBLIC_SUPABASE_URL', () => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://custom.supabase.co';
      createClient();
      expect(mockCreateBrowserClient).toHaveBeenCalledWith(
        'https://custom.supabase.co',
        expect.any(String)
      );
    });

    it('uses NEXT_PUBLIC_SUPABASE_ANON_KEY', () => {
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'custom-anon-key';
      createClient();
      expect(mockCreateBrowserClient).toHaveBeenCalledWith(
        expect.any(String),
        'custom-anon-key'
      );
    });
  });
});
