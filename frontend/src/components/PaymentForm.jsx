import { useState } from 'react';
import { FiCreditCard, FiGlobe, FiInfo, FiLock, FiSmartphone } from 'react-icons/fi';
import { formatCurrency } from '../utils/formatters';

const METHODS = [
  { id: 'UPI', label: 'UPI', icon: FiSmartphone, hint: 'Enter UPI ID (e.g. alex@okaxis)' },
  { id: 'CARD', label: 'Credit / Debit Card', icon: FiCreditCard, hint: 'Enter 16-digit demo card number' },
  { id: 'NET_BANKING', label: 'Net Banking', icon: FiGlobe, hint: 'Enter Bank Name (e.g. HDFC Bank)' },
];

export default function PaymentForm({ amount, onSubmit, processing = false }) {
  const [method, setMethod] = useState('UPI');
  const [identifier, setIdentifier] = useState('alex@okaxis');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('842');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [error, setError] = useState('');

  const handleMethodChange = (nextMethod) => {
    setMethod(nextMethod);
    setError('');
    if (nextMethod === 'UPI') setIdentifier('alex@okaxis');
    else if (nextMethod === 'CARD') setIdentifier('4532 8810 2294 4019');
    else setIdentifier('HDFC Bank');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('Please enter payment details.');
      return;
    }
    if (method === 'UPI' && !identifier.includes('@')) {
      setError('Please enter a valid UPI ID containing @.');
      return;
    }
    if (method === 'CARD' && identifier.replace(/\D/g, '').length < 12) {
      setError('Please enter at least 12 card digits for demo verification.');
      return;
    }
    setError('');
    onSubmit({
      paymentMethod: method,
      paymentIdentifier: identifier.trim(),
      simulateFailure,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="cinema-card space-y-6 p-6">
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-50 p-4 text-xs text-amber-900 dark:bg-amber-950/20 dark:text-amber-200">
        <FiInfo className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-[#F5C518]" />
        <div>
          <p className="font-bold text-amber-900 dark:text-[#F5C518]">
            Simulated Payment Gateway (Demo Mode)
          </p>
          <p className="mt-0.5 opacity-90">
            No real financial charge occurs. Choose a demonstration payment method below to confirm
            or simulate a failed transaction.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {METHODS.map((m) => {
          const Icon = m.icon;
          const active = method === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => handleMethodChange(m.id)}
              className={`flex items-center gap-2.5 rounded-xl border p-3.5 text-left text-sm font-semibold transition ${
                active
                  ? 'border-cinema-red bg-cinema-red/10 text-cinema-red'
                  : 'border-cinema-border bg-cinema-surface text-cinema-text/80 hover:border-cinema-red/50'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-muted">
            {method === 'UPI' ? 'UPI ID' : method === 'CARD' ? 'Card Number' : 'Bank Name'}
          </label>
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={METHODS.find((m) => m.id === method)?.hint}
            className="cinema-input"
          />
        </div>

        {method === 'CARD' && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-muted">
                Expiry (MM/YY)
              </label>
              <input
                type="text"
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                className="cinema-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinema-muted">
                CVV
              </label>
              <input
                type="password"
                maxLength={4}
                value={cvv}
                onChange={(e) => setCvv(e.target.value)}
                className="cinema-input"
              />
            </div>
          </div>
        )}

        <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-cinema-border bg-cinema-surface px-4 py-3 text-xs text-cinema-text/85">
          <input
            type="checkbox"
            checked={simulateFailure}
            onChange={(e) => setSimulateFailure(e.target.checked)}
            className="h-4 w-4 rounded border-slate-500 accent-cinema-red"
          />
          <span>Simulate gateway decline (test failed payment & automatic seat release)</span>
        </label>
      </div>

      {error && <p className="text-sm font-medium text-red-500">{error}</p>}

      <button
        type="submit"
        disabled={processing}
        className="btn-primary w-full justify-center py-3.5 text-base"
      >
        <FiLock className="h-4 w-4" />
        {processing
          ? 'Authorizing Simulated Payment...'
          : `Pay ${formatCurrency(amount)}`}
      </button>
    </form>
  );
}
