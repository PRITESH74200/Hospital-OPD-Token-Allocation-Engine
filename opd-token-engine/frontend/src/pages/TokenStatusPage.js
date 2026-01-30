import React, { useState, useEffect } from 'react';
import { tokenAPI } from '../services/api';
import '../styles/dashboard.css';

const TokenStatusPage = () => {
  const [tokenNumber, setTokenNumber] = useState('');
  const [tokenDetails, setTokenDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCheckStatus = async (e) => {
    e.preventDefault();
    if (!tokenNumber) return;

    setLoading(true);
    setError('');
    setTokenDetails(null);

    try {
      // Search token by number
      const response = await tokenAPI.getTokenByNumber(tokenNumber);
      if (response.data.success) {
        setTokenDetails(response.data.token);
      }
    } catch (err) {
      setError('Token not found or invalid. Please check your token number.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Check Your Token Status</h1>
        <p>Monitor your position in the queue and estimated waiting time.</p>
      </div>

      <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <form onSubmit={handleCheckStatus}>
          <div className="form-group">
            <label>Enter Token Number (e.g., OPD-2401-123)</label>
            <input
              type="text"
              placeholder="Enter your token number"
              value={tokenNumber}
              onChange={(e) => setTokenNumber(e.target.value)}
              className="form-control"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Checking...' : 'Check Status'}
          </button>
        </form>

        {error && <div className="error-message" style={{ marginTop: '20px' }}>{error}</div>}

        {tokenDetails && (
          <div className="token-details-card" style={{ 
            marginTop: '30px', 
            padding: '20px', 
            border: '2px solid #2d6a4f', 
            borderRadius: '8px',
            backgroundColor: '#f8f9fa'
          }}>
            <h3 style={{ color: '#2d6a4f', borderBottom: '1px solid #ddd', paddingBottom: '10px' }}>
              Token: {tokenDetails.tokenNumber}
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '15px' }}>
              <div>
                <strong>Patient:</strong> {tokenDetails.patient?.name || 'N/A'}
              </div>
              <div>
                <strong>Doctor:</strong> {tokenDetails.doctor?.name || 'N/A'}
              </div>
              <div>
                <strong>Slot Time:</strong> {tokenDetails.slot?.startTime} - {tokenDetails.slot?.endTime}
              </div>
              <div>
                <strong>Status:</strong> 
                <span className={`status-badge status-${tokenDetails.status}`}>
                  {tokenDetails.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              <div>
                <strong>Queue Position:</strong> 
                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1b4332' }}>
                  #{tokenDetails.sequenceNumber}
                </span>
              </div>
              <div>
                <strong>Est. Wait Time:</strong> 
                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1b4332' }}>
                  {tokenDetails.waitingTime} mins
                </span>
              </div>
            </div>

            {tokenDetails.slot?.delayMinutes > 0 && (
              <div style={{ 
                marginTop: '15px', 
                padding: '10px', 
                backgroundColor: '#fff3cd', 
                color: '#856404', 
                borderRadius: '4px',
                border: '1px solid #ffeeba'
              }}>
                ⚠️ Doctor is delayed by {tokenDetails.slot.delayMinutes} minutes.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TokenStatusPage;
