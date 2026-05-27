import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App.jsx';

describe('App Component Smoke Test', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    container.id = 'root';
    document.body.appendChild(container);
  });

  afterEach(() => {
    if (container && container.parentNode) {
      document.body.removeChild(container);
    }
  });

  it('should mount the App component without throwing', () => {
    expect(() => {
      render(<App />);
    }).not.toThrow();
  });

  it('should render the main heading', () => {
    render(<App />);
    const heading = screen.getByRole('heading', { name: /Toyph Glyph Generator/i });
    expect(heading).toBeInTheDocument();
  });

  it('should render the subtitle text', () => {
    render(<App />);
    const subtitle = screen.getByText(/Created for Nothing Phone 4a Pro/i);
    expect(subtitle).toBeInTheDocument();
  });

  it('should render the glyph grid component', () => {
    render(<App />);
    // GlyphGrid likely renders a main element or has some identifiable content
    const mainContent = screen.getByText(/Paint manually/i);
    expect(mainContent).toBeInTheDocument();
  });
});
