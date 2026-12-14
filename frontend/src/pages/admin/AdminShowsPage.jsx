import { useEffect, useState } from 'react';
import { FiPlus, FiXCircle } from 'react-icons/fi';
import { adminApi, movieApi, showApi } from '../../services/cinebookApi';
import { extractErrorMessage } from '../../services/api';
import useToast from '../../hooks/useToast';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminShowsPage() {
  const toast = useToast();
  const [shows, setShows] = useState([]);
  const [movies, setMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    movieId: '',
    screenId: '',
    showDate: new Date().toISOString().slice(0, 10),
    startTime: '18:00',
    silverPrice: '250',
    goldPrice: '380',
    platinumPrice: '550',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [s, m, t] = await Promise.all([
        adminApi.getAllShows(),
        movieApi.getMovies(),
        adminApi.getAllTheatres(),
      ]);
      setShows(s);
      setMovies(m);
      setTheatres(t);
      if (m.length && !form.movieId) {
        setForm((prev) => ({ ...prev, movieId: String(m[0].id) }));
      }
      const firstScreen = t.flatMap((th) => th.screens || [])[0];
      if (firstScreen && !form.screenId) {
        setForm((prev) => ({ ...prev, screenId: String(firstScreen.id) }));
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load shows.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const allScreens = theatres.flatMap((t) =>
    (t.screens || []).map((sc) => ({
      ...sc,
      label: `${t.name} (${t.city}) — ${sc.name}`,
    }))
  );

  const handleSchedule = async (e) => {
    e.preventDefault();
    try {
      await showApi.create({
        movieId: Number(form.movieId),
        screenId: Number(form.screenId),
        showDate: form.showDate,
        startTime: form.startTime,
        silverPrice: Number(form.silverPrice),
        goldPrice: Number(form.goldPrice),
        platinumPrice: Number(form.platinumPrice),
      });
      toast.success('Show scheduled successfully.');
      setShowModal(false);
      await loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to schedule show.'));
    }
  };

  const handleCancelShow = async (id) => {
    if (!window.confirm('Cancel this show?')) return;
    try {
      await showApi.cancel(id);
      toast.success('Show cancelled.');
      await loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to cancel show.'));
    }
  };

  if (loading) return <LoadingSpinner label="Loading show schedule..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-cinema-text">Show Management</h1>
          <p className="mt-1 text-sm text-cinema-muted">
            Schedule shows with automatic screen overlap protection and tier pricing
          </p>
        </div>
        <button type="button" onClick={() => setShowModal(true)} className="btn-primary">
          <FiPlus className="h-4 w-4" />
          Schedule Show
        </button>
      </div>

      <div className="cinema-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-cinema-surface text-xs uppercase text-cinema-muted">
            <tr>
              <th className="px-5 py-3">Movie</th>
              <th className="px-5 py-3">Theatre & Screen</th>
              <th className="px-5 py-3">Date & Time</th>
              <th className="px-5 py-3">Pricing (S / G / P)</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cinema-border">
            {shows.slice(0, 60).map((s) => (
              <tr key={s.id} className="hover:bg-cinema-surface/60">
                <td className="px-5 py-3 font-semibold text-cinema-text">{s.movieTitle}</td>
                <td className="px-5 py-3 text-cinema-text/80">
                  {s.theatreName} ({s.city}) • {s.screenName}
                </td>
                <td className="px-5 py-3 text-cinema-text/80">
                  {formatDate(s.showDate)} • {formatTime(s.startTime)}
                </td>
                <td className="px-5 py-3 text-xs font-semibold text-cinema-red">
                  {formatCurrency(s.silverPrice)} / {formatCurrency(s.goldPrice)} /{' '}
                  {formatCurrency(s.platinumPrice)}
                </td>
                <td className="px-5 py-3">
                  <span className="rounded bg-cinema-surface px-2 py-0.5 text-xs font-semibold text-cinema-text">
                    {s.status}
                  </span>
                </td>
                <td className="px-5 py-3 text-right">
                  {s.status === 'SCHEDULED' && (
                    <button
                      type="button"
                      onClick={() => handleCancelShow(s.id)}
                      className="inline-flex items-center gap-1 rounded border border-red-500/30 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/40"
                    >
                      <FiXCircle className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form onSubmit={handleSchedule} className="cinema-card w-full max-w-lg space-y-4 p-6">
            <h2 className="font-display text-xl font-bold text-cinema-text">Schedule New Show</h2>

            <div>
              <label className="mb-1 block text-xs font-semibold text-cinema-muted">Movie</label>
              <select
                required
                value={form.movieId}
                onChange={(e) => setForm({ ...form, movieId: e.target.value })}
                className="cinema-input"
              >
                {movies.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} ({m.durationMinutes} min)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-cinema-muted">
                Theatre & Screen
              </label>
              <select
                required
                value={form.screenId}
                onChange={(e) => setForm({ ...form, screenId: e.target.value })}
                className="cinema-input"
              >
                {allScreens.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {sc.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-cinema-muted">Date</label>
                <input
                  type="date"
                  required
                  value={form.showDate}
                  onChange={(e) => setForm({ ...form, showDate: e.target.value })}
                  className="cinema-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-cinema-muted">Start Time</label>
                <input
                  type="time"
                  required
                  value={form.startTime}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  className="cinema-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-cinema-muted">Silver (₹)</label>
                <input
                  type="number"
                  min={50}
                  required
                  value={form.silverPrice}
                  onChange={(e) => setForm({ ...form, silverPrice: e.target.value })}
                  className="cinema-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-cinema-muted">Gold (₹)</label>
                <input
                  type="number"
                  min={50}
                  required
                  value={form.goldPrice}
                  onChange={(e) => setForm({ ...form, goldPrice: e.target.value })}
                  className="cinema-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-cinema-muted">
                  Platinum (₹)
                </label>
                <input
                  type="number"
                  min={50}
                  required
                  value={form.platinumPrice}
                  onChange={(e) => setForm({ ...form, platinumPrice: e.target.value })}
                  className="cinema-input"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Schedule Show
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
