import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://127.0.0.1:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Convert Axios or FastAPI errors into a clear, user-friendly message.
 */
export function extractApiErrorMessage(error) {
  if (error.response) {
    const detail = error.response.data?.detail;
    if (typeof detail === 'string' && detail.trim()) {
      return detail;
    }
    if (Array.isArray(detail) && detail.length > 0) {
      return detail.map((item) => item.msg || String(item)).join('; ');
    }
    return `Server responded with status ${error.response.status}.`;
  }

  if (error.request) {
    return 'Network error: Unable to reach the HealthTrack backend server. Please verify the API is running.';
  }

  return error.message || 'An unexpected error occurred.';
}

/**
 * Submit a new symptom entry to POST /api/symptoms.
 */
export async function createSymptom({ patient_id, description, severity }) {
  const response = await apiClient.post('/api/symptoms', {
    patient_id,
    description,
    severity: Number(severity),
  });
  return response.data;
}

/**
 * Retrieve all symptoms for a patient in ascending timestamp order.
 */
export async function fetchPatientSymptoms(patientId) {
  const encodedId = encodeURIComponent(patientId.trim());
  const response = await apiClient.get(`/api/symptoms/${encodedId}`);
  return response.data;
}

/**
 * Retrieve 30-day daily average severity analytics for a patient.
 */
export async function fetchPatientAnalytics(patientId) {
  const encodedId = encodeURIComponent(patientId.trim());
  const response = await apiClient.get(`/api/analytics/${encodedId}`);
  return response.data;
}
