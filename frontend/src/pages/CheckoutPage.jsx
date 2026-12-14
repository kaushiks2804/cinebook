import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiAlertCircle, FiClock } from 'react-icons/fi';
import { bookingApi, paymentApi } from '../services/cinebookApi';
import { extractErrorMessage } from '../services/api';
import useToast from '../hooks/useToast';
import BookingSummary from '../components/BookingSummary';
import PaymentForm from '../components/PaymentForm';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function CheckoutPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentResult, setPaymentResult] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [error, setError] = useState('');

  const loadBooking = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await bookingApi.getById(bookingId);
      setBooking(data);
      if (data.status === 'CONFIRMED') {
        navigate(`/bookings/${data.id}/ticket`, { replace: true });
        return;
      }
      if (data.expiresAt) {
        const diff = Math.max(0, Math.floor((new Date(data.expiresAt).getTime() - Date.now()) / 1000));
        setSecondsLeft(diff);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load booking checkout details.'));
    } finally {
      setLoading(false);
    }
  }, [bookingId, navigate]);

  useEffect(() => {
    loadBooking();
  }, [loadBooking]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handlePayment = async (paymentInput) => {
    setProcessing(true);
    setPaymentResult(null);
    try {
      await new Promise((r) => setTimeout(r, 900));
      const res = await paymentApi.process({
        bookingId: Number(bookingId),
        ...paymentInput,
      });
      setPaymentResult(res);
      if (res.status === 'SUCCESS') {
        toast.success('Payment authorized! Generating your digital QR ticket.');
        navigate(`/bookings/${bookingId}/ticket`, { replace: true });
      } else {
        toast.error(res.gatewayMessage || 'Payment failed. Held seats have been released.');
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Payment processing failed.'));
      await loadBooking();
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Preparing checkout..." />;
  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorMessage message={error} onRetry={loadBooking} />
      </div>
    );
  }
  if (!booking) return null;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const isHoldActive = booking.status === 'PENDING_PAYMENT' && secondsLeft > 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-cinema-red">
            Booking Reference: {booking.bookingReference}
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-cinema-text">
            Review & Complete Payment
          </h1>
        </div>

        {isHoldActive && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-800 dark:bg-amber-950/30 dark:text-[#F5C518]">
            <FiClock className="h-4 w-4" />
            <span>Seat Hold Expires in {mins}:{secs}</span>
          </div>
        )}
      </div>

      {paymentResult?.status === 'FAILED' || !isHoldActive ? (
        <div className="cinema-card space-y-4 border-red-500/40 bg-red-50 p-8 text-center dark:bg-red-950/20">
          <FiAlertCircle className="mx-auto h-12 w-12 text-red-500 dark:text-red-400" />
          <h2 className="font-display text-2xl font-bold text-cinema-text">
            {paymentResult?.status === 'FAILED' ? 'Payment Declined' : 'Seat Reservation Unavailable'}
          </h2>
          <p className="mx-auto max-w-md text-sm text-cinema-text/80">
            {paymentResult?.gatewayMessage ||
              `This booking is currently ${booking.status} and any held seats have been released back to the show.`}
          </p>
          {paymentResult?.transactionReference && (
            <p className="text-xs text-cinema-muted">
              Transaction Ref: {paymentResult.transactionReference}
            </p>
          )}
          <div className="pt-2">
            <Link to={`/shows/${booking.showId}/seats`} className="btn-primary">
              Select Seats Again
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <PaymentForm
              amount={booking.totalAmount}
              onSubmit={handlePayment}
              processing={processing}
            />
          </div>

          <div>
            <BookingSummary
              show={{
                movieTitle: booking.movieTitle,
                movieLanguage: booking.movieLanguage,
                screenType: booking.screenType,
                theatreName: booking.theatreName,
                city: booking.theatreCity,
                screenName: booking.screenName,
                showDate: booking.showDate,
                showStartTime: booking.showStartTime,
              }}
              selectedSeats={booking.seats}
              convenienceFeePerTicket={
                booking.seats?.length ? Number(booking.convenienceFee) / booking.seats.length : 35
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
