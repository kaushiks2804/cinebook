import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { movieApi } from '../services/cinebookApi';
import { extractErrorMessage } from '../services/api';
import useDebounce from '../hooks/useDebounce';
import SearchBar from '../components/SearchBar';
import FilterPanel from '../components/FilterPanel';
import MovieCard from '../components/MovieCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(search, 300);

  const [filters, setFilters] = useState({
    status: searchParams.get('status') || '',
    genre: searchParams.get('genre') || '',
    language: searchParams.get('language') || '',
    sortBy: searchParams.get('sortBy') || 'featured',
  });

  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([movieApi.getGenres(), movieApi.getLanguages()])
      .then(([g, l]) => {
        setGenres(g);
        setLanguages(l);
      })
      .catch(() => {});
  }, []);

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (filters.status) params.status = filters.status;
      if (filters.genre) params.genre = filters.genre;
      if (filters.language) params.language = filters.language;
      if (filters.sortBy) params.sortBy = filters.sortBy;

      const data = await movieApi.getMovies(params);
      setMovies(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load movies.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters]);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  const handleFilterChange = (key, value) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    const params = new URLSearchParams();
    if (debouncedSearch) params.set('search', debouncedSearch);
    Object.entries(next).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    setSearchParams(params);
  };

  const handleReset = () => {
    setSearch('');
    setFilters({ status: '', genre: '', language: '', sortBy: 'featured' });
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-cinema-text">Browse Movies</h1>
          <p className="mt-1 text-sm text-cinema-muted">
            Search, filter by genre or language, and pick your next theatre experience
          </p>
        </div>
        <div className="w-full sm:w-80">
          <SearchBar value={search} onChange={setSearch} />
        </div>
      </div>

      <FilterPanel
        genres={genres}
        languages={languages}
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      {loading ? (
        <LoadingSpinner label="Searching CineBook catalog..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchMovies} />
      ) : movies.length === 0 ? (
        <div className="cinema-card p-12 text-center">
          <p className="font-display text-lg font-bold text-cinema-text">
            No movies match your filters
          </p>
          <p className="mt-1 text-sm text-cinema-muted">
            Try clearing your search query or adjusting genre/language filters.
          </p>
          <button type="button" onClick={handleReset} className="btn-secondary mt-5">
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
