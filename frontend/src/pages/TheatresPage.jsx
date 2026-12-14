import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { showApi, theatreApi } from '../services/cinebookApi';
import { extractErrorMessage } from '../services/api';
import { formatDate } from '../utils/formatters';
import SearchBar from '../components/SearchBar';
import TheatreCard from '../components/TheatreCard';
import ShowtimeCard from '../components/ShowtimeCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function TheatresPage() {
  const [searchParams] = useSearchParams();
  const initialTheatreId = Number(searchParams.get('theatreId') || 0);

  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [theatres, setTheatres] = useState([]);
  const [selectedTheatre, setSelectedTheatre] = useState(null);
  const [shows, setShows] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [showsLoading, setShowsLoading] = useState(false);
  const [error, setError] = useState('');

  const loadTheatres = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [cityList, theatreList] = await Promise.all([
        theatreApi.getCities(),
        theatreApi.getTheatres(selectedCity || undefined),
      ]);
      setCities(cityList);
      setTheatres(theatreList);
      if (theatreList.length > 0) {
        const preselected = initialTheatreId
          ? theatreList.find((t) => t.id === initialTheatreId)
          : null;
        setSelectedTheatre(preselected || theatreList[0]);
      } else {
        setSelectedTheatre(null);
        setShows([]);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load theatres.'));
    } finally {
      setLoading(false);
    }
  }, [selectedCity, initialTheatreId]);

  useEffect(() => {
    loadTheatres();
  }, [loadTheatres]);

  const filteredTheatres = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return theatres;
    return theatres.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.city.toLowerCase().includes(q) ||
        t.address.toLowerCase().includes(q)
    );
  }, [theatres, searchQuery]);

  useEffect(() => {
    if (!selectedTheatre) return;
    setShowsLoading(true);
    showApi
      .getShows({ theatreId: selectedTheatre.id })
      .then((data) => {
        setShows(data);
        const dates = [...new Set(data.map((s) => s.showDate))].sort();
        setSelectedDate(dates[0] || '');
      })
      .catch(() => setShows([]))
      .finally(() => setShowsLoading(false));
  }, [selectedTheatre]);

  const availableDates = useMemo(
    () => [...new Set(shows.map((s) => s.showDate))].sort(),
    [shows]
  );

  const moviesInTheatre = useMemo(() => {
    const filtered = selectedDate ? shows.filter((s) => s.showDate === selectedDate) : shows;
    return Object.values(
      filtered.reduce((acc, s) => {
        if (!acc[s.movieId]) {
          acc[s.movieId] = {
            movieId: s.movieId,
            movieTitle: s.movieTitle,
            movieLanguage: s.movieLanguage,
            shows: [],
          };
        }
        acc[s.movieId].shows.push(s);
        return acc;
      }, {})
    );
  }, [shows, selectedDate]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-cinema-text">
            Theatres & Showtimes
          </h1>
          <p className="mt-1 text-sm text-cinema-muted">
            Search theatres, filter by city, and explore live show schedules
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="w-full sm:w-64">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search theatres or areas..."
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCity('')}
              className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                selectedCity === ''
                  ? 'border-cinema-red bg-cinema-red text-white shadow-glowRed'
                  : 'border-cinema-border bg-cinema-card text-cinema-text/80 hover:border-cinema-red/50'
              }`}
            >
              All Cities
            </button>
            {cities.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedCity(c)}
                className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                  selectedCity === c
                    ? 'border-cinema-red bg-cinema-red text-white shadow-glowRed'
                    : 'border-cinema-border bg-cinema-card text-cinema-text/80 hover:border-cinema-red/50'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading theatres..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={loadTheatres} />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4">
            {filteredTheatres.length === 0 ? (
              <div className="cinema-card p-6 text-center text-sm text-cinema-muted">
                No theatres match "{searchQuery}".
              </div>
            ) : (
              filteredTheatres.map((t) => (
                <TheatreCard
                  key={t.id}
                  theatre={t}
                  selected={selectedTheatre?.id === t.id}
                  onSelect={setSelectedTheatre}
                />
              ))
            )}
          </div>

          <div className="lg:col-span-2">
            {selectedTheatre ? (
              <div className="cinema-card space-y-6 p-6">
                <div className="border-b border-cinema-border pb-4">
                  <h2 className="font-display text-2xl font-bold text-cinema-text">
                    {selectedTheatre.name}
                  </h2>
                  <p className="mt-1 text-sm text-cinema-muted">
                    {selectedTheatre.city} • {selectedTheatre.address}
                  </p>
                </div>

                {availableDates.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {availableDates.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setSelectedDate(d)}
                        className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${
                          selectedDate === d
                            ? 'border-cinema-red bg-cinema-red text-white'
                            : 'border-cinema-border bg-cinema-surface text-cinema-text/80'
                        }`}
                      >
                        {formatDate(d)}
                      </button>
                    ))}
                  </div>
                )}

                {showsLoading ? (
                  <LoadingSpinner label="Loading showtimes..." />
                ) : moviesInTheatre.length === 0 ? (
                  <p className="py-8 text-center text-sm text-cinema-muted">
                    No shows scheduled for this theatre on the selected date.
                  </p>
                ) : (
                  <div className="space-y-6">
                    {moviesInTheatre.map((group) => (
                      <div key={group.movieId} className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="font-display text-lg font-bold text-cinema-text">
                            {group.movieTitle}
                          </h3>
                          <span className="text-xs font-medium text-cinema-muted">
                            {group.movieLanguage}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                          {group.shows.map((s) => (
                            <ShowtimeCard key={s.id} show={s} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="cinema-card p-10 text-center text-sm text-cinema-muted">
                Select a theatre to view showtimes.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
