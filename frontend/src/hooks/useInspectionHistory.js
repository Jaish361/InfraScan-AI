import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'infrascan_inspection_history';

export function useInspectionHistory() {
  const [history, setHistory] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.warn('Failed to load inspection history from localStorage:', e);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (e) {
      console.warn('Failed to save inspection history to localStorage:', e);
    }
  }, [history]);

  const addRecord = useCallback((entry) => {
    const record = {
      id: `insp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      filename: entry.filename || 'concrete_sample.jpg',
      thumbnail: entry.thumbnail || null,
      modelType: entry.modelType || 'dual',
      modelName: entry.modelName || 'Dual Model Analysis',
      prediction: entry.prediction, // 'Positive' or 'Negative'
      isCracked: entry.isCracked,
      confidence: entry.confidence, // e.g. 0.9999 or '100.0%'
      latencyMs: entry.latencyMs || 0,
      agreement: entry.agreement !== undefined ? entry.agreement : true,
      raw: entry.raw || null
    };

    setHistory((prev) => [record, ...prev.slice(0, 49)]); // keep up to 50 items
    return record;
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const removeRecord = useCallback((id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return {
    history,
    addRecord,
    clearHistory,
    removeRecord
  };
}
