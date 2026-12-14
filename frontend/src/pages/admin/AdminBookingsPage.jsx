import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../../services/cinebookApi';
import { extractErrorMessage } from '../../services/api';
import useDebounce from '../../hooks/useDebounce';
import useToast from '../../hooks/useToast';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters';
import SearchBar from '../../components/SearchBar';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (status) params.status = status;
      const data = await adminApi.getBookings(params);
      setBookings(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load bookings.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, toast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleAdminCancel = async (id) => {
    const reason = window.prompt('Enter cancellation reason:', 'Cancelled by administrator');
    if (!reason) return;
    try {
      await adminApi.cancelBooking(id, reason);
      toast.success('Booking cancelled and seats released.');
      await loadBookings();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to cancel booking.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-cinema-text">
            Booking Management
          </h1>
          <p className="mt-1 text-sm text-cinema-muted">
            Search bookings, inspect payment transactions, and manage cancellations
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="w-64">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Ref, email, or movie..."
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="cinema-input w-44"
          >
            <option value="">All Statuses</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="PENDING_PAYMENT">PENDING_PAYMENT</option>
            <option value="CANCELLED">CANCELLED</option>
            <option value="FAILED">FAILED</option>
            <option value="EXPIRED">EXPIRED</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading bookings..." />
      ) : (
        <div className="cinema-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-cinema-surface text-xs uppercase text-cinema-muted">
              <tr>
                <th className="px-5 py-3">Booking ID</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Movie & Show</th>
                <th className="px-5 py-3">Seats</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cinema-border">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-cinema-surface/60">
                  <td className="px-5 py-3 font-semibold text-cinema-red">{b.bookingReference}</td>
                  <td className="px-5 py-3">
                    <p className="font-medium text-cinema-text">{b.customerName}</p>
                    <p className="text-xs text-cinema-muted">{b.customerEmail}</p>
                  </td>
                  <td className="px-5 py-3">
                    <p className="font-medium text-cinema-text">{b.movieTitle}</p>
                    <p className="text-xs text-cinema-muted">
                      {formatDate(b.showDate)} • {formatTime(b.showStartTime)}
                    </p>
                  </td>
                  <td className="px-5 py-3 text-cinema-text/80">
                    {(b.seats || []).map((s) => s.seatCode).join(', ')}
                  </td>
                  <td className="px-5 py-3">
                    <p className="font-semibold text-cinema-text">{formatCurrency(b.totalAmount)}</p>
                    <p className="text-xs text-cinema-muted">
                      {b.payment?.paymentMethod || '—'} ({b.payment?.status || 'UNPAID'})
                    </p>
                  </td>
                  <td className="px-5 py-3">
                    <span className="rounded bg-cinema-surface px-2 py-0.5 text-xs font-semibold text-cinema-text">
                      {b.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    {(b.status === 'CONFIRMED' || b.status === 'PENDING_PAYMENT') && (
                      <button
                        type="button"
                        onClick={() => handleAdminCancel(b.id)}
                        className="rounded border border-red-500/30 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/40"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
