import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { Input } from '@/components/ui/input';

describe('Input', () => {
  describe('rendering', () => {
    it('renders an input element', () => {
      render(<Input />);
      expect(screen.getByRole('textbox')).toBeInTheDocument();
    });

    it('has correct displayName', () => {
      expect(Input.displayName).toBe('Input');
    });

    it('renders without label by default', () => {
      render(<Input />);
      expect(screen.queryByRole('label')).not.toBeInTheDocument();
    });
  });

  describe('label', () => {
    it('renders label when provided', () => {
      render(<Input label="Email" id="email" />);
      expect(screen.getByText('Email')).toBeInTheDocument();
    });

    it('associates label with input via htmlFor', () => {
      render(<Input label="Email" id="email-input" />);
      const label = screen.getByText('Email');
      expect(label).toHaveAttribute('for', 'email-input');
    });

    it('applies label styling', () => {
      render(<Input label="Email" id="email" />);
      const label = screen.getByText('Email');
      expect(label).toHaveClass('block', 'text-sm', 'font-medium', 'text-gray-300', 'mb-1');
    });

    it('does not render label when not provided', () => {
      const { container } = render(<Input id="email" />);
      expect(container.querySelector('label')).not.toBeInTheDocument();
    });
  });

  describe('error handling', () => {
    it('renders error message when provided', () => {
      render(<Input error="This field is required" />);
      expect(screen.getByText('This field is required')).toBeInTheDocument();
    });

    it('applies error styling to error message', () => {
      render(<Input error="Error message" />);
      const errorText = screen.getByText('Error message');
      expect(errorText).toHaveClass('mt-1', 'text-sm', 'text-red-500');
    });

    it('applies error border to input when error exists', () => {
      render(<Input error="Error" />);
      expect(screen.getByRole('textbox')).toHaveClass('border-red-500');
    });

    it('does not apply error border when no error', () => {
      render(<Input />);
      expect(screen.getByRole('textbox')).not.toHaveClass('border-red-500');
    });

    it('does not render error paragraph when no error', () => {
      const { container } = render(<Input />);
      const errorParagraphs = container.querySelectorAll('p.text-red-500');
      expect(errorParagraphs.length).toBe(0);
    });
  });

  describe('styling', () => {
    it('applies base input styles', () => {
      render(<Input />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass(
        'w-full',
        'px-4',
        'py-2',
        'bg-gray-800',
        'border',
        'border-gray-700',
        'rounded-lg',
        'text-white'
      );
    });

    it('applies placeholder styling', () => {
      render(<Input placeholder="Enter email" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('placeholder-gray-500');
    });

    it('applies focus styles', () => {
      render(<Input />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('focus:outline-none', 'focus:ring-2', 'focus:ring-white', 'focus:border-transparent');
    });

    it('merges custom className', () => {
      render(<Input className="custom-class" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('custom-class', 'w-full');
    });

    it('wrapper has full width', () => {
      const { container } = render(<Input />);
      const wrapper = container.firstChild;
      expect(wrapper).toHaveClass('w-full');
    });
  });

  describe('props passthrough', () => {
    it('passes placeholder', () => {
      render(<Input placeholder="Enter your email" />);
      expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument();
    });

    it('passes type', () => {
      const { container } = render(<Input type="password" />);
      const input = container.querySelector('input[type="password"]');
      expect(input).toBeInTheDocument();
    });

    it('passes id', () => {
      render(<Input id="my-input" />);
      expect(screen.getByRole('textbox')).toHaveAttribute('id', 'my-input');
    });

    it('passes name', () => {
      render(<Input name="email" />);
      expect(screen.getByRole('textbox')).toHaveAttribute('name', 'email');
    });

    it('passes disabled', () => {
      render(<Input disabled />);
      expect(screen.getByRole('textbox')).toBeDisabled();
    });

    it('passes required', () => {
      render(<Input required />);
      expect(screen.getByRole('textbox')).toBeRequired();
    });

    it('passes readOnly', () => {
      render(<Input readOnly />);
      expect(screen.getByRole('textbox')).toHaveAttribute('readonly');
    });

    it('passes autoComplete', () => {
      render(<Input autoComplete="email" />);
      expect(screen.getByRole('textbox')).toHaveAttribute('autocomplete', 'email');
    });

    it('passes aria-label', () => {
      render(<Input aria-label="Email address" />);
      expect(screen.getByRole('textbox')).toHaveAttribute('aria-label', 'Email address');
    });

    it('passes data attributes', () => {
      render(<Input data-testid="custom-input" />);
      expect(screen.getByTestId('custom-input')).toBeInTheDocument();
    });
  });

  describe('forwardRef', () => {
    it('forwards ref to input element', () => {
      const ref = createRef<HTMLInputElement>();
      render(<Input ref={ref} />);
      expect(ref.current).toBeInstanceOf(HTMLInputElement);
    });

    it('allows ref to access input value', async () => {
      const ref = createRef<HTMLInputElement>();
      render(<Input ref={ref} />);

      await userEvent.type(screen.getByRole('textbox'), 'test@email.com');
      expect(ref.current?.value).toBe('test@email.com');
    });

    it('allows ref to call focus', () => {
      const ref = createRef<HTMLInputElement>();
      render(<Input ref={ref} />);

      ref.current?.focus();
      expect(document.activeElement).toBe(ref.current);
    });
  });

  describe('event handling', () => {
    it('handles onChange events', async () => {
      const handleChange = jest.fn();
      render(<Input onChange={handleChange} />);

      await userEvent.type(screen.getByRole('textbox'), 'a');
      expect(handleChange).toHaveBeenCalled();
    });

    it('handles onBlur events', () => {
      const handleBlur = jest.fn();
      render(<Input onBlur={handleBlur} />);

      const input = screen.getByRole('textbox');
      fireEvent.blur(input);
      expect(handleBlur).toHaveBeenCalled();
    });

    it('handles onFocus events', () => {
      const handleFocus = jest.fn();
      render(<Input onFocus={handleFocus} />);

      const input = screen.getByRole('textbox');
      fireEvent.focus(input);
      expect(handleFocus).toHaveBeenCalled();
    });

    it('handles onKeyDown events', () => {
      const handleKeyDown = jest.fn();
      render(<Input onKeyDown={handleKeyDown} />);

      const input = screen.getByRole('textbox');
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(handleKeyDown).toHaveBeenCalled();
    });
  });

  describe('complete input with label and error', () => {
    it('renders complete input with all features', () => {
      render(
        <Input
          label="Email Address"
          id="email"
          error="Please enter a valid email"
          placeholder="you@example.com"
        />
      );

      expect(screen.getByText('Email Address')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument();
      expect(screen.getByText('Please enter a valid email')).toBeInTheDocument();
      expect(screen.getByRole('textbox')).toHaveClass('border-red-500');
    });
  });
});
