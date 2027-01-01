import { useCallback, useEffect, useRef, useState } from "react";
import axiosInstance, { getErrorMessage } from "../utils/axiosInstance";

/**
 * GET one or more endpoints and track loading/error state.
 * Pass a string for one URL or an array of URLs for parallel requests.
 */
export const useApi = (urls, { deps = [], initial = null, params } = {}) => {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const requestId = useRef(0);
  const key = JSON.stringify([urls, params]);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      const id = ++requestId.current;
      if (!silent) setLoading(true);
      setError(null);
      try {
        const list = Array.isArray(urls) ? urls : [urls];
        const responses = await Promise.all(list.map((u) => axiosInstance.get(u, { params })));
        if (id !== requestId.current) return;
        const payload = responses.map((r) => r.data);
        setData(Array.isArray(urls) ? payload : payload[0]);
      } catch (err) {
        if (id === requestId.current) setError(getErrorMessage(err));
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key]
  );

  useEffect(() => {
    load({ silent: data !== initial });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load, ...deps]);

  return { data, setData, loading, error, refetch: load };
};
