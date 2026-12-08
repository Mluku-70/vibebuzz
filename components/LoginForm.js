'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useToast } from './ToastProvider';

const DEMO_ACCOUNTS = [
  {
    label: 'Reader account',
    email: 'reader@vibebuzz.co.ke',
    password: 'VibeBuzz2026!',
    note: 'Sign in here, then use the Become an admin button.'
  },
  {
    label: 'Admin account',
    email: 'admin@vibebuzz.co.ke',
    password: 'AdminBuzz2026!',
    note: 'Starts with the article editor already unlocked.'
  }
];

export default function LoginForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.error || 'Could not sign in.');
        setLoading(false);
        return;
      }

      showToast('Welcome back, ' + data.session.name + '.');
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Could not reach the sign-in service. Try again.');
      setLoading(false);
    }
  }

  function useAccount(account) {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <Link className="back-link" href="/">← Back to the buzz</Link>
        <p className="eyebrow">YOUR VIBE BUZZ ACCOUNT</p>
        <h1>Log in</h1>
        <p className="auth-lead">
          Sign in to manage your account. Readers can upgrade to admin with one button, then publish articles from their own files.
        </p>

        <form className="auth-form" onSubmit={submit}>
          <label className="auth-field">
            <span>Email address</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <span className="auth-password">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                placeholder="Your password"
                required
              />
              <button type="button" onClick={() => setShowPassword(value => !value)}>
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </span>
          </label>

          {error ? <p className="auth-error" role="alert">{error}</p> : null}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>

          <p className="auth-note">
            No lockout and no timeout after a wrong password — correct it and try again immediately.
          </p>
        </form>

        <div className="auth-demo">
          <p className="eyebrow">DEMO CREDENTIALS</p>
          {DEMO_ACCOUNTS.map(account => (
            <div className="auth-demo-row" key={account.email}>
              <div>
                <strong>{account.label}</strong>
                <code>{account.email}</code>
                <code>{account.password}</code>
                <small>{account.note}</small>
              </div>
              <button type="button" onClick={() => useAccount(account)}>Use this login</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
