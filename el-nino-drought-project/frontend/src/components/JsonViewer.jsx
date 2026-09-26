import React, { useState } from 'react';
import { RefreshCw, CheckCircle2, XCircle } from 'lucide-react';

export default function JsonViewer({ title, fetchFn, endpoint }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      setError(err.message || 'Failed to fetch API response');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="api-test-panel">
      <div className="api-test-header">
        <div className="api-endpoint-info">
          <span className="api-badge-method">GET</span>
          <code className="api-endpoint-path">{endpoint}</code>
          {title && <span className="api-endpoint-title">— {title}</span>}
        </div>
        <button
          onClick={handleFetch}
          disabled={loading}
          className="btn-fetch"
          title="Query live backend endpoint"
        >
          <RefreshCw size={14} className={loading ? 'spin' : ''} />
          {loading ? 'Calling...' : 'Fetch Live API'}
        </button>
      </div>

      {error && (
        <div className="api-error-box">
          <XCircle size={16} />
          <span>Error connecting to backend: {error}. Ensure Flask backend is running on port 5000.</span>
        </div>
      )}

      {data && (
        <div className="api-success-box">
          <div className="api-success-header">
            <CheckCircle2 size={16} className="text-success" />
            <span>Live Response from Flask API ({data.timestamp || 'OK'})</span>
          </div>
          <pre className="json-code-block">{JSON.stringify(data, null, 2)}</pre>
        </div>
      )}

      {!data && !error && (
        <div className="api-idle-box">
          Click <strong>Fetch Live API</strong> to test this endpoint from the running Flask server.
        </div>
      )}
    </div>
  );
}
