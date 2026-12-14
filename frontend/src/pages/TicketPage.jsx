import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiCheckCircle } from 'react-icons/fi';
import { bookingApi } from '../services/cinebookApi';
import { extractErrorMessage } from '../services/api';
import DigitalTicket from '../components/DigitalTicket';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function TicketPage() {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTicket = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await bookingApi.getById(bookingId);
      setBooking(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load your digital ticket.'));
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    loadTicket();
  }, [loadTicket]);

  if (loading) return <LoadingSpinner fullScreen label="Generating digital ticket..." />;
  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorMessage message={error} onRetry={loadTicket} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <FiCheckCircle className="h-8 w-8 text-emerald-500 dark:text-emerald-400" />
          <div>
            <h1 className="font-display text-2xl font-extrabold text-cinema-text sm:text-3xl">
              {booking?.status === 'CONFIRMED' ? 'Booking Confirmed!' : 'Booking Details'}
            </h1>
            <p className="text-sm text-cinema-muted">
              Present this QR code at the theatre entrance for seamless entry.
            </p>
          </div>
        </div>

        <Link to="/my-bookings" className="btn-secondary">
          <FiArrowLeft className="h-4 w-4" />
          All My Bookings
        </Link>
      </div>

      <DigitalTicket booking={booking} />
    </div>
  );
}
