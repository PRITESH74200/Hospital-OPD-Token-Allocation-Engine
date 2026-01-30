/**
 * StatCard Component
 * Displays key statistics
 */

import React from 'react';
import '../styles/cards.css';

function StatCard({ title, value, icon, color = 'primary', trend = null }) {
  return (
    <div className={`stat-card stat-card-${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-content">
        <p className="stat-title">{title}</p>
        <h3 className="stat-value">{value}</h3>
        {trend && <p className="stat-trend">{trend}</p>}
      </div>
    </div>
  );
}

export default StatCard;
