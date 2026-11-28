/**
 * InfraScan API Client Service
 * Interacts with FastAPI backend for health, metrics, and inference.
 */

import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Accept': 'application/json',
  },
});

/**
 * Extracts a human-readable error message from backend responses.
 */
export function getApiErrorMessage(error) {
  if (error.response?.data?.detail) {
    const detail = error.response.data.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) return detail.map(d => d.msg || JSON.stringify(d)).join(', ');
    return JSON.stringify(detail);
  }
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message) {
    if (error.message.includes('Network Error')) {
      return 'Cannot reach backend server. Please verify FastAPI is running on port 8000.';
    }
    return error.message;
  }
  return 'An unexpected error occurred during analysis.';
}

/**
 * Checks system operational status and model readiness.
 */
export async function getSystemHealth() {
  try {
    const response = await apiClient.get('/health');
    return response.data;
  } catch (error) {
    console.warn('InfraScan Backend Health check error:', error.message);
    return {
      status: 'offline',
      service: 'InfraScan AI',
      models_ready: false,
      active_models: [],
      error: getApiErrorMessage(error)
    };
  }
}

/**
 * Retrieves precomputed model evaluation metrics from reports.
 */
export async function getModelMetrics() {
  try {
    const response = await apiClient.get('/metrics');
    return response.data;
  } catch (error) {
    console.warn('Failed to fetch metrics from backend:', error.message);
    return null;
  }
}

/**
 * Runs surface classification using specified model ('cnn' or 'yolo').
 * @param {File|Blob} file Image file to classify.
 * @param {string} model Target architecture ('cnn' or 'yolo').
 */
export async function predictSurface(file, model = 'cnn') {
  const formData = new FormData();
  formData.append('file', file, file.name || 'image.jpg');
  formData.append('model', model);

  const response = await apiClient.post('/predict', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
}

/**
 * Runs inference using the Baseline CNN model.
 * @param {File|Blob} file Image file to classify.
 */
export async function predictCNN(file) {
  const formData = new FormData();
  formData.append('file', file, file.name || 'image.jpg');

  const response = await apiClient.post('/predict/cnn', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
}

/**
 * Runs inference using the YOLO11n classification model.
 * @param {File|Blob} file Image file to classify.
 */
export async function predictYOLO(file) {
  const formData = new FormData();
  formData.append('file', file, file.name || 'image.jpg');

  const response = await apiClient.post('/predict/yolo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
}

/**
 * Runs dual-model comparative inference (Baseline CNN vs YOLO11n).
 * @param {File|Blob} file Image file to classify.
 */
export async function predictCompare(file) {
  const formData = new FormData();
  formData.append('file', file, file.name || 'image.jpg');

  const response = await apiClient.post('/predict/compare', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
}

export default apiClient;
