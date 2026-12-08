import { useCallback, useEffect, useRef, useState } from 'react';
import { listOrders } from '../services/api.js';

export default function useOrders() {
  const [view, setView] = useState('pending');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const generation = useRef(0);
  const currentView = useRef(view);
  currentView.current = view;
  const reload = useCallback(() => setRevision(value => value + 1), []);

  const selectView = useCallback(next => {
    if (next === currentView.current) return;
    currentView.current = next;
    generation.current++;
    setOrders([]);
    setError('');
    setLoading(true);
    setView(next);
  }, []);

  const acceptOrder = useCallback(order => {
    // Una consulta anterior a esta confirmación ya no puede reemplazarla.
    generation.current++;
    setOrders(current => {
      const remaining = current.filter(entry => entry.id !== order.id);
      if (currentView.current === 'pending' && order.status === 'entregado') return remaining;
      return [...remaining, order].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
    });
    setError('');
    setLoading(false);
    reload();
  }, [reload]);

  useEffect(() => {
    const controller = new AbortController();
    const current = ++generation.current;
    setLoading(true);
    setError('');
    (async () => {
      try {
        const data = await listOrders(view, { signal: controller.signal });
        if (current === generation.current && !controller.signal.aborted) setOrders(data);
      } catch (failure) {
        if (current === generation.current && !controller.signal.aborted) setError(failure.message);
      } finally {
        if (current === generation.current && !controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, [view, revision]);

  return { view, setView: selectView, orders, loading, error, reload, acceptOrder };
}
