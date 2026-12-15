import React from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Loader2, TrendingUp } from 'lucide-react';

function formatShortDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const point = payload[0].payload;
  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '10px',
        padding: '0.65rem 0.85rem',
        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
        fontSize: '0.85rem',
      }}
    >
      <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '0.2rem' }}>
        {label}
      </div>
      <div style={{ color: '#0f766e', fontWeight: 600 }}>
        Avg Severity: {Number(point.average_severity).toFixed(2)} / 10
      </div>
      <div style={{ color: '#64748b', fontSize: '0.78rem' }}>
        {point.entry_count} {point.entry_count === 1 ? 'entry' : 'entries'} logged
      </div>
    </div>
  );
}

export default function SeverityChart({ data, loading }) {
  return (
    <section className="card" aria-label="30-day severity trend chart">
      <div className="card-header">
        <div className="card-title-group">
          <TrendingUp size={20} color="#0284c7" />
          <div>
            <h2 className="card-title">
              Average Daily Severity Trend (Last 30 Days)
            </h2>
            <p className="card-subtitle">
              Daily mean symptom severity on a 1–10 scale over the past 30 days.
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="state-box">
          <Loader2 size={28} className="spinner" color="#0f766e" />
          <p className="state-desc">Loading 30-day severity analytics...</p>
        </div>
      ) : data.length === 0 ? (
        <div className="state-box">
          <TrendingUp size={32} color="#94a3b8" />
          <p className="state-title">No trend data for the last 30 days</p>
          <p className="state-desc">
            Once symptoms are logged within the past 30 days, the daily average
            severity trend line will appear here.
          </p>
        </div>
      ) : (
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 12, right: 20, left: 0, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="date"
                tickFormatter={formatShortDate}
                tick={{ fontSize: 12, fill: '#64748b' }}
                stroke="#cbd5e1"
              />
              <YAxis
                domain={[1, 10]}
                ticks={[1, 2, 4, 6, 8, 10]}
                tick={{ fontSize: 12, fill: '#64748b' }}
                stroke="#cbd5e1"
                width={34}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="average_severity"
                stroke="#0f766e"
                strokeWidth={3}
                dot={{ r: 4, fill: '#0f766e', strokeWidth: 2, stroke: '#ffffff' }}
                activeDot={{ r: 6, fill: '#0284c7' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
