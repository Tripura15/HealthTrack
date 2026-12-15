import React from 'react';
import { Activity, CalendarDays, ClipboardList } from 'lucide-react';

export default function SummaryCards({
  patientId,
  totalEntries,
  averageSeverity,
  entriesLast30Days,
  loading,
}) {
  const formattedAvg =
    totalEntries > 0 ? `${Number(averageSeverity).toFixed(2)} / 10` : '—';

  return (
    <section className="summary-grid" aria-label="Dashboard overview metrics">
      <div className="stat-card">
        <div>
          <p className="stat-label">Total Symptom Entries</p>
          <p className="stat-value">{loading ? '...' : totalEntries}</p>
          <p className="stat-meta">Patient: {patientId}</p>
        </div>
        <div className="stat-icon stat-icon-teal" aria-hidden="true">
          <ClipboardList size={22} />
        </div>
      </div>

      <div className="stat-card">
        <div>
          <p className="stat-label">Average Severity</p>
          <p className="stat-value">{loading ? '...' : formattedAvg}</p>
          <p className="stat-meta">Across all recorded entries (1–10 scale)</p>
        </div>
        <div className="stat-icon stat-icon-sky" aria-hidden="true">
          <Activity size={22} />
        </div>
      </div>

      <div className="stat-card">
        <div>
          <p className="stat-label">Last 30 Days Activity</p>
          <p className="stat-value">{loading ? '...' : entriesLast30Days}</p>
          <p className="stat-meta">Entries included in 30-day trend chart</p>
        </div>
        <div className="stat-icon stat-icon-amber" aria-hidden="true">
          <CalendarDays size={22} />
        </div>
      </div>
    </section>
  );
}
