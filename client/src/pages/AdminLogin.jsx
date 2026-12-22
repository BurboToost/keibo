import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function AdminLogin() {
  const navigate = useNavigate();
  const { signInAdmin } = useAuth();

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
      await signInAdmin({ identifier, password });
      navigate('/blog');
    } catch (err) {
      setError(err.message || 'Admin authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col px-6 py-14">
      <div className="overflow-hidden rounded-2xl border border-[#D6D3D1] bg-white shadow-xs">
        <div className="border-b border-[#292524] bg-[#1C1917] px-8 py-6 text-white">
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-medium text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            <span>Administrator Portal</span>
          </div>
          <h1 className="text-2xl font-normal tracking-tight text-white">Admin Sign In</h1>
          <p className="mt-1 text-xs text-stone-300">
            Restricted access for moderating posts and managing Keibo.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-8">
          <div>
            <label htmlFor="admin-identifier" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
              Admin email or username
            </label>
            <input
              id="admin-identifier"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="admin@keibo.app"
              required
              className="w-full rounded-lg border border-[#E7E5E4] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1C1917] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full rounded-lg border border-[#E7E5E4] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#1C1917] focus:outline-none"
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
            className="w-full rounded-full bg-[#1C1917] py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#292524] disabled:opacity-60"
          >
            {submitting ? 'Verifying...' : 'Sign in as Admin'}
          </button>

          <p className="rounded-lg bg-[#FAF8F5] px-3 py-2 text-xs text-[#57534E]">
            Demo admin: <code>admin@keibo.app</code> / <code>admin1234</code>
          </p>

          <div className="border-t border-[#E7E5E4] pt-4 text-center text-xs text-[#57534E]">
            <Link to="/login" className="font-medium text-[#0F766E] hover:underline">
              Back to User Sign In
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}

export default AdminLogin;
