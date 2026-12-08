import { useRef, useState } from 'react';
import { updateOrderStatus } from '../../services/api.js';
import { statuses } from '../../utils/orderStatus.js';
import Icon from '../ui/Icon.jsx';
import FeedbackMessage from '../ui/FeedbackMessage.jsx';

const actions = ['Iniciar preparación', 'Marcar como listo', 'Marcar como entregado'];

export default function OrderStatusAction({ order, onConfirmed }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);
  const position = statuses.indexOf(order.status);

  if (position === statuses.length - 1) {
    return <span className="delivered-label"><Icon name="check" size={16} />Pedido completado</span>;
  }
  if (position < 0) return null;

  async function advance() {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      const updated = await updateOrderStatus(order.id, statuses[position + 1]);
      onConfirmed(updated);
    } catch (failure) {
      setError(failure.message || 'No pudimos actualizar el pedido. Intentá nuevamente.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="order-action">
      {error && <FeedbackMessage kind="error">{error}</FeedbackMessage>}
      <button type="button" className="button button-secondary" disabled={busy} onClick={advance}>
        {busy ? 'Actualizando…' : actions[position]}
        <Icon name={position === 2 ? 'check' : 'arrow'} size={16} />
      </button>
    </div>
  );
}
