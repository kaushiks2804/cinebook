import { formatCurrency } from '../utils/formatters';

export default function SeatLayout({
  seats = [],
  selectedSeatIds = [],
  onToggleSeat,
  show,
  maxSeats = 8,
}) {
  const rowsByCode = seats.reduce((acc, seat) => {
    if (!acc[seat.rowLabel]) {
      acc[seat.rowLabel] = { category: seat.category, price: seat.price, items: [] };
    }
    acc[seat.rowLabel].items.push(seat);
    return acc;
  }, {});

  const sortedRowLabels = Object.keys(rowsByCode).sort();

  const categoryStyles = {
    PLATINUM: 'border-amber-500/70 hover:border-amber-500',
    GOLD: 'border-sky-500/70 hover:border-sky-500',
    SILVER: 'border-slate-400/80 dark:border-slate-500/70 hover:border-cinema-text',
  };

  return (
    <div className="cinema-card p-5 sm:p-8">
      {/* Legend & Pricing Tiers */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-cinema-border pb-5">
        <div className="flex flex-wrap items-center gap-4 text-xs text-cinema-text/80">
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 rounded border border-slate-400 bg-cinema-surface" />
            Available
          </span>
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 rounded bg-cinema-red shadow-glowRed" />
            Selected ({selectedSeatIds.length}/{maxSeats})
          </span>
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 rounded bg-slate-300 dark:bg-slate-800" />
            Booked
          </span>
        </div>

        {show && (
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            <span className="rounded-md border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-amber-700 dark:text-[#F5C518]">
              Platinum {formatCurrency(show.platinumPrice)}
            </span>
            <span className="rounded-md border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-sky-700 dark:text-sky-300">
              Gold {formatCurrency(show.goldPrice)}
            </span>
            <span className="rounded-md border border-slate-400/40 bg-slate-500/10 px-2.5 py-1 text-slate-700 dark:text-slate-300">
              Silver {formatCurrency(show.silverPrice)}
            </span>
          </div>
        )}
      </div>

      {/* Cinema Screen */}
      <div className="mb-10 flex flex-col items-center">
        <div className="h-2.5 w-3/4 max-w-lg rounded-t-full bg-gradient-to-r from-transparent via-cinema-red/85 to-transparent shadow-[0_-6px_24px_rgba(248,68,100,0.35)]" />
        <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.35em] text-cinema-muted">
          All Eyes This Way — Cinema Screen
        </p>
      </div>

      {/* Seat Rows */}
      <div className="overflow-x-auto pb-2">
        <div className="mx-auto flex min-w-[540px] max-w-2xl flex-col gap-3">
          {sortedRowLabels.map((rowLabel, idx) => {
            const row = rowsByCode[rowLabel];
            const prevCategory = idx > 0 ? rowsByCode[sortedRowLabels[idx - 1]].category : null;
            const showCategoryDivider = prevCategory !== row.category;
            const midpoint = Math.ceil(row.items.length / 2);

            return (
              <div key={rowLabel} className="space-y-2">
                {showCategoryDivider && (
                  <div className="flex items-center gap-3 pt-2 text-[11px] font-bold uppercase tracking-wider text-cinema-muted">
                    <span>{row.category}</span>
                    <span className="text-cinema-red">{formatCurrency(row.price)}</span>
                    <div className="h-px flex-1 bg-cinema-border" />
                  </div>
                )}

                <div className="flex items-center justify-center gap-3">
                  <span className="w-6 text-center text-xs font-bold text-cinema-muted">
                    {rowLabel}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {row.items.map((seat, seatIdx) => {
                      const isSelected = selectedSeatIds.includes(seat.id);
                      const isBooked = !seat.available;

                      return (
                        <div key={seat.id} className="flex items-center">
                          {seatIdx === midpoint && <div className="w-5" />}
                          <button
                            type="button"
                            disabled={isBooked}
                            onClick={() => onToggleSeat(seat)}
                            title={`${seat.seatCode} • ${seat.category} • ${formatCurrency(seat.price)}`}
                            className={`flex h-8 w-8 items-center justify-center rounded-t-lg border text-[11px] font-semibold transition-all duration-150 ${
                              isBooked
                                ? 'cursor-not-allowed border-slate-200 bg-slate-200 text-slate-400 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-600'
                                : isSelected
                                ? 'scale-105 border-cinema-red bg-cinema-red text-white shadow-glowRed'
                                : `bg-cinema-surface text-cinema-text ${categoryStyles[seat.category] || ''}`
                            }`}
                          >
                            {seat.seatNumber}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <span className="w-6 text-center text-xs font-bold text-cinema-muted">
                    {rowLabel}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
