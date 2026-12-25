import { Link, NavLink } from 'react-router-dom';
import { LogOut, PenLine, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-[#0F766E]' : 'text-[#57534E] hover:text-[#1C1917]'
    }`;

  return (
    <header className="sticky top-0 z-20 border-b border-[#E7E5E4] bg-[#FAF8F5]/90 backdrop-blur-sm">
      <nav className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
        <Link
          to="/"
          className="font-serif-editorial text-2xl font-medium tracking-tight text-[#1C1917]"
        >
          Keibo
        </Link>

        <div className="flex flex-wrap items-center gap-5">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/blog" className={navLinkClass}>
            Blog
          </NavLink>

          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to={user.role === 'admin' ? '/admin' : '/profile'}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E5E4] bg-white px-3 py-1 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#0F766E]"
              >
                {user.role === 'admin' && <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E]" />}
                {user.username}
              </Link>
              <button
                type="button"
                onClick={logout}
                title="Sign out"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#57534E] hover:text-[#1C1917]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <NavLink to="/login" className={navLinkClass}>
                Sign in
              </NavLink>
              <NavLink to="/admin/login" className={navLinkClass}>
                Admin
              </NavLink>
            </div>
          )}

          <Link
            to="/write"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0F766E] px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-[#115E59]"
          >
            <PenLine className="h-3.5 w-3.5" />
            Write
          </Link>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
