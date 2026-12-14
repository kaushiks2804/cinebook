import { FiArrowRight, FiClock, FiMapPin } from 'react-icons/fi';
import { formatCurrency, formatDate, formatTime } from '../utils/formatters';

export default function BookingSummary({
  show,
  selectedSeats = [],
  convenienceFeePerTicket = 35,
  onProceed,
  submitting = false,
  actionLabel = 'Proceed to Payment',
}) {
  const ticketSubtotal = selectedSeats.reduce((sum, s) => sum + Number(s.price || 0), 0);
  const convenienceFee = selectedSeats.length * Number(convenienceFeePerTicket || 0);
  const totalAmount = ticketSubtotal + convenienceFee;

  return (
    <aside className="cinema-card sticky top-24 space-y-5 p-6">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-cinema-red">
          Booking Summary
        </span>
        <h3 className="mt-1 font-display text-xl font-bold text-cinema-text">
          {show?.movieTitle}
        </h3>
        <p className="mt-1 text-xs text-cinema-muted">
          {show?.movieLanguage} • {show?.screenType}
        </p>
      </div>

      <div className="space-y-2.5 border-y border-cinema-border py-4 text-sm text-cinema-text/85">
        <p className="flex items-start gap-2">
          <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-cinema-red" />
          <span>
            {show?.theatreName}, {show?.city} ({show?.screenName})
          </span>
        </p>
        <p className="flex items-center gap-2">
          <FiClock className="h-4 w-4 shrink-0 text-cinema-gold" />
          <span>
            {formatDate(show?.showDate)} • {formatTime(show?.showStartTime || show?.startTime)}
          </span>
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-cinema-muted">
          <span>Selected Seats ({selectedSeats.length})</span>
          <span>Tickets</span>
        </div>

        {selectedSeats.length === 0 ? (
          <p className="mt-3 rounded-lg border border-dashed border-cinema-border py-4 text-center text-xs text-cinema-muted">
            Select up to 8 seats from the layout
          </p>
        ) : (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {selectedSeats.map((s) => (
              <span
                key={s.id || s.seatId}
                className="rounded-md border border-cinema-red/40 bg-cinema-red/10 px-2.5 py-1 text-xs font-bold text-cinema-red"
              >
                {s.seatCode}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2 border-t border-cinema-border pt-4 text-sm">
        <div className="flex justify-between text-cinema-text/85">
          <span>Tickets ({selectedSeats.length})</span>
          <span>{formatCurrency(ticketSubtotal)}</span>
        </div>
        <div className="flex justify-between text-cinema-muted">
          <span>Convenience Fee</span>
          <span>{formatCurrency(convenienceFee)}</span>
        </div>
        <div className="flex justify-between border-t border-cinema-border pt-3 font-display text-lg font-bold text-cinema-text">
          <span>Total Amount</span>
          <span className="text-cinema-red">{formatCurrency(totalAmount)}</span>
        </div>
      </div>

      {onProceed && (
        <button
          type="button"
          onClick={onProceed}
          disabled={selectedSeats.length === 0 || submitting}
          className="btn-primary w-full justify-center py-3"
        >
          {submitting ? 'Reserving Seats...' : actionLabel}
          {!submitting && <FiArrowRight className="h-4 w-4" />}
        </button>
      )}
    </aside>
  );
}
