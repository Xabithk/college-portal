import { useState, useEffect, useCallback } from 'react';

export const useApi = (apiFunc, params = null, immediate = true) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const execute = useCallback(
    async (overrideParams = null) => {
      setLoading(true);
      setError(null);
      try {
        const p = overrideParams !== null ? overrideParams : params;
        const res = await apiFunc(p);
        setData(res.data);
        return res.data;
      } catch (err) {
        setError(err.response?.data || err.message || 'An error occurred');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [apiFunc, JSON.stringify(params)]
  );

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { data, loading, error, refetch: execute, setData };
};
