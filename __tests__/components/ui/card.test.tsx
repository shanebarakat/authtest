import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

describe('Card', () => {
  describe('rendering', () => {
    it('renders children correctly', () => {
      render(<Card>Card content</Card>);
      expect(screen.getByText('Card content')).toBeInTheDocument();
    });

    it('renders as a div element', () => {
      render(<Card data-testid="card">Content</Card>);
      const card = screen.getByTestId('card');
      expect(card.tagName).toBe('DIV');
    });

    it('has correct displayName', () => {
      expect(Card.displayName).toBe('Card');
    });
  });

  describe('styling', () => {
    it('applies default card styles', () => {
      render(<Card data-testid="card">Content</Card>);
      const card = screen.getByTestId('card');
      expect(card).toHaveClass('bg-gray-900', 'border', 'border-gray-800', 'rounded-xl', 'p-6');
    });

    it('merges custom className with default styles', () => {
      render(<Card className="custom-class" data-testid="card">Content</Card>);
      const card = screen.getByTestId('card');
      expect(card).toHaveClass('custom-class', 'bg-gray-900');
    });

    it('handles empty className', () => {
      render(<Card className="" data-testid="card">Content</Card>);
      const card = screen.getByTestId('card');
      expect(card).toHaveClass('bg-gray-900');
    });
  });

  describe('forwardRef', () => {
    it('forwards ref to div element', () => {
      const ref = createRef<HTMLDivElement>();
      render(<Card ref={ref}>Content</Card>);
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });

  describe('props passthrough', () => {
    it('passes data attributes', () => {
      render(<Card data-testid="my-card">Content</Card>);
      expect(screen.getByTestId('my-card')).toBeInTheDocument();
    });

    it('passes role attribute', () => {
      render(<Card role="region" data-testid="card">Content</Card>);
      expect(screen.getByRole('region')).toBeInTheDocument();
    });
  });
});

describe('CardHeader', () => {
  describe('rendering', () => {
    it('renders children correctly', () => {
      render(<CardHeader>Header content</CardHeader>);
      expect(screen.getByText('Header content')).toBeInTheDocument();
    });

    it('has correct displayName', () => {
      expect(CardHeader.displayName).toBe('CardHeader');
    });
  });

  describe('styling', () => {
    it('applies margin-bottom spacing', () => {
      render(<CardHeader data-testid="header">Content</CardHeader>);
      expect(screen.getByTestId('header')).toHaveClass('mb-6');
    });

    it('merges custom className', () => {
      render(<CardHeader className="extra-class" data-testid="header">Content</CardHeader>);
      const header = screen.getByTestId('header');
      expect(header).toHaveClass('mb-6', 'extra-class');
    });
  });

  describe('forwardRef', () => {
    it('forwards ref to div element', () => {
      const ref = createRef<HTMLDivElement>();
      render(<CardHeader ref={ref}>Content</CardHeader>);
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });
});

describe('CardTitle', () => {
  describe('rendering', () => {
    it('renders children correctly', () => {
      render(<CardTitle>My Title</CardTitle>);
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('My Title');
    });

    it('renders as h2 element', () => {
      render(<CardTitle>Title</CardTitle>);
      expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
    });

    it('has correct displayName', () => {
      expect(CardTitle.displayName).toBe('CardTitle');
    });
  });

  describe('styling', () => {
    it('applies title styles', () => {
      render(<CardTitle data-testid="title">Title</CardTitle>);
      const title = screen.getByTestId('title');
      expect(title).toHaveClass('text-2xl', 'font-bold', 'text-white');
    });

    it('merges custom className', () => {
      render(<CardTitle className="custom-title" data-testid="title">Title</CardTitle>);
      const title = screen.getByTestId('title');
      expect(title).toHaveClass('text-2xl', 'custom-title');
    });
  });

  describe('forwardRef', () => {
    it('forwards ref to h2 element', () => {
      const ref = createRef<HTMLHeadingElement>();
      render(<CardTitle ref={ref}>Title</CardTitle>);
      expect(ref.current).toBeInstanceOf(HTMLHeadingElement);
      expect(ref.current?.tagName).toBe('H2');
    });
  });
});

describe('CardDescription', () => {
  describe('rendering', () => {
    it('renders children correctly', () => {
      render(<CardDescription>Description text</CardDescription>);
      expect(screen.getByText('Description text')).toBeInTheDocument();
    });

    it('renders as p element', () => {
      render(<CardDescription data-testid="desc">Description</CardDescription>);
      expect(screen.getByTestId('desc').tagName).toBe('P');
    });

    it('has correct displayName', () => {
      expect(CardDescription.displayName).toBe('CardDescription');
    });
  });

  describe('styling', () => {
    it('applies description styles', () => {
      render(<CardDescription data-testid="desc">Description</CardDescription>);
      const desc = screen.getByTestId('desc');
      expect(desc).toHaveClass('text-gray-400', 'mt-1');
    });

    it('merges custom className', () => {
      render(<CardDescription className="custom-desc" data-testid="desc">Description</CardDescription>);
      const desc = screen.getByTestId('desc');
      expect(desc).toHaveClass('text-gray-400', 'custom-desc');
    });
  });

  describe('forwardRef', () => {
    it('forwards ref to p element', () => {
      const ref = createRef<HTMLParagraphElement>();
      render(<CardDescription ref={ref}>Description</CardDescription>);
      expect(ref.current).toBeInstanceOf(HTMLParagraphElement);
    });
  });
});

describe('CardContent', () => {
  describe('rendering', () => {
    it('renders children correctly', () => {
      render(<CardContent>Content area</CardContent>);
      expect(screen.getByText('Content area')).toBeInTheDocument();
    });

    it('renders as div element', () => {
      render(<CardContent data-testid="content">Content</CardContent>);
      expect(screen.getByTestId('content').tagName).toBe('DIV');
    });

    it('has correct displayName', () => {
      expect(CardContent.displayName).toBe('CardContent');
    });
  });

  describe('styling', () => {
    it('accepts custom className', () => {
      render(<CardContent className="custom-content" data-testid="content">Content</CardContent>);
      expect(screen.getByTestId('content')).toHaveClass('custom-content');
    });

    it('handles empty className', () => {
      render(<CardContent className="" data-testid="content">Content</CardContent>);
      const content = screen.getByTestId('content');
      expect(content).toBeInTheDocument();
    });
  });

  describe('forwardRef', () => {
    it('forwards ref to div element', () => {
      const ref = createRef<HTMLDivElement>();
      render(<CardContent ref={ref}>Content</CardContent>);
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });
});

describe('Card composition', () => {
  it('renders a complete card with all subcomponents', () => {
    render(
      <Card data-testid="full-card">
        <CardHeader>
          <CardTitle>Welcome</CardTitle>
          <CardDescription>Sign in to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Form content here</p>
        </CardContent>
      </Card>
    );

    expect(screen.getByTestId('full-card')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Welcome');
    expect(screen.getByText('Sign in to your account')).toBeInTheDocument();
    expect(screen.getByText('Form content here')).toBeInTheDocument();
  });

  it('maintains proper hierarchy', () => {
    render(
      <Card data-testid="card">
        <CardHeader data-testid="header">
          <CardTitle data-testid="title">Title</CardTitle>
        </CardHeader>
      </Card>
    );

    const card = screen.getByTestId('card');
    const header = screen.getByTestId('header');
    const title = screen.getByTestId('title');

    expect(card).toContainElement(header);
    expect(header).toContainElement(title);
  });
});
