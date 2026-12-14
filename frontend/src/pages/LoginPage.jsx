import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiLock, FiMail } from 'react-icons/fi';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import { extractErrorMessage } from '../services/api';

export default function LoginPage() {
  const { login, loading } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const auth = await login({ email, password });
      toast.success(`Welcome back, ${auth.fullName}!`);
      if (auth.roles?.includes('ROLE_ADMIN') && redirectTo === '/') {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid email or password.'));
    }
  };

  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center px-4 py-12">
      <div className="cinema-card w-full max-w-md space-y-6 p-7 sm:p-8">
        <div className="text-center">
          <h1 className="font-display text-2xl font-extrabold text-cinema-text">
            Sign in to CineBook
          </h1>
          <p className="mt-1 text-sm text-cinema-muted">
            Access your tickets, seat reservations, and personalized bookings
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-muted">
              Email Address
            </label>
            <div className="relative">
              <FiMail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cinema-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="cinema-input pl-10"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-muted">
              Password
            </label>
            <div className="relative">
              <FiLock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cinema-muted" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="cinema-input pl-10"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="rounded-xl border border-cinema-border bg-cinema-surface p-3.5 text-xs">
          <p className="mb-2 font-semibold text-cinema-text">Demo Accounts (Quick Fill):</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fillDemo('alex@cinebook.com', 'User@123')}
              className="btn-secondary flex-1 justify-center py-1.5 text-xs"
            >
              Demo User
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@cinebook.com', 'Admin@123')}
              className="btn-secondary flex-1 justify-center py-1.5 text-xs"
            >
              Demo Admin
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-cinema-muted">
          New to CineBook?{' '}
          <Link to="/register" className="font-semibold text-cinema-red hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
