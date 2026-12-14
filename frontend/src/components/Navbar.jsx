import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiLogOut, FiMenu, FiMoon, FiShield, FiSun, FiUser, FiX } from 'react-icons/fi';
import CineBookLogo from '../assets/CineBookLogo';
import GlobalSearchBar from './GlobalSearchBar';
import useAuth from '../hooks/useAuth';
import useTheme from '../hooks/useTheme';

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive ? 'text-cinema-red' : 'text-cinema-text/80 hover:text-cinema-red'
    }`;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-cinema-border bg-cinema-card/95 backdrop-blur-lg transition-colors duration-200">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0">
          <CineBookLogo />
        </Link>

        {/* Global Search Bar for Movies & Theatres (BookMyShow style) */}
        <GlobalSearchBar className="hidden flex-1 max-w-sm lg:block" />

        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/movies" className={navLinkClass}>
            Movies
          </NavLink>
          <NavLink to="/theatres" className={navLinkClass}>
            Theatres
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/my-bookings" className={navLinkClass}>
              My Bookings
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5 text-cinema-gold">
                <FiShield className="h-3.5 w-3.5" />
                Admin
              </span>
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cinema-border bg-cinema-surface px-3 py-1.5 text-xs font-semibold text-cinema-text transition hover:border-cinema-red/60"
          >
            {isDark ? (
              <>
                <FiSun className="h-4 w-4 text-[#F5C518]" />
                <span>Light</span>
              </>
            ) : (
              <>
                <FiMoon className="h-4 w-4 text-cinema-indigo" />
                <span>Dark</span>
              </>
            )}
          </button>

          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-lg border border-cinema-border bg-cinema-surface px-3 py-1.5 text-sm font-medium text-cinema-text transition hover:border-cinema-red/50"
              >
                <FiUser className="h-4 w-4 text-cinema-red" />
                <span className="max-w-[120px] truncate">{user?.fullName}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cinema-border px-3 py-1.5 text-sm font-medium text-cinema-text/80 transition hover:border-cinema-red/60 hover:text-cinema-red"
              >
                <FiLogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-cinema-text/85 transition hover:text-cinema-red"
              >
                Login
              </Link>
              <Link to="/register" className="btn-primary py-2">
                Register
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-lg border border-cinema-border bg-cinema-surface p-2 text-cinema-text"
          >
            {isDark ? (
              <FiSun className="h-4 w-4 text-[#F5C518]" />
            ) : (
              <FiMoon className="h-4 w-4 text-cinema-indigo" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg border border-cinema-border p-2 text-cinema-text"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Tablet / Mobile Search Bar */}
      <div className="border-t border-cinema-border/60 px-4 py-2 lg:hidden">
        <GlobalSearchBar />
      </div>

      {mobileOpen && (
        <div className="border-t border-cinema-border bg-cinema-card px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/movies" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Movies
            </NavLink>
            <NavLink to="/theatres" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Theatres
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/my-bookings" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  My Bookings
                </NavLink>
                <NavLink to="/profile" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  Profile ({user?.fullName})
                </NavLink>
              </>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                Admin Dashboard
              </NavLink>
            )}
            <div className="mt-2 border-t border-cinema-border pt-3">
              {isAuthenticated ? (
                <button onClick={handleLogout} className="btn-secondary w-full justify-center">
                  <FiLogOut className="h-4 w-4" />
                  Logout
                </button>
              ) : (
                <div className="flex gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary flex-1 justify-center"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary flex-1 justify-center"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
