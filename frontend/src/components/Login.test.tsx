import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import Login from './Login';
import Navigation from './Navigation';

describe('Login', () => {
  it.each([
    { email: 'demo@github.com', isAdmin: true },
    { email: 'demo@example.com', isAdmin: false },
  ])('signs in $email and shows the appropriate navigation', async ({ email, isAdmin }) => {
    const user = userEvent.setup();

    render(
      <AuthProvider>
        <ThemeProvider>
          <MemoryRouter initialEntries={['/login']}>
            <Navigation />
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<h1>Signed in</h1>} />
            </Routes>
          </MemoryRouter>
        </ThemeProvider>
      </AuthProvider>,
    );

    await user.type(screen.getByLabelText('Email Address'), email);
    await user.type(screen.getByLabelText('Password'), 'demo-password');
    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByRole('heading', { name: 'Signed in' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Logout' })).toBeInTheDocument();
    if (isAdmin) {
      expect(screen.getByRole('button', { name: 'Admin' })).toBeInTheDocument();
    } else {
      expect(screen.queryByRole('button', { name: 'Admin' })).not.toBeInTheDocument();
    }
  });
});
