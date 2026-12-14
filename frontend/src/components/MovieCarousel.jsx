import { useRef } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import MovieCard from './MovieCard';

export default function MovieCarousel({ title, subtitle, movies = [] }) {
  const trackRef = useRef(null);

  const scroll = (direction) => {
    if (!trackRef.current) return;
    const distance = direction === 'left' ? -360 : 360;
    trackRef.current.scrollBy({ left: distance, behavior: 'smooth' });
  };

  if (!movies.length) return null;

  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-cinema-text sm:text-3xl">
            {title}
          </h2>
          {subtitle && <p className="mt-1 text-sm text-cinema-muted">{subtitle}</p>}
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scroll('left')}
            className="rounded-lg border border-cinema-border bg-cinema-card p-2 text-cinema-text/75 transition hover:border-cinema-red hover:text-cinema-red"
            aria-label="Scroll left"
          >
            <FiChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            className="rounded-lg border border-cinema-border bg-cinema-card p-2 text-cinema-text/75 transition hover:border-cinema-red hover:text-cinema-red"
            aria-label="Scroll right"
          >
            <FiChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3"
      >
        {movies.map((movie) => (
          <div key={movie.id} className="w-[220px] shrink-0 snap-start sm:w-[240px]">
            <MovieCard movie={movie} />
          </div>
        ))}
      </div>
    </section>
  );
}
