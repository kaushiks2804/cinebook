import { Link } from 'react-router-dom';
import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import CineBookLogo from '../assets/CineBookLogo';

export default function Footer() {
  return (
    <footer className="no-print border-t border-cinema-border bg-[#1F2533] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <CineBookLogo lightText />
            <p className="text-sm leading-relaxed text-slate-300/80">
              Experience cinema the premier way. Discover blockbusters, reserve luxury seats in real
              time, and breeze in with QR digital tickets.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F5C518]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300/85">
              <li>
                <Link to="/movies" className="transition hover:text-white">
                  Now Showing
                </Link>
              </li>
              <li>
                <Link to="/movies?status=UPCOMING" className="transition hover:text-white">
                  Upcoming Releases
                </Link>
              </li>
              <li>
                <Link to="/theatres" className="transition hover:text-white">
                  Partner Theatres
                </Link>
              </li>
              <li>
                <Link to="/my-bookings" className="transition hover:text-white">
                  My Bookings
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F5C518]">
              Experiences
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300/85">
              <li>IMAX Laser Projection</li>
              <li>Dolby Atmos Sound</li>
              <li>Onyx Cinema LED</li>
              <li>Gold Class Loungers</li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F5C518]">
              Support & Contact
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300/85">
              <li className="flex items-center gap-2">
                <FiMail className="h-4 w-4 text-cinema-red" />
                concierge@cinebook.com
              </li>
              <li className="flex items-center gap-2">
                <FiPhone className="h-4 w-4 text-cinema-red" />
                +91-1800-246-3266
              </li>
              <li className="flex items-center gap-2">
                <FiMapPin className="h-4 w-4 text-cinema-red" />
                Mumbai • Bengaluru • Delhi • Hyderabad
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} CineBook Entertainment Pvt. Ltd. All rights reserved.</p>
          <p>Simulated checkout environment for demonstration & portfolio use.</p>
        </div>
      </div>
    </footer>
  );
}
