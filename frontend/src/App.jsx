import React, { useCallback, useEffect, useState } from 'react';
import { Stethoscope } from 'lucide-react';
import Header from './components/Header.jsx';
import NotificationBanner from './components/NotificationBanner.jsx';
import PatientSearchBar from './components/PatientSearchBar.jsx';
import SeverityChart from './components/SeverityChart.jsx';
import SummaryCards from './components/SummaryCards.jsx';
import SymptomForm from './components/SymptomForm.jsx';
import SymptomHistoryTable from './components/SymptomHistoryTable.jsx';
import {
  createSymptom,
  extractApiErrorMessage,
  fetchPatientAnalytics,
  fetchPatientSymptoms,
} from './services/api.js';

const DEMO_PATIENT_ID = 'DEMO-PATIENT-001';

function getInitialStateFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const patientParam = params.get('patient')?.trim();
  const modeParam = params.get('mode')?.trim().toLowerCase();

  return {
    patientId: patientParam || DEMO_PATIENT_ID,
    viewMode: modeParam === 'provider' ? 'provider' : 'patient',
  };
}

export default function App() {
  const initial = getInitialStateFromUrl();

  const [activePatientId, setActivePatientId] = useState(initial.patientId);
  const [viewMode, setViewMode] = useState(initial.viewMode);

  const [symptoms, setSymptoms] = useState([]);
  const [totalEntries, setTotalEntries] = useState(0);
  const [averageSeverity, setAverageSeverity] = useState(0);

  const [dailyAverages, setDailyAverages] = useState([]);
  const [entriesLast30Days, setEntriesLast30Days] = useState(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);

  const showNotification = useCallback((type, message) => {
    setNotification({ type, message });
  }, []);

  const loadPatientData = useCallback(
    async (patientIdToLoad) => {
      const cleaned = patientIdToLoad.trim();
      if (!cleaned) {
        showNotification('error', 'Patient ID must not be empty.');
        return;
      }

      setLoading(true);
      try {
        const [historyData, analyticsData] = await Promise.all([
          fetchPatientSymptoms(cleaned),
          fetchPatientAnalytics(cleaned),
        ]);

        setActivePatientId(historyData.patient_id);
        setSymptoms(historyData.symptoms || []);
        setTotalEntries(historyData.total_entries || 0);
        setAverageSeverity(historyData.average_severity || 0);

        setDailyAverages(analyticsData.daily_averages || []);
        setEntriesLast30Days(analyticsData.total_entries_last_30_days || 0);
      } catch (error) {
        showNotification('error', extractApiErrorMessage(error));
      } finally {
        setLoading(false);
      }
    },
    [showNotification]
  );

  useEffect(() => {
    loadPatientData(initial.patientId);
  }, [initial.patientId, loadPatientData]);

  const handleSelectPatient = (nextPatientId) => {
    const cleaned = nextPatientId.trim();
    if (!cleaned) {
      showNotification('error', 'Please enter a valid Patient ID.');
      return;
    }
    loadPatientData(cleaned);
  };

  const handleSubmitSymptom = async (payload) => {
    setSubmitting(true);
    try {
      const created = await createSymptom(payload);
      showNotification(
        'success',
        `Symptom recorded for ${created.patient_id} (Severity ${created.severity}/10).`
      );
      await loadPatientData(created.patient_id);
      return true;
    } catch (error) {
      showNotification('error', extractApiErrorMessage(error));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyShareLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('patient', activePatientId);
    url.searchParams.set('mode', 'provider');

    try {
      await navigator.clipboard.writeText(url.toString());
      showNotification(
        'success',
        `Copied shareable Provider Review link for ${activePatientId}.`
      );
    } catch {
      showNotification(
        'error',
        'Could not copy automatically. Share this URL: ' + url.toString()
      );
    }
  };

  return (
    <div className="app-shell">
      <Header
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        onCopyShareLink={handleCopyShareLink}
      />

      <main className="main-content">
        <NotificationBanner
          notification={notification}
          onDismiss={() => setNotification(null)}
        />

        {viewMode === 'provider' && (
          <div className="provider-banner" role="status">
            <Stethoscope size={18} />
            <span>
              <strong>Healthcare Provider Review Mode:</strong> Viewing shared
              symptom history and 30-day severity trends for{' '}
              <strong>{activePatientId}</strong> (read-only).
            </span>
          </div>
        )}

        <PatientSearchBar
          activePatientId={activePatientId}
          demoPatientId={DEMO_PATIENT_ID}
          loading={loading}
          onSelectPatient={handleSelectPatient}
          onRefresh={() => loadPatientData(activePatientId)}
        />

        <SummaryCards
          patientId={activePatientId}
          totalEntries={totalEntries}
          averageSeverity={averageSeverity}
          entriesLast30Days={entriesLast30Days}
          loading={loading}
        />

        <div
          className={`dashboard-grid ${
            viewMode === 'provider' ? 'full-width' : ''
          }`}
        >
          {viewMode === 'patient' && (
            <SymptomForm
              activePatientId={activePatientId}
              submitting={submitting}
              onSubmitSymptom={handleSubmitSymptom}
              onValidationError={(msg) => showNotification('error', msg)}
            />
          )}

          <SeverityChart data={dailyAverages} loading={loading} />
        </div>

        <SymptomHistoryTable
          symptoms={symptoms}
          patientId={activePatientId}
          loading={loading}
        />
      </main>

      <footer className="app-footer">
        HealthTrack Patient Symptom Tracking System — Built with React, FastAPI,
        SQLite &amp; Recharts
      </footer>
    </div>
  );
}
