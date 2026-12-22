import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function UserLogin() {
  const navigate = useNavigate();
  const { signInUser, signUpUser } = useAuth();

  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError('');
    try {
      if (mode === 'login') {
        await signInUser({ identifier, password });
      } else {
        await signUpUser({ username, email, password });
      }
      navigate('/blog');
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col px-6 py-14">
      <div className="rounded-2xl border border-[#E7E5E4] bg-white p-8 shadow-xs">
        <div className="mb-6 flex items-center gap-2.5 text-[#0F766E]">
          <User className="h-5 w-5" />
          <span className="text-sm font-medium">Reader &amp; Writer Account</span>
        </div>

        <h1 className="text-3xl font-normal tracking-tight text-[#1C1917]">
          {mode === 'login' ? 'Sign in to Keibo' : 'Create your account'}
        </h1>
        <p className="mt-2 text-sm text-[#57534E]">
          {mode === 'login'
            ? 'Publish under your name or keep posting anonymously whenever you choose.'
            : 'Join Keibo to keep track of your stories.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="yourname"
                  required
                  minLength={3}
                  maxLength={30}
                  className="w-full rounded-lg border border-[#E7E5E4] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full rounded-lg border border-[#E7E5E4] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            </>
          )}

          {mode === 'login' && (
            <div>
              <label htmlFor="identifier" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
                Email or username
              </label>
              <input
                id="identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="user@keibo.app"
                required
                className="w-full rounded-lg border border-[#E7E5E4] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#0F766E] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="w-full rounded-lg border border-[#E7E5E4] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#0F766E] py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#115E59] disabled:opacity-60"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
          </button>
        </form>

        {mode === 'login' && (
          <p className="mt-4 rounded-lg bg-[#FAF8F5] px-3 py-2 text-xs text-[#57534E]">
            Demo user: <code>user@keibo.app</code> / <code>user1234</code>
          </p>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-[#E7E5E4] pt-4 text-xs text-[#57534E]">
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
            className="font-medium text-[#0F766E] hover:underline"
          >
            {mode === 'login' ? 'Need an account? Register' : 'Already have an account? Sign in'}
          </button>
          <Link to="/admin/login" className="hover:text-[#1C1917] hover:underline">
            Admin portal
          </Link>
        </div>
      </div>
    </main>
  );
}

export default UserLogin;
