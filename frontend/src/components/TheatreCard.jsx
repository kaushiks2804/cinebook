import { FiMapPin, FiMonitor, FiPhone } from 'react-icons/fi';

export default function TheatreCard({ theatre, onSelect, selected = false }) {
  return (
    <div
      onClick={onSelect ? () => onSelect(theatre) : undefined}
      className={`cinema-card flex flex-col justify-between p-5 transition-all ${
        onSelect ? 'cursor-pointer hover:border-cinema-red/60' : ''
      } ${selected ? 'border-cinema-red ring-1 ring-cinema-red' : ''}`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-cinema-text">{theatre.name}</h3>
          <span className="shrink-0 rounded-full bg-cinema-red/10 px-3 py-1 text-xs font-semibold text-cinema-red">
            {theatre.city}
          </span>
        </div>

        <p className="mt-2.5 flex items-start gap-2 text-sm text-cinema-muted">
          <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-cinema-red" />
          <span>{theatre.address}</span>
        </p>

        <p className="mt-2 flex items-center gap-2 text-sm text-cinema-muted">
          <FiPhone className="h-4 w-4 shrink-0 text-cinema-muted" />
          <span>{theatre.phone}</span>
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-cinema-border pt-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cinema-text/85">
          <FiMonitor className="h-3.5 w-3.5 text-cinema-gold" />
          {theatre.screenCount} {theatre.screenCount === 1 ? 'Screen' : 'Screens'}
        </span>
        {(theatre.screens || []).map((sc) => (
          <span
            key={sc.id}
            className="rounded border border-cinema-border bg-cinema-surface px-2 py-0.5 text-[11px] font-medium text-cinema-text/80"
          >
            {sc.screenType}
          </span>
        ))}
      </div>
    </div>
  );
}
