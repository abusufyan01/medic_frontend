import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '@/App';
import * as authApi from '@/api/auth';

describe('App Auth Routing', () => {
  it('routes guests to the Sign in screen', async () => {
    vi.spyOn(authApi, 'fetchCurrentUser').mockRejectedValueOnce(new Error('Unauthenticated'));
    render(<App />);
    expect(await screen.findByRole('heading', { name: /Sign in to your account/i })).toBeInTheDocument();
  });
});