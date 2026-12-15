import React, { useEffect, useState } from 'react';
import { Clock, Loader2, PlusCircle } from 'lucide-react';

function getSeverityMeta(value) {
  if (value <= 3) {
    return { label: 'Mild', className: 'severity-mild' };
  }
  if (value <= 6) {
    return { label: 'Moderate', className: 'severity-moderate' };
  }
  return { label: 'Severe', className: 'severity-severe' };
}

export default function SymptomForm({
  activePatientId,
  submitting,
  onSubmitSymptom,
  onValidationError,
}) {
  const [patientId, setPatientId] = useState(activePatientId);
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState(5);
  const [currentTime, setCurrentTime] = useState(() => new Date());

  // Sync form Patient ID when the user switches patients in the top lookup bar
  useEffect(() => {
    setPatientId(activePatientId);
  }, [activePatientId]);

  // Keep the automatic timestamp preview fresh every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const severityMeta = getSeverityMeta(severity);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedPatientId = patientId.trim();
    const trimmedDescription = description.trim();

    if (!trimmedPatientId) {
      onValidationError('Patient ID must not be empty.');
      return;
    }
    if (!trimmedDescription) {
      onValidationError('Symptom description must not be empty.');
      return;
    }

    const succeeded = await onSubmitSymptom({
      patient_id: trimmedPatientId,
      description: trimmedDescription,
      severity: Number(severity),
    });

    if (succeeded) {
      setDescription('');
      setSeverity(5);
    }
  };

  return (
    <section className="card" aria-label="Log a new symptom">
      <div className="card-header">
        <div className="card-title-group">
          <PlusCircle size={20} color="#0f766e" />
          <div>
            <h2 className="card-title">Log New Symptom</h2>
            <p className="card-subtitle">
              Record current symptoms with a 1–10 severity rating.
            </p>
          </div>
        </div>
      </div>

      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="symptom-patient-id" className="field-label">
            Patient ID
          </label>
          <input
            id="symptom-patient-id"
            type="text"
            className="text-input"
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            placeholder="e.g., DEMO-PATIENT-001"
            maxLength={100}
            required
          />
        </div>

        <div className="form-field">
          <div className="field-label-row">
            <label htmlFor="symptom-description" className="field-label">
              Symptom Description
            </label>
            <span className="field-hint">{description.length}/500</span>
          </div>
          <textarea
            id="symptom-description"
            className="textarea-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what you are experiencing (e.g., sharp migraine behind left eye, mild dizziness)..."
            maxLength={500}
            required
          />
        </div>

        <div className="form-field">
          <div className="field-label-row">
            <label htmlFor="symptom-severity" className="field-label">
              Severity Level
            </label>
            <span className={`severity-badge ${severityMeta.className}`}>
              {severity} / 10 — {severityMeta.label}
            </span>
          </div>
          <input
            id="symptom-severity"
            type="range"
            min="1"
            max="10"
            step="1"
            value={severity}
            onChange={(e) => setSeverity(Number(e.target.value))}
            className="severity-slider"
          />
          <div className="slider-scale" aria-hidden="true">
            <span>1 (Mild)</span>
            <span>5 (Moderate)</span>
            <span>10 (Severe)</span>
          </div>
        </div>

        <div className="form-field">
          <span className="field-label">Automatic Timestamp</span>
          <div className="timestamp-preview">
            <Clock size={16} />
            <span>
              Auto-recorded on submit ({currentTime.toLocaleString()})
            </span>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 size={16} className="spinner" />
              Saving Entry...
            </>
          ) : (
            <>
              <PlusCircle size={16} />
              Record Symptom
            </>
          )}
        </button>
      </form>
    </section>
  );
}
