export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDuration(minutes) {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime(timeStr) {
  if (!timeStr) return '';
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = parseInt(hoursStr, 10);
  const minutes = minutesStr || '00';
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHours}:${minutes} ${suffix}`;
}

export function formatDateTime(dateTimeStr) {
  if (!dateTimeStr) return '';
  return new Date(dateTimeStr).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getFallbackPoster(title = 'CineBook') {
  const safe = encodeURIComponent(title.slice(0, 26));
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='500' height='750' viewBox='0 0 500 750'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='%2311141E'/><stop offset='100%' stop-color='%23251220'/></linearGradient></defs><rect width='500' height='750' fill='url(%23g)'/><rect x='24' y='24' width='452' height='702' rx='18' fill='none' stroke='%23F5C518' stroke-opacity='0.3' stroke-width='2'/><text x='250' y='360' text-anchor='middle' fill='%23F5C518' font-family='sans-serif' font-size='26' font-weight='700'>CINEBOOK</text><text x='250' y='405' text-anchor='middle' fill='%23E2E8F0' font-family='sans-serif' font-size='20'>${safe}</text></svg>`;
}

export function downloadDigitalTicket(booking) {
  const seatsText = (booking.seats || []).map((s) => `${s.seatCode} (${s.category})`).join(', ');
  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>CineBook Ticket - ${booking.bookingReference}</title>
  <style>
    body { font-family: Arial, sans-serif; background: #0f172a; color: #f8fafc; padding: 32px; }
    .ticket { max-width: 640px; margin: 0 auto; background: #111827; border: 2px solid #f5c518; border-radius: 16px; padding: 28px; }
    .brand { color: #e50914; font-size: 24px; font-weight: 800; letter-spacing: 1px; }
    .ref { color: #f5c518; font-weight: 700; margin-top: 6px; }
    .row { display: flex; justify-content: space-between; margin: 12px 0; border-bottom: 1px solid #1f2937; padding-bottom: 8px; }
    .label { color: #9ca3af; font-size: 13px; }
    .val { font-weight: 600; font-size: 14px; }
    .qr { text-align: center; margin-top: 20px; }
    .qr img { background: #fff; padding: 8px; border-radius: 8px; width: 160px; height: 160px; }
  </style>
</head>
<body>
  <div class="ticket">
    <div class="brand">CINEBOOK DIGITAL TICKET</div>
    <div class="ref">Booking ID: ${booking.bookingReference}</div>
    <div class="row"><span class="label">Movie</span><span class="val">${booking.movieTitle}</span></div>
    <div class="row"><span class="label">Theatre & Screen</span><span class="val">${booking.theatreName} (${booking.theatreCity}) • ${booking.screenName}</span></div>
    <div class="row"><span class="label">Date & Time</span><span class="val">${formatDate(booking.showDate)} at ${formatTime(booking.showStartTime)}</span></div>
    <div class="row"><span class="label">Seats</span><span class="val">${seatsText}</span></div>
    <div class="row"><span class="label">Amount Paid</span><span class="val">${formatCurrency(booking.totalAmount)} (${booking.payment?.status || booking.status})</span></div>
    ${booking.qrCodeBase64 ? `<div class="qr"><img src="${booking.qrCodeBase64}" alt="Ticket QR"/><div style="font-size:12px;color:#9ca3af;margin-top:6px;">Scan at Cinema Entrance</div></div>` : ''}
  </div>
</body>
</html>`;
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `CineBook-Ticket-${booking.bookingReference}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
