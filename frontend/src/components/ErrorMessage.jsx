import { FiAlertTriangle, FiRefreshCw } from 'react-icons/fi';

export default function ErrorMessage({ message, onRetry }) {
  if (!message) return null;

  return (
    <div className="rounded-xl border border-red-500/30 bg-red-50 p-5 text-red-900 dark:bg-red-950/30 dark:text-red-200">
      <div className="flex items-start gap-3">
        <FiAlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-500 dark:text-red-400" />
        <div className="flex-1">
          <p className="text-sm font-semibold text-red-950 dark:text-red-100">
            Unable to complete request
          </p>
          <p className="mt-1 text-sm text-red-800/90 dark:text-red-200/80">{message}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
            >
              <FiRefreshCw className="h-3.5 w-3.5" />
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
