import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiFilm, FiMapPin, FiSearch, FiStar, FiX } from 'react-icons/fi';
import { movieApi, theatreApi } from '../services/cinebookApi';
import useDebounce from '../hooks/useDebounce';
import { getFallbackPoster } from '../utils/formatters';

export default function GlobalSearchBar({ className = '' }) {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 220);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [movieResults, setMovieResults] = useState([]);
  const [theatreResults, setTheatreResults] = useState([]);
  const [allTheatres, setAllTheatres] = useState([]);

  useEffect(() => {
    theatreApi
      .getTheatres()
      .then((data) => setAllTheatres(data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const q = debounced.trim();
    if (!q) {
      setMovieResults([]);
      setTheatreResults([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const lower = q.toLowerCase();
    const matchedTheatres = allTheatres
      .filter(
        (t) =>
          t.name.toLowerCase().includes(lower) ||
          t.city.toLowerCase().includes(lower) ||
          t.address.toLowerCase().includes(lower)
      )
      .slice(0, 4);
    setTheatreResults(matchedTheatres);

    movieApi
      .getMovies({ search: q })
      .then((movies) => {
        if (!cancelled) {
          setMovieResults((movies || []).slice(0, 5));
        }
      })
      .catch(() => {
        if (!cancelled) setMovieResults([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debounced, allTheatres]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setOpen(false);
    navigate(`/movies?search=${encodeURIComponent(q)}`);
  };

  const goToMovie = (id) => {
    setOpen(false);
    setQuery('');
    navigate(`/movies/${id}`);
  };

  const goToTheatre = (id) => {
    setOpen(false);
    setQuery('');
    navigate(`/theatres?theatreId=${id}`);
  };

  const showDropdown = open && query.trim().length > 0;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} className="relative">
        <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cinema-muted" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
          }}
          placeholder="Search for Movies, Theatres, Cities..."
          className="cinema-input h-9 pl-9 pr-8 text-xs sm:text-sm"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setMovieResults([]);
              setTheatreResults([]);
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-cinema-muted hover:text-cinema-text"
            aria-label="Clear search"
          >
            <FiX className="h-3.5 w-3.5" />
          </button>
        )}
      </form>

      {showDropdown && (
        <div className="cinema-card absolute left-0 right-0 top-11 z-50 max-h-[420px] overflow-y-auto p-2 shadow-2xl">
          {loading && movieResults.length === 0 && theatreResults.length === 0 ? (
            <p className="px-3 py-4 text-center text-xs text-cinema-muted">Searching...</p>
          ) : movieResults.length === 0 && theatreResults.length === 0 ? (
            <p className="px-3 py-4 text-center text-xs text-cinema-muted">
              No movies or theatres found for "{query.trim()}"
            </p>
          ) : (
            <div className="space-y-2">
              {movieResults.length > 0 && (
                <div>
                  <p className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-cinema-muted">
                    <FiFilm className="h-3 w-3 text-cinema-red" />
                    Movies
                  </p>
                  {movieResults.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => goToMovie(m.id)}
                      className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition hover:bg-cinema-surface"
                    >
                      <img
                        src={m.posterUrl}
                        alt={m.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getFallbackPoster(m.title);
                        }}
                        className="h-11 w-8 shrink-0 rounded object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-cinema-text">
                          {m.title}
                        </p>
                        <p className="text-xs text-cinema-muted">
                          {m.language} • {m.status === 'UPCOMING' ? 'Upcoming' : 'Now Showing'}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-cinema-gold">
                        <FiStar className="h-3 w-3 fill-current" />
                        {Number(m.rating).toFixed(1)}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {theatreResults.length > 0 && (
                <div className={movieResults.length > 0 ? 'border-t border-cinema-border pt-2' : ''}>
                  <p className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-cinema-muted">
                    <FiMapPin className="h-3 w-3 text-cinema-red" />
                    Theatres
                  </p>
                  {theatreResults.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => goToTheatre(t.id)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition hover:bg-cinema-surface"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-cinema-text">{t.name}</p>
                        <p className="truncate text-xs text-cinema-muted">{t.address}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-cinema-red/10 px-2.5 py-0.5 text-[11px] font-semibold text-cinema-red">
                        {t.city}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
