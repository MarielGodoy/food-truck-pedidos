import OrderCard from './OrderCard.jsx';
import FeedbackMessage from '../ui/FeedbackMessage.jsx';
import Icon from '../ui/Icon.jsx';

export default function OrderList({ orders, loading, error, view, onRetry, renderAction }) {
  if (loading && orders.length === 0) {
    return (
      <div className="list-loading">
        <FeedbackMessage>Cargando pedidos…</FeedbackMessage>
        <div className="skeleton-card" aria-hidden="true" />
        <div className="skeleton-card" aria-hidden="true" />
      </div>
    );
  }

  const failure = error && (
    <div className="list-error">
      <FeedbackMessage kind="error">{error}</FeedbackMessage>
      <button className="button button-secondary" onClick={onRetry}><Icon name="refresh" />Reintentar</button>
    </div>
  );
  if (error && orders.length === 0) return failure;

  if (orders.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-illustration"><Icon name="bag" size={44} /><span aria-hidden="true">✓</span></div>
        <h3>{view === 'pending' ? 'No hay pedidos pendientes' : 'Todavía no hay pedidos'}</h3>
        <p>{view === 'pending' ? 'La cocina está al día. Los próximos pedidos aparecerán acá.' : 'Todo empieza con el primer pedido. Registralo en el formulario.'}</p>
      </div>
    );
  }

  return (
    <div className="order-list">
      {failure}
      {loading && <FeedbackMessage>Actualizando pedidos…</FeedbackMessage>}
      {orders.map(order => <OrderCard key={order.id} order={order}>{renderAction?.(order)}</OrderCard>)}
    </div>
  );
}
