import { Link } from 'react-router-dom';
import { FiClock, FiStar } from 'react-icons/fi';
import { formatDuration, getFallbackPoster } from '../utils/formatters';

export default function MovieCard({ movie }) {
  const isUpcoming = movie.status === 'UPCOMING';

  return (
    <Link
      to={`/movies/${movie.id}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-cinema-border bg-cinema-card shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-cinema-red/60 hover:shadow-cinematic"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-cinema-surface">
        <img
          src={movie.posterUrl}
          alt={movie.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = getFallbackPoster(movie.title);
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />

        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span
            className={`rounded-md px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow-sm ${
              isUpcoming
                ? 'bg-[#F5C518] text-slate-950'
                : 'bg-cinema-red text-white'
            }`}
          >
            {isUpcoming ? 'Upcoming' : 'Now Showing'}
          </span>
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-semibold">
          <span className="inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-[#F5C518] backdrop-blur-sm">
            <FiStar className="h-3.5 w-3.5 fill-[#F5C518] text-[#F5C518]" />
            {Number(movie.rating).toFixed(1)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-white backdrop-blur-sm">
            <FiClock className="h-3.5 w-3.5 text-slate-300" />
            {formatDuration(movie.durationMinutes)}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="line-clamp-1 font-display text-base font-bold text-cinema-text transition-colors group-hover:text-cinema-red">
            {movie.title}
          </h3>
          <p className="mt-1 text-xs font-medium text-cinema-muted">
            {movie.language} • {(movie.genres || []).slice(0, 2).join(', ')}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-cinema-border pt-3">
          <span className="text-xs text-cinema-muted">{movie.releaseDate}</span>
          <span className="text-xs font-semibold text-cinema-red group-hover:underline">
            {isUpcoming ? 'View Details →' : 'Book Tickets →'}
          </span>
        </div>
      </div>
    </Link>
  );
}
