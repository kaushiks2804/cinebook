import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiRefreshCw } from 'react-icons/fi';
import { bookingApi, showApi } from '../services/cinebookApi';
import { extractErrorMessage } from '../services/api';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import SeatLayout from '../components/SeatLayout';
import BookingSummary from '../components/BookingSummary';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function SeatSelectionPage() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  const [seatMap, setSeatMap] = useState(null);
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadSeatMap = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await showApi.getSeatMap(showId);
      setSeatMap(data);
      setSelectedSeatIds((prev) =>
        prev.filter((id) => data.seats.some((s) => s.id === id && s.available))
      );
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load seat layout.'));
    } finally {
      setLoading(false);
    }
  }, [showId]);

  useEffect(() => {
    loadSeatMap();
  }, [loadSeatMap]);

  const maxSeats = seatMap?.maxSeatsPerTransaction || 8;

  const handleToggleSeat = (seat) => {
    if (!seat.available) return;
    setSelectedSeatIds((prev) => {
      if (prev.includes(seat.id)) {
        return prev.filter((id) => id !== seat.id);
      }
      if (prev.length >= maxSeats) {
        toast.error(`You can select a maximum of ${maxSeats} seats per booking.`);
        return prev;
      }
      return [...prev, seat.id];
    });
  };

  const selectedSeats = useMemo(() => {
    if (!seatMap?.seats) return [];
    return seatMap.seats.filter((s) => selectedSeatIds.includes(s.id));
  }, [seatMap, selectedSeatIds]);

  const handleProceed = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to reserve your selected seats.');
      navigate('/login', { state: { from: location } });
      return;
    }
    setSubmitting(true);
    try {
      const booking = await bookingApi.create({
        showId: Number(showId),
        seatIds: selectedSeatIds,
      });
      toast.success('Seats temporarily locked for 10 minutes. Complete payment to confirm.');
      navigate(`/checkout/${booking.id}`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Selected seats could not be reserved.'));
      await loadSeatMap();
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading real-time seat map..." />;
  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorMessage message={error} onRetry={loadSeatMap} />
      </div>
    );
  }
  if (!seatMap) return null;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="btn-secondary py-2"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back
        </button>

        <button
          type="button"
          onClick={loadSeatMap}
          className="btn-secondary py-2 text-xs"
        >
          <FiRefreshCw className="h-3.5 w-3.5" />
          Refresh Availability
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SeatLayout
            seats={seatMap.seats}
            selectedSeatIds={selectedSeatIds}
            onToggleSeat={handleToggleSeat}
            show={seatMap.show}
            maxSeats={maxSeats}
          />
        </div>

        <div>
          <BookingSummary
            show={seatMap.show}
            selectedSeats={selectedSeats}
            convenienceFeePerTicket={seatMap.convenienceFeePerTicket}
            onProceed={handleProceed}
            submitting={submitting}
          />
        </div>
      </div>
    </div>
  );
}
