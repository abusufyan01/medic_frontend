import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '@/App';

describe('App baseline', () => {
  it('renders the application baseline shell', () => {
    render(<App />);
    expect(screen.getByText(/MediCore HMS/i)).toBeInTheDocument();
    expect(screen.getByText(/Phase 0 Integration Gate/i)).toBeInTheDocument();
  });
});