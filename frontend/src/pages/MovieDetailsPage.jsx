import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { FiCalendar, FiClock, FiFilm, FiMapPin, FiPlay, FiStar, FiUser } from 'react-icons/fi';
import { movieApi, showApi, theatreApi } from '../services/cinebookApi';
import { extractErrorMessage } from '../services/api';
import { formatDate, formatDuration, getFallbackPoster } from '../utils/formatters';
import ShowtimeCard from '../components/ShowtimeCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function MovieDetailsPage() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMovieDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [movieData, showsData, cityList] = await Promise.all([
        movieApi.getById(id),
        showApi.getMovieShows(id),
        theatreApi.getCities(),
      ]);
      setMovie(movieData);
      setShows(showsData);
      setCities(cityList);
      if (showsData.length > 0) {
        const uniqueDates = [...new Set(showsData.map((s) => s.showDate))].sort();
        setSelectedDate(uniqueDates[0]);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load movie details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadMovieDetails();
  }, [loadMovieDetails]);

  const availableDates = useMemo(
    () => [...new Set(shows.map((s) => s.showDate))].sort(),
    [shows]
  );

  const groupedByTheatre = useMemo(() => {
    const filtered = shows.filter((s) => {
      if (selectedCity && s.city.toLowerCase() !== selectedCity.toLowerCase()) return false;
      if (selectedDate && s.showDate !== selectedDate) return false;
      return true;
    });

    return filtered.reduce((acc, s) => {
      if (!acc[s.theatreId]) {
        acc[s.theatreId] = {
          theatreId: s.theatreId,
          theatreName: s.theatreName,
          city: s.city,
          address: s.theatreAddress,
          shows: [],
        };
      }
      acc[s.theatreId].shows.push(s);
      return acc;
    }, {});
  }, [shows, selectedCity, selectedDate]);

  if (loading) return <LoadingSpinner fullScreen label="Loading movie details..." />;
  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorMessage message={error} onRetry={loadMovieDetails} />
      </div>
    );
  }
  if (!movie) return null;

  const theatreGroups = Object.values(groupedByTheatre);

  return (
    <div className="pb-16">
      {/* Backdrop Header (always dark backdrop so white text reads cleanly in both themes) */}
      <section className="relative overflow-hidden border-b border-cinema-border bg-[#12161F]">
        <img
          src={movie.backdropUrl}
          alt={movie.title}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = getFallbackPoster(movie.title);
          }}
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#12161F] via-[#12161F]/85 to-[#12161F]/60" />

        <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row lg:px-8">
          <img
            src={movie.posterUrl}
            alt={movie.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = getFallbackPoster(movie.title);
            }}
            className="h-80 w-56 shrink-0 self-center rounded-xl border border-white/15 object-cover shadow-2xl md:self-start"
          />

          <div className="flex-1 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold uppercase tracking-wider">
              <span
                className={`rounded-md px-2.5 py-1 ${
                  movie.status === 'UPCOMING'
                    ? 'bg-[#F5C518] text-slate-950'
                    : 'bg-cinema-red text-white'
                }`}
              >
                {movie.status === 'UPCOMING' ? 'Upcoming' : 'Now Showing'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-black/60 px-2.5 py-1 text-[#F5C518]">
                <FiStar className="h-3.5 w-3.5 fill-[#F5C518]" />
                {Number(movie.rating).toFixed(1)}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-black/60 px-2.5 py-1 text-slate-200">
                <FiClock className="h-3.5 w-3.5" />
                {formatDuration(movie.durationMinutes)}
              </span>
              <span className="rounded-md bg-black/60 px-2.5 py-1 text-slate-200">
                {movie.language}
              </span>
            </div>

            <h1 className="font-display text-3xl font-extrabold text-white sm:text-5xl">
              {movie.title}
            </h1>

            <div className="flex flex-wrap gap-2">
              {(movie.genres || []).map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-slate-200"
                >
                  {g}
                </span>
              ))}
            </div>

            <p className="max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
              {movie.description}
            </p>

            <div className="grid grid-cols-1 gap-3 pt-1 text-sm text-slate-200 sm:grid-cols-2">
              <p className="flex items-center gap-2">
                <FiFilm className="h-4 w-4 text-[#F5C518]" />
                <span className="text-slate-400">Director:</span>
                <span className="font-semibold text-white">{movie.director}</span>
              </p>
              <p className="flex items-center gap-2">
                <FiCalendar className="h-4 w-4 text-[#F5C518]" />
                <span className="text-slate-400">Release:</span>
                <span className="font-semibold text-white">{formatDate(movie.releaseDate)}</span>
              </p>
              <p className="flex items-start gap-2 sm:col-span-2">
                <FiUser className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C518]" />
                <span>
                  <span className="text-slate-400">Cast: </span>
                  <span className="font-medium text-slate-200">{movie.castMembers}</span>
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {movie.status === 'NOW_SHOWING' && (
                <a href="#showtimes" className="btn-primary px-6 py-3">
                  Book Tickets
                </a>
              )}
              {movie.trailerUrl && (
                <a
                  href={movie.trailerUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-black/45 px-5 py-3 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-black/70"
                >
                  <FiPlay className="h-4 w-4 text-[#F5C518]" />
                  Watch Trailer
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Showtimes & Theatre Selection */}
      <section id="showtimes" className="mx-auto mt-10 max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold text-cinema-text">
              Select Theatre & Showtime
            </h2>
            <p className="mt-1 text-sm text-cinema-muted">
              Filter by city and preferred date to reserve seats
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="cinema-input w-auto min-w-[160px]"
            >
              <option value="">All Cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {availableDates.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {availableDates.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedDate(d)}
                className={`rounded-lg border px-4 py-2 text-xs font-semibold transition ${
                  selectedDate === d
                    ? 'border-cinema-red bg-cinema-red text-white shadow-glowRed'
                    : 'border-cinema-border bg-cinema-card text-cinema-text/80 hover:border-cinema-red/50'
                }`}
              >
                {formatDate(d)}
              </button>
            ))}
          </div>
        )}

        {theatreGroups.length === 0 ? (
          <div className="cinema-card p-10 text-center">
            <p className="font-display text-lg font-bold text-cinema-text">
              {movie.status === 'UPCOMING'
                ? 'Tickets Coming Soon'
                : 'No shows available for the selected city or date'}
            </p>
            <p className="mt-1 text-sm text-cinema-muted">
              {movie.status === 'UPCOMING'
                ? 'Check back closer to release date to reserve advance seats.'
                : 'Try selecting another city or show date above.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {theatreGroups.map((group) => (
              <div key={group.theatreId} className="cinema-card p-6">
                <div className="flex flex-col justify-between gap-2 border-b border-cinema-border pb-4 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-display text-lg font-bold text-cinema-text">
                      {group.theatreName}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-cinema-muted">
                      <FiMapPin className="h-3.5 w-3.5 text-cinema-red" />
                      {group.city} • {group.address}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {group.shows.map((show) => (
                    <ShowtimeCard key={show.id} show={show} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
