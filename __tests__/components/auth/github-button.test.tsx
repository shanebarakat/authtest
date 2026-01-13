import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GitHubButton } from '@/components/auth/github-button';

// Mock the Supabase client
const mockSignInWithOAuth = jest.fn();

jest.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      signInWithOAuth: mockSignInWithOAuth,
    },
  }),
}));

describe('GitHubButton', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSignInWithOAuth.mockResolvedValue({ data: {}, error: null });
  });

  describe('rendering', () => {
    it('renders a button', () => {
      render(<GitHubButton />);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('displays "Continue with GitHub" text', () => {
      render(<GitHubButton />);
      expect(screen.getByRole('button')).toHaveTextContent('Continue with GitHub');
    });

    it('renders the GitHub SVG icon', () => {
      render(<GitHubButton />);
      const svg = document.querySelector('svg');
      expect(svg).toBeInTheDocument();
      expect(svg).toHaveAttribute('aria-hidden', 'true');
    });

    it('renders with outline variant', () => {
      render(<GitHubButton />);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('border');
    });

    it('has full width styling', () => {
      render(<GitHubButton />);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('w-full');
    });

    it('has flex layout with gap for icon', () => {
      render(<GitHubButton />);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('flex', 'items-center', 'gap-3');
    });

    it('has type="button"', () => {
      render(<GitHubButton />);
      expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
    });
  });

  describe('OAuth flow', () => {
    it('calls signInWithOAuth on click', async () => {
      render(<GitHubButton />);

      fireEvent.click(screen.getByRole('button'));

      await waitFor(() => {
        expect(mockSignInWithOAuth).toHaveBeenCalledTimes(1);
      });
    });

    it('calls signInWithOAuth with github provider', async () => {
      render(<GitHubButton />);

      fireEvent.click(screen.getByRole('button'));

      await waitFor(() => {
        expect(mockSignInWithOAuth).toHaveBeenCalledWith(
          expect.objectContaining({
            provider: 'github',
          })
        );
      });
    });

    it('includes redirectTo option with callback URL', async () => {
      render(<GitHubButton />);

      fireEvent.click(screen.getByRole('button'));

      await waitFor(() => {
        expect(mockSignInWithOAuth).toHaveBeenCalledWith(
          expect.objectContaining({
            options: expect.objectContaining({
              redirectTo: expect.stringContaining('/callback'),
            }),
          })
        );
      });
    });

    it('uses window.location.origin for redirect URL', async () => {
      render(<GitHubButton />);

      fireEvent.click(screen.getByRole('button'));

      await waitFor(() => {
        expect(mockSignInWithOAuth).toHaveBeenCalledWith(
          expect.objectContaining({
            options: {
              redirectTo: `${window.location.origin}/callback`,
            },
          })
        );
      });
    });
  });

  describe('error handling', () => {
    it('handles OAuth errors gracefully', async () => {
      mockSignInWithOAuth.mockResolvedValue({
        data: null,
        error: { message: 'OAuth error' },
      });

      render(<GitHubButton />);

      // Should not throw
      fireEvent.click(screen.getByRole('button'));

      await waitFor(() => {
        expect(mockSignInWithOAuth).toHaveBeenCalled();
      });
    });

  });

  describe('multiple clicks', () => {
    it('allows multiple sign-in attempts', async () => {
      render(<GitHubButton />);
      const button = screen.getByRole('button');

      fireEvent.click(button);
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockSignInWithOAuth).toHaveBeenCalledTimes(2);
      });
    });
  });
});
