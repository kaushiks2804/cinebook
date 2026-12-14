import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiClock, FiPlay, FiStar, FiZap } from 'react-icons/fi';
import { movieApi, theatreApi } from '../services/cinebookApi';
import { extractErrorMessage } from '../services/api';
import { formatDuration, getFallbackPoster } from '../utils/formatters';
import MovieCarousel from '../components/MovieCarousel';
import TheatreCard from '../components/TheatreCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [nowShowing, setNowShowing] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [heroIdx, setHeroIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHomeData = async () => {
    setLoading(true);
    setError('');
    try {
      const [featData, nowData, upData, theatreData] = await Promise.all([
        movieApi.getFeatured(),
        movieApi.getMovies({ status: 'NOW_SHOWING', sortBy: 'rating' }),
        movieApi.getMovies({ status: 'UPCOMING', sortBy: 'release_date_asc' }),
        theatreApi.getTheatres(),
      ]);
      setFeatured(featData);
      setNowShowing(nowData);
      setUpcoming(upData);
      setTheatres(theatreData);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load CineBook catalog.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomeData();
  }, []);

  useEffect(() => {
    if (featured.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % featured.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [featured.length]);

  if (loading) return <LoadingSpinner fullScreen label="Loading CineBook premiere..." />;
  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorMessage message={error} onRetry={loadHomeData} />
      </div>
    );
  }

  const heroMovie = featured[heroIdx] || nowShowing[0];

  return (
    <div className="space-y-16 pb-16">
      {/* Cinematic Hero Banner */}
      {heroMovie && (
        <section className="relative min-h-[540px] overflow-hidden border-b border-cinema-border bg-[#12161F]">
          <img
            src={heroMovie.backdropUrl}
            alt={heroMovie.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = getFallbackPoster(heroMovie.title);
            }}
            className="absolute inset-0 h-full w-full object-cover object-center transition-all duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#12161F] via-[#12161F]/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#12161F] via-transparent to-[#12161F]/45" />

          <div className="relative mx-auto flex min-h-[540px] max-w-7xl flex-col justify-end px-4 py-12 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-5">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold uppercase tracking-wider">
                <span className="rounded-md bg-cinema-red px-2.5 py-1 text-white">
                  Featured Premiere
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-black/70 px-2.5 py-1 text-[#F5C518]">
                  <FiStar className="h-3.5 w-3.5 fill-[#F5C518]" />
                  {Number(heroMovie.rating).toFixed(1)} / 10
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-black/70 px-2.5 py-1 text-slate-200">
                  <FiClock className="h-3.5 w-3.5" />
                  {formatDuration(heroMovie.durationMinutes)}
                </span>
                <span className="rounded-md bg-black/70 px-2.5 py-1 text-slate-200">
                  {heroMovie.language}
                </span>
              </div>

              <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                {heroMovie.title}
              </h1>

              <p className="line-clamp-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                {heroMovie.description}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to={`/movies/${heroMovie.id}`} className="btn-primary px-6 py-3">
                  Book Tickets
                  <FiArrowRight className="h-4 w-4" />
                </Link>
                {heroMovie.trailerUrl && (
                  <a
                    href={heroMovie.trailerUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-black/45 px-5 py-3 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-black/70"
                  >
                    <FiPlay className="h-4 w-4 text-[#F5C518]" />
                    Watch Trailer
                  </a>
                )}
              </div>

              {featured.length > 1 && (
                <div className="flex items-center gap-2 pt-3">
                  {featured.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setHeroIdx(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === heroIdx ? 'w-8 bg-cinema-red' : 'w-3 bg-slate-500 hover:bg-slate-300'
                      }`}
                      aria-label={`Select featured movie ${m.title}`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
        <MovieCarousel
          title="Featured & Trending"
          subtitle="Top-rated blockbusters lighting up CineBook screens this week"
          movies={featured.length ? featured : nowShowing.slice(0, 4)}
        />

        <MovieCarousel
          title="Now Showing"
          subtitle="Book seats instantaneously across IMAX, Dolby Atmos, and Gold Class auditoriums"
          movies={nowShowing}
        />

        {/* BookMyShow-Inspired Promotional Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-[#1F2533] via-[#333290] to-[#BE1C68] p-8 text-white shadow-cinematic sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F5C518]">
                <FiZap className="h-3.5 w-3.5" />
                CineBook Premiere Stream
              </span>
              <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                Real-Time Seat Locking & Instant QR Tickets
              </h2>
              <p className="text-sm leading-relaxed text-slate-200">
                Choose between Silver, Gold, and Platinum tiers with live availability, zero
                double-booking guarantees, and effortless digital entry.
              </p>
            </div>
            <Link to="/movies" className="btn-gold shrink-0 px-6 py-3">
              Explore All Movies
              <FiArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <MovieCarousel
          title="Upcoming Releases"
          subtitle="Mark your calendar for the next big theatrical premieres"
          movies={upcoming}
        />

        {/* Popular Theatres */}
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-cinema-text sm:text-3xl">
                Popular Theatres
              </h2>
              <p className="mt-1 text-sm text-cinema-muted">
                Flagship multiplexes equipped with laser projection and immersive acoustics
              </p>
            </div>
            <Link to="/theatres" className="text-sm font-semibold text-cinema-red hover:underline">
              View All Theatres →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {theatres.slice(0, 4).map((t) => (
              <TheatreCard key={t.id} theatre={t} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
