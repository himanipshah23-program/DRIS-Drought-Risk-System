import React from 'react';
import { Loader2, Inbox, AlertTriangle, Info, RefreshCw } from 'lucide-react';

export default function StateFeedback({
  type = 'empty', // 'loading' | 'empty' | 'error' | 'insufficient'
  title,
  message,
  onRetry,
  className = ''
}) {
  if (type === 'loading') {
    return (
      <div className={`feedback-container feedback-loading ${className}`}>
        <Loader2 className="feedback-spinner text-accent" size={32} />
        <h4 className="feedback-title">{title || 'Loading Teleconnection Data...'}</h4>
        <p className="feedback-message">{message || 'Fetching time-series datasets and hydro-meteorological indices.'}</p>
      </div>
    );
  }

  if (type === 'error') {
    return (
      <div className={`feedback-container feedback-error ${className}`}>
        <AlertTriangle className="text-warning" size={32} />
        <h4 className="feedback-title">{title || 'Failed to Load Analysis'}</h4>
        <p className="feedback-message">{message || 'An error occurred while computing regional meteorological series.'}</p>
        {onRetry && (
          <button onClick={onRetry} className="btn-feedback-retry">
            <RefreshCw size={14} /> Retry Query
          </button>
        )}
      </div>
    );
  }

  if (type === 'insufficient') {
    return (
      <div className={`feedback-container feedback-insufficient ${className}`}>
        <Info className="text-accent" size={32} />
        <h4 className="feedback-title">{title || 'Insufficient Observational Data'}</h4>
        <p className="feedback-message">
          {message || 'The selected spatial domain requires a minimum 30-year continuous climatology baseline to compute standardized drought indices.'}
        </p>
      </div>
    );
  }

  // Default: empty
  return (
    <div className={`feedback-container feedback-empty ${className}`}>
      <Inbox className="text-muted" size={32} />
      <h4 className="feedback-title">{title || 'No Records Found'}</h4>
      <p className="feedback-message">{message || 'No observational records or forecast outputs available for the selected parameters.'}</p>
    </div>
  );
}
