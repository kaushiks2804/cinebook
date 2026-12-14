import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar, FiMapPin, FiTag, FiXCircle } from 'react-icons/fi';
import { bookingApi } from '../services/cinebookApi';
import { extractErrorMessage } from '../services/api';
import useToast from '../hooks/useToast';
import { formatCurrency, formatDate, formatTime, getFallbackPoster } from '../utils/formatters';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function MyBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [tab, setTab] = useState('UPCOMING');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('Change of plans');
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await bookingApi.getMyBookings();
      setBookings(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load your bookings.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const categorized = useMemo(() => {
    const now = new Date();
    const upcoming = [];
    const completed = [];
    const other = [];

    for (const b of bookings) {
      const showDateTime = new Date(`${b.showDate}T${b.showStartTime}`);
      if (b.status === 'CONFIRMED' && showDateTime >= now) {
        upcoming.push(b);
      } else if (b.status === 'CONFIRMED' && showDateTime < now) {
        completed.push(b);
      } else {
        other.push(b);
      }
    }
    return { UPCOMING: upcoming, COMPLETED: completed, OTHER: other };
  }, [bookings]);

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await bookingApi.cancel(cancelTarget.id, cancelReason.trim() || 'User requested cancellation');
      toast.success('Booking cancelled and refund initiated.');
      setCancelTarget(null);
      await loadBookings();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to cancel booking.'));
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading your bookings..." />;
  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorMessage message={error} onRetry={loadBookings} />
      </div>
    );
  }

  const activeList = categorized[tab] || [];

  const statusBadge = (status) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
      case 'PENDING_PAYMENT':
        return 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30';
      case 'CANCELLED':
        return 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30';
      default:
        return 'bg-cinema-surface text-cinema-muted border-cinema-border';
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-cinema-text">My Bookings</h1>
          <p className="mt-1 text-sm text-cinema-muted">
            View digital QR tickets, upcoming shows, cancellations, and refund status
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'UPCOMING', label: `Upcoming (${categorized.UPCOMING.length})` },
            { id: 'COMPLETED', label: `Completed (${categorized.COMPLETED.length})` },
            { id: 'OTHER', label: `Cancelled / Other (${categorized.OTHER.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? 'border-cinema-red bg-cinema-red text-white shadow-glowRed'
                  : 'border-cinema-border bg-cinema-card text-cinema-text/80 hover:border-cinema-red/50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {activeList.length === 0 ? (
        <div className="cinema-card p-12 text-center">
          <p className="font-display text-lg font-bold text-cinema-text">
            No bookings in this category
          </p>
          <p className="mt-1 text-sm text-cinema-muted">
            Ready for a movie night? Browse current shows and reserve seats.
          </p>
          <Link to="/movies" className="btn-primary mt-5">
            Explore Movies
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {activeList.map((b) => (
            <div
              key={b.id}
              className="cinema-card flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                <img
                  src={b.moviePosterUrl}
                  alt={b.movieTitle}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getFallbackPoster(b.movieTitle);
                  }}
                  className="h-28 w-20 shrink-0 rounded-lg object-cover"
                />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-cinema-red">{b.bookingReference}</span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadge(
                        b.status
                      )}`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-cinema-text">
                    {b.movieTitle}
                  </h3>
                  <p className="flex items-center gap-1.5 text-xs text-cinema-muted">
                    <FiMapPin className="h-3.5 w-3.5 text-cinema-red" />
                    {b.theatreName}, {b.theatreCity} • {b.screenName}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-cinema-text/80">
                    <FiCalendar className="h-3.5 w-3.5 text-cinema-gold" />
                    {formatDate(b.showDate)} at {formatTime(b.showStartTime)}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-cinema-text/80">
                    <FiTag className="h-3.5 w-3.5 text-cinema-muted" />
                    Seats: {(b.seats || []).map((s) => s.seatCode).join(', ')} •{' '}
                    <span className="font-bold text-cinema-text">
                      {formatCurrency(b.totalAmount)}
                    </span>
                  </p>

                  {b.cancellation && (
                    <p className="rounded-md bg-red-50 px-2.5 py-1 text-xs text-red-700 dark:bg-red-950/30 dark:text-red-200">
                      Refund: {formatCurrency(b.cancellation.refundAmount)} ({b.cancellation.refundStatus}) —{' '}
                      {b.cancellation.reason}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 sm:flex-col sm:items-end">
                {b.status === 'CONFIRMED' && (
                  <Link to={`/bookings/${b.id}/ticket`} className="btn-gold py-2 text-xs">
                    View Digital Ticket
                  </Link>
                )}
                {b.status === 'PENDING_PAYMENT' && (
                  <Link to={`/checkout/${b.id}`} className="btn-primary py-2 text-xs">
                    Complete Payment
                  </Link>
                )}
                {b.cancellable && (
                  <button
                    type="button"
                    onClick={() => setCancelTarget(b)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/40"
                  >
                    <FiXCircle className="h-3.5 w-3.5" />
                    Cancel Booking
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form onSubmit={handleConfirmCancel} className="cinema-card w-full max-w-md space-y-4 p-6">
            <h3 className="font-display text-xl font-bold text-cinema-text">Cancel Booking</h3>
            <p className="text-sm text-cinema-text/80">
              Cancel <span className="font-bold text-cinema-red">{cancelTarget.bookingReference}</span> for{' '}
              {cancelTarget.movieTitle}? Eligible cancellations receive an 85% ticket refund.
            </p>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-muted">
                Reason for Cancellation
              </label>
              <input
                type="text"
                required
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="cinema-input"
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="btn-secondary"
              >
                Keep Ticket
              </button>
              <button type="submit" disabled={cancelling} className="btn-primary">
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
