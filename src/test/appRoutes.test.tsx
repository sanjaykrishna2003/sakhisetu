import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { App } from '../App';

describe('App routing, demo mode & protected routes', () => {
  it('renders the public Landing page with SakhiSetu branding', async () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(
      await screen.findByRole('heading', {
        name: /Your Voice\. Your Opportunities\./i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/Explore Limited Demo/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated users from protected /dashboard to /login', async () => {
    window.history.pushState({}, '', '/dashboard');
    render(<App />);
    expect(await screen.findByText(/Welcome back/i)).toBeInTheDocument();
  });

  it('allows Demo Mode access to Dashboard and blocks personal /history until sign in', async () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    const demoBtn = await screen.findByRole('button', {
      name: /Explore Limited Demo/i,
    });
    fireEvent.click(demoBtn);

    expect(
      await screen.findByRole('heading', { name: /Welcome, Guest Explorer/i })
    ).toBeInTheDocument();

    // Verify language switcher updates active language
    const langSelect = screen.getByLabelText(/Select preferred language/i);
    fireEvent.change(langSelect, { target: { value: 'tanglish' } });
    await waitFor(() => {
      expect((langSelect as HTMLSelectElement).value).toBe('tanglish');
    });

    // Navigate to /history while in Demo Mode -> should require sign in
    const historyLink = screen.getByRole('link', { name: /Conversation History/i });
    fireEvent.click(historyLink);
    expect(await screen.findByText(/Sign in required/i)).toBeInTheDocument();
  });
});
