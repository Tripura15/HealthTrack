import React from 'react';
import { ClipboardX, FileText, Loader2 } from 'lucide-react';

function getSeverityBadgeClass(severity) {
  if (severity <= 3) return 'severity-mild';
  if (severity <= 6) return 'severity-moderate';
  return 'severity-severe';
}

function getSeverityLabel(severity) {
  if (severity <= 3) return 'Mild';
  if (severity <= 6) return 'Moderate';
  return 'Severe';
}

function formatTimestamp(isoString) {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }
  return parsed.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function SymptomHistoryTable({ symptoms, patientId, loading }) {
  return (
    <section className="card" aria-label="Symptom history table">
      <div className="card-header">
        <div className="card-title-group">
          <FileText size={20} color="#0f766e" />
          <div>
            <h2 className="card-title">Symptom History</h2>
            <p className="card-subtitle">
              Chronological timeline for <strong>{patientId}</strong> — oldest
              entries first, latest entries at the bottom.
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="state-box">
          <Loader2 size={28} className="spinner" color="#0f766e" />
          <p className="state-desc">Loading symptom history...</p>
        </div>
      ) : symptoms.length === 0 ? (
        <div className="state-box">
          <ClipboardX size={34} color="#94a3b8" />
          <p className="state-title">No symptom entries recorded yet</p>
          <p className="state-desc">
            No records were found for Patient ID <strong>{patientId}</strong>.
            Use the symptom form to log a new entry or load the demo patient.
          </p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="symptom-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Recorded Timestamp</th>
                <th>Patient ID</th>
                <th>Symptom Description</th>
                <th>Severity</th>
              </tr>
            </thead>
            <tbody>
              {symptoms.map((entry, index) => (
                <tr key={entry.id}>
                  <td>
                    <span className="order-pill">{index + 1}</span>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {formatTimestamp(entry.timestamp)}
                  </td>
                  <td style={{ fontWeight: 600 }}>{entry.patient_id}</td>
                  <td>{entry.description}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <span
                      className={`severity-badge ${getSeverityBadgeClass(
                        entry.severity
                      )}`}
                    >
                      {entry.severity} / 10 ({getSeverityLabel(entry.severity)})
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
