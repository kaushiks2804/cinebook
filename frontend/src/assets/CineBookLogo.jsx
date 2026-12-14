export default function CineBookLogo({ className = 'h-8 w-8', lightText = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="cbBrandGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F84464" />
            <stop offset="100%" stopColor="#C4242B" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill="url(#cbBrandGrad)" />
        <path
          d="M11 13C11 11.8954 11.8954 11 13 11H27C28.1046 11 29 11.8954 29 13V16.5C27.6193 16.5 26.5 17.6193 26.5 19C26.5 20.3807 27.6193 21.5 29 21.5V27C29 28.1046 28.1046 29 27 29H13C11.8954 29 11 28.1046 11 27V21.5C12.3807 21.5 13.5 20.3807 13.5 19C13.5 17.6193 12.3807 16.5 11 16.5V13Z"
          stroke="#FFFFFF"
          strokeWidth="2.2"
        />
        <path d="M17.5 16L23.5 19.5L17.5 23V16Z" fill="#F5C518" />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display text-xl font-extrabold tracking-tight ${
            lightText ? 'text-white' : 'text-cinema-text'
          }`}
        >
          Cine<span className="text-cinema-red">Book</span>
        </span>
        <span
          className={`text-[10px] font-semibold uppercase tracking-[0.22em] ${
            lightText ? 'text-slate-300' : 'text-cinema-muted'
          }`}
        >
          Premiere
        </span>
      </div>
    </div>
  );
}
