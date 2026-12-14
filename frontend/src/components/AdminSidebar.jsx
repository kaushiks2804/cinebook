import { NavLink, Link } from 'react-router-dom';
import {
  FiArrowLeft,
  FiCalendar,
  FiFilm,
  FiGrid,
  FiMapPin,
  FiMoon,
  FiSun,
  FiTag,
  FiUsers,
} from 'react-icons/fi';
import CineBookLogo from '../assets/CineBookLogo';
import useTheme from '../hooks/useTheme';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/admin/movies', label: 'Movies', icon: FiFilm },
  { to: '/admin/theatres', label: 'Theatres & Screens', icon: FiMapPin },
  { to: '/admin/shows', label: 'Shows & Pricing', icon: FiCalendar },
  { to: '/admin/bookings', label: 'Bookings', icon: FiTag },
  { to: '/admin/users', label: 'Users', icon: FiUsers },
];

export default function AdminSidebar() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <aside className="flex w-full flex-col border-b border-cinema-border bg-cinema-card lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between border-b border-cinema-border px-5 py-4">
        <Link to="/admin">
          <CineBookLogo className="h-7 w-7" />
        </Link>
        <span className="rounded bg-cinema-red/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cinema-red">
          Admin
        </span>
      </div>

      <nav className="flex flex-1 flex-row gap-1 overflow-x-auto p-3 lg:flex-col">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-cinema-red text-white shadow-glowRed'
                    : 'text-cinema-text/80 hover:bg-cinema-surface hover:text-cinema-text'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="hidden space-y-2 border-t border-cinema-border p-4 lg:block">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-cinema-border bg-cinema-surface px-3 py-2 text-xs font-semibold text-cinema-text transition hover:border-cinema-red/60"
        >
          {isDark ? (
            <>
              <FiSun className="h-3.5 w-3.5 text-[#F5C518]" />
              Switch to Light Mode
            </>
          ) : (
            <>
              <FiMoon className="h-3.5 w-3.5 text-cinema-indigo" />
              Switch to Dark Mode
            </>
          )}
        </button>

        <Link
          to="/"
          className="flex items-center gap-2 rounded-lg border border-cinema-border px-3 py-2 text-xs font-semibold text-cinema-text/80 transition hover:border-cinema-red/50 hover:text-cinema-text"
        >
          <FiArrowLeft className="h-3.5 w-3.5" />
          Back to CineBook Storefront
        </Link>
      </div>
    </aside>
  );
}
