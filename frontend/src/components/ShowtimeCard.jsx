import { Link } from 'react-router-dom';
import { formatCurrency, formatTime } from '../utils/formatters';

export default function ShowtimeCard({ show }) {
  return (
    <Link
      to={`/shows/${show.id}/seats`}
      className="group flex flex-col items-start rounded-xl border border-cinema-border bg-cinema-surface px-4 py-3 transition-all hover:border-cinema-red hover:bg-cinema-elevated"
    >
      <div className="flex w-full items-center justify-between gap-3">
        <span className="font-display text-base font-bold text-cinema-text group-hover:text-cinema-red">
          {formatTime(show.startTime)}
        </span>
        <span className="rounded bg-cinema-card px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cinema-text/80">
          {show.screenType}
        </span>
      </div>
      <span className="mt-1 text-xs text-cinema-muted">{show.screenName}</span>
      <span className="mt-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
        From {formatCurrency(show.silverPrice)}
      </span>
    </Link>
  );
}
