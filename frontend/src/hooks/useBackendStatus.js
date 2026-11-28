import { useState, useEffect } from 'react';
import { getSystemHealth, getModelMetrics } from '../services/api';

export function useBackendStatus() {
  const [health, setHealth] = useState({
    status: 'checking',
    models_ready: false,
    active_models: []
  });
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkStatus = async () => {
    try {
      const healthData = await getSystemHealth();
      setHealth(healthData);
      
      const metricsData = await getModelMetrics();
      if (metricsData) {
        setMetrics(metricsData);
      }
    } catch (err) {
      setHealth({
        status: 'offline',
        models_ready: false,
        active_models: []
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkStatus();
    // Refresh status every 15 seconds
    const interval = setInterval(checkStatus, 15000);
    return () => clearInterval(interval);
  }, []);

  return { health, metrics, loading, refresh: checkStatus };
}
