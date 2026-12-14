import { useEffect, useState } from 'react';
import { FiDollarSign, FiFilm, FiMapPin, FiTag, FiUsers } from 'react-icons/fi';
import { adminApi } from '../../services/cinebookApi';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getDashboard();
      setData(res);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load admin dashboard metrics.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) return <LoadingSpinner fullScreen label="Loading analytics..." />;
  if (error) return <ErrorMessage message={error} onRetry={loadDashboard} />;
  if (!data) return null;

  const stats = [
    { label: 'Total Revenue', value: formatCurrency(data.totalRevenue), icon: FiDollarSign, accent: 'text-cinema-gold' },
    { label: 'Total Bookings', value: data.totalBookings, icon: FiTag, accent: 'text-emerald-500 dark:text-emerald-400' },
    { label: 'Registered Users', value: data.totalUsers, icon: FiUsers, accent: 'text-sky-500 dark:text-sky-400' },
    { label: 'Movies Catalog', value: data.totalMovies, icon: FiFilm, accent: 'text-cinema-red' },
    { label: 'Partner Theatres', value: data.totalTheatres, icon: FiMapPin, accent: 'text-indigo-500 dark:text-purple-400' },
  ];

  const totalStatusCount = Object.values(data.bookingStatusBreakdown || {}).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-cinema-text">Admin Overview</h1>
        <p className="mt-1 text-sm text-cinema-muted">
          Real-time box office revenue, bookings, and platform analytics
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="cinema-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-cinema-muted">
                  {s.label}
                </span>
                <Icon className={`h-5 w-5 ${s.accent}`} />
              </div>
              <p className="mt-3 font-display text-2xl font-extrabold text-cinema-text">{s.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="cinema-card space-y-4 p-6">
          <h2 className="font-display text-lg font-bold text-cinema-text">Popular Movies</h2>
          {(data.popularMovies || []).length === 0 ? (
            <p className="text-sm text-cinema-muted">No confirmed movie bookings yet.</p>
          ) : (
            <div className="space-y-3">
              {data.popularMovies.map((m) => (
                <div
                  key={m.movieId}
                  className="flex items-center justify-between rounded-lg border border-cinema-border bg-cinema-surface px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-cinema-text">{m.title}</p>
                    <p className="text-xs text-cinema-muted">{m.bookingCount} confirmed bookings</p>
                  </div>
                  <span className="font-display font-bold text-cinema-red">
                    {formatCurrency(m.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="cinema-card space-y-4 p-6">
          <h2 className="font-display text-lg font-bold text-cinema-text">Booking Analytics</h2>
          <div className="space-y-3.5">
            {Object.entries(data.bookingStatusBreakdown || {}).map(([status, count]) => {
              const pct = Math.round((count / totalStatusCount) * 100);
              return (
                <div key={status} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-cinema-text">{status}</span>
                    <span className="text-cinema-muted">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-cinema-surface">
                    <div
                      className={`h-full rounded-full ${
                        status === 'CONFIRMED'
                          ? 'bg-emerald-500'
                          : status === 'CANCELLED'
                          ? 'bg-cinema-red'
                          : 'bg-[#F5C518]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="cinema-card overflow-hidden">
        <div className="border-b border-cinema-border px-6 py-4">
          <h2 className="font-display text-lg font-bold text-cinema-text">Recent Bookings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-cinema-surface text-xs uppercase text-cinema-muted">
              <tr>
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Movie</th>
                <th className="px-5 py-3">Show Date</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cinema-border">
              {(data.recentBookings || []).map((b) => (
                <tr key={b.id} className="hover:bg-cinema-surface/60">
                  <td className="px-5 py-3 font-semibold text-cinema-red">{b.bookingReference}</td>
                  <td className="px-5 py-3 text-cinema-text/80">{b.customerEmail}</td>
                  <td className="px-5 py-3 text-cinema-text">{b.movieTitle}</td>
                  <td className="px-5 py-3 text-cinema-muted">{formatDate(b.showDate)}</td>
                  <td className="px-5 py-3 font-semibold text-cinema-text">{formatCurrency(b.totalAmount)}</td>
                  <td className="px-5 py-3">
                    <span className="rounded bg-cinema-surface px-2 py-0.5 text-xs font-semibold text-cinema-text">
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
