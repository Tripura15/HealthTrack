import React, { useEffect, useState } from 'react';
import { RefreshCw, Search, Sparkles } from 'lucide-react';

export default function PatientSearchBar({
  activePatientId,
  demoPatientId,
  loading,
  onSelectPatient,
  onRefresh,
}) {
  const [inputValue, setInputValue] = useState(activePatientId);

  useEffect(() => {
    setInputValue(activePatientId);
  }, [activePatientId]);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSelectPatient(inputValue);
  };

  return (
    <section className="card" aria-label="Patient record selector">
      <div className="search-bar">
        <div>
          <h2 className="card-title">Active Patient Record</h2>
          <p className="card-subtitle">
            Search any Patient ID to log symptoms or review historical records.
          </p>
        </div>

        <form className="search-form" onSubmit={handleSubmit}>
          <div className="input-with-icon">
            <Search size={16} className="input-icon" />
            <input
              type="text"
              className="text-input with-icon"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Enter Patient ID (e.g., DEMO-PATIENT-001)"
              aria-label="Patient ID lookup"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            Load Records
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            disabled={loading}
            onClick={() => onSelectPatient(demoPatientId)}
          >
            <Sparkles size={15} />
            Demo Patient
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            disabled={loading}
            onClick={onRefresh}
            title="Refresh symptom history and chart"
          >
            <RefreshCw size={15} className={loading ? 'spinner' : ''} />
            Refresh
          </button>
        </form>
      </div>
    </section>
  );
}
