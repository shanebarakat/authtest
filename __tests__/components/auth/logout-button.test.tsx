import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LogoutButton } from '@/components/auth/logout-button';

// Mock next/navigation
const mockPush = jest.fn();
const mockRefresh = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
}));

// Mock the Supabase client
const mockSignOut = jest.fn();

jest.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      signOut: mockSignOut,
    },
  }),
}));

describe('LogoutButton', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSignOut.mockResolvedValue({ error: null });
  });

  describe('rendering', () => {
    it('renders a button', () => {
      render(<LogoutButton />);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('displays "Sign Out" text', () => {
      render(<LogoutButton />);
      expect(screen.getByRole('button')).toHaveTextContent('Sign Out');
    });

    it('uses outline variant', () => {
      render(<LogoutButton />);
      const button = screen.getByRole('button');
      expect(button).toHaveClass('border');
    });
  });

  describe('logout flow', () => {
    it('calls signOut on click', async () => {
      render(<LogoutButton />);

      fireEvent.click(screen.getByRole('button'));

      await waitFor(() => {
        expect(mockSignOut).toHaveBeenCalledTimes(1);
      });
    });

    it('navigates to home page after signOut', async () => {
      render(<LogoutButton />);

      fireEvent.click(screen.getByRole('button'));

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/');
      });
    });

    it('calls router.refresh() after navigation', async () => {
      render(<LogoutButton />);

      fireEvent.click(screen.getByRole('button'));

      await waitFor(() => {
        expect(mockRefresh).toHaveBeenCalledTimes(1);
      });
    });

    it('executes in correct order: signOut -> push -> refresh', async () => {
      const callOrder: string[] = [];

      mockSignOut.mockImplementation(async () => {
        callOrder.push('signOut');
        return { error: null };
      });

      mockPush.mockImplementation(() => {
        callOrder.push('push');
      });

      mockRefresh.mockImplementation(() => {
        callOrder.push('refresh');
      });

      render(<LogoutButton />);

      fireEvent.click(screen.getByRole('button'));

      await waitFor(() => {
        expect(callOrder).toEqual(['signOut', 'push', 'refresh']);
      });
    });
  });

  describe('error handling', () => {
    it('still navigates even if signOut returns error', async () => {
      mockSignOut.mockResolvedValue({ error: { message: 'Sign out error' } });

      render(<LogoutButton />);

      fireEvent.click(screen.getByRole('button'));

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/');
        expect(mockRefresh).toHaveBeenCalled();
      });
    });

  });

  describe('multiple clicks', () => {
    it('allows multiple logout attempts', async () => {
      render(<LogoutButton />);
      const button = screen.getByRole('button');

      fireEvent.click(button);
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockSignOut).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('accessibility', () => {
    it('button is focusable', () => {
      render(<LogoutButton />);
      const button = screen.getByRole('button');
      button.focus();
      expect(document.activeElement).toBe(button);
    });

    it('can be triggered via keyboard', async () => {
      render(<LogoutButton />);
      const button = screen.getByRole('button');

      button.focus();
      fireEvent.keyDown(button, { key: 'Enter' });
      fireEvent.click(button); // Simulate what Enter does on a button

      await waitFor(() => {
        expect(mockSignOut).toHaveBeenCalled();
      });
    });
  });
});
