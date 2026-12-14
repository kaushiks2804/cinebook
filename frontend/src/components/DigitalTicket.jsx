import { FiDownload, FiPrinter, FiCheckCircle } from 'react-icons/fi';
import {
  downloadDigitalTicket,
  formatCurrency,
  formatDate,
  formatTime,
  getFallbackPoster,
} from '../utils/formatters';

export default function DigitalTicket({ booking }) {
  if (!booking) return null;

  const seatLabels = (booking.seats || []).map((s) => s.seatCode).join(', ');

  return (
    <div className="print-ticket cinema-card overflow-hidden border-cinema-red/30">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cinema-border bg-gradient-to-r from-[#1F2533] via-[#2B3148] to-[#333290] px-6 py-4 text-white">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5C518]">
            CineBook Digital Ticket
          </span>
          <h2 className="mt-0.5 font-display text-xl font-extrabold text-white">
            {booking.bookingReference}
          </h2>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3.5 py-1 text-xs font-bold text-emerald-300">
          <FiCheckCircle className="h-3.5 w-3.5" />
          {booking.status}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-[140px_1fr_200px]">
        <img
          src={booking.moviePosterUrl}
          alt={booking.movieTitle}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = getFallbackPoster(booking.movieTitle);
          }}
          className="h-48 w-36 rounded-lg object-cover shadow-md"
        />

        <div className="space-y-3 text-sm">
          <div>
            <h3 className="font-display text-2xl font-bold text-cinema-text">
              {booking.movieTitle}
            </h3>
            <p className="text-xs text-cinema-muted">
              {booking.movieLanguage} • {booking.screenType}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-cinema-muted">
                Theatre & Screen
              </p>
              <p className="font-medium text-cinema-text">{booking.theatreName}</p>
              <p className="text-xs text-cinema-muted">
                {booking.theatreCity} • {booking.screenName}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-cinema-muted">
                Show Date & Time
              </p>
              <p className="font-medium text-cinema-text">{formatDate(booking.showDate)}</p>
              <p className="text-xs font-semibold text-cinema-red">
                {formatTime(booking.showStartTime)}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-cinema-muted">
                Seats ({booking.seats?.length || 0})
              </p>
              <p className="font-bold text-cinema-red">{seatLabels}</p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-cinema-muted">
                Payment Status
              </p>
              <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                {booking.payment?.status || 'CONFIRMED'} • {formatCurrency(booking.totalAmount)}
              </p>
              {booking.payment?.transactionReference && (
                <p className="text-[11px] text-cinema-muted">
                  {booking.payment.transactionReference}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-cinema-border bg-cinema-surface p-4 text-center">
          {booking.qrCodeBase64 ? (
            <img
              src={booking.qrCodeBase64}
              alt={`QR Code for ${booking.bookingReference}`}
              className="h-36 w-36 rounded-lg bg-white p-2 shadow-sm"
            />
          ) : (
            <div className="flex h-36 w-36 items-center justify-center rounded-lg border border-dashed border-cinema-border text-xs text-cinema-muted">
              QR Unavailable
            </div>
          )}
          <p className="mt-2.5 text-[11px] font-medium text-cinema-muted">
            Scan at cinema entrance
          </p>
        </div>
      </div>

      <div className="no-print flex flex-wrap items-center justify-end gap-3 border-t border-cinema-border bg-cinema-surface/80 px-6 py-4">
        <button
          type="button"
          onClick={() => downloadDigitalTicket(booking)}
          className="btn-secondary"
        >
          <FiDownload className="h-4 w-4" />
          Download Ticket
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-primary"
        >
          <FiPrinter className="h-4 w-4" />
          Print Ticket
        </button>
      </div>
    </div>
  );
}
