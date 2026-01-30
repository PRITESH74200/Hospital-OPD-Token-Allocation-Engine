/**
 * Dashboard Page
 * Main dashboard with OPD statistics and real-time updates
 */

import React, { useEffect, useState } from 'react';
import { dashboardAPI } from '../services/api';
import StatCard from '../components/StatCard';
import '../styles/dashboard.css';

function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [slots, setSlots] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [summaryRes, slotsRes, statsRes] = await Promise.all([
          dashboardAPI.getSummary(),
          dashboardAPI.getSlots(),
          dashboardAPI.getStatistics(),
        ]);

        setSummary(summaryRes.data.summary);
        setSlots(slotsRes.data.slots);
        setStatistics(statsRes.data.statistics);
      } catch (err) {
        setError('Failed to load dashboard data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="container">
        <h1>📊 OPD Dashboard</h1>

        {error && <div className="alert alert-error">{error}</div>}

        {summary && (
          <>
            {/* Key Statistics */}
            <div className="stats-grid">
              <StatCard
                title="Total Tokens"
                value={summary.totalTokens}
                icon="🎫"
                color="primary"
              />
              <StatCard
                title="Completed"
                value={summary.completedTokens}
                icon="✅"
                color="success"
              />
              <StatCard
                title="Pending"
                value={summary.pendingTokens}
                icon="⏳"
                color="warning"
              />
              <StatCard
                title="Occupancy"
                value={`${summary.occupancyPercentage}%`}
                icon="📈"
                color="secondary"
              />
            </div>

            {/* Slot Status Table */}
            <div className="card">
              <div className="card-header">
                <h2>📋 Today's Slots</h2>
              </div>
              <div className="card-body">
                <table className="slots-table">
                  <thead>
                    <tr>
                      <th>Doctor</th>
                      <th>Specialization</th>
                      <th>Time</th>
                      <th>Capacity</th>
                      <th>Occupancy</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {slots.map((slot) => (
                      <tr key={slot.id}>
                        <td className="font-weight-600">{slot.doctor}</td>
                        <td>{slot.specialization}</td>
                        <td>{slot.startTime} - {slot.endTime}</td>
                        <td>{slot.currentCount} / {slot.maxCapacity}</td>
                        <td>
                          <div className="progress-bar">
                            <div
                              className="progress-fill"
                              style={{ width: `${slot.occupancyPercentage}%` }}
                            ></div>
                            <span className="progress-text">{slot.occupancyPercentage}%</span>
                          </div>
                        </td>
                        <td>
                          <span className={`badge badge-${getStatusColor(slot.status)}`}>
                            {slot.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* System Statistics */}
            {statistics && (
              <div className="card">
                <div className="card-header">
                  <h2>📊 System Statistics</h2>
                </div>
                <div className="card-body">
                  <div className="stats-table">
                    <div className="stat-row">
                      <span>Total Doctors</span>
                      <strong>{statistics.totalDoctors}</strong>
                    </div>
                    <div className="stat-row">
                      <span>Total Patients</span>
                      <strong>{statistics.totalPatients}</strong>
                    </div>
                    <div className="stat-row">
                      <span>Total Slots</span>
                      <strong>{statistics.totalSlots}</strong>
                    </div>
                    <div className="stat-row">
                      <span>Total Tokens</span>
                      <strong>{statistics.totalTokens}</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function getStatusColor(status) {
  const colors = {
    scheduled: 'info',
    in_progress: 'warning',
    completed: 'success',
    cancelled: 'danger',
  };
  return colors[status] || 'info';
}

export default DashboardPage;
