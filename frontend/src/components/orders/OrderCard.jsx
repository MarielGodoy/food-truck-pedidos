import { formatDate, formatMoney } from '../../utils/formatters.js';
import { statuses, statusLabel } from '../../utils/orderStatus.js';
import Icon from '../ui/Icon.jsx';

export default function OrderCard({ order, children }) {
  const referenceId = 'order-reference-' + order.id;

  return (
    <article className="order-card" aria-label={'Pedido de ' + order.customerName} aria-describedby={referenceId}>
      <header className="order-card-header">
        <div className="customer-heading">
          <div className="customer-avatar" aria-hidden="true">{order.customerName.slice(0, 1).toLocaleUpperCase('es-AR')}</div>
          <div>
            <h3>{order.customerName}</h3>
            <span className="order-reference" id={referenceId}>Pedido #{order.id.slice(-6).toUpperCase()}</span>
          </div>
        </div>
        <span className={'status-badge status-' + statuses.indexOf(order.status)} aria-live="polite">
          <span aria-hidden="true" />{statusLabel(order.status)}
        </span>
      </header>

      <ul className="order-items">
        {order.items.map((item, index) => (
          <li key={index}>
            <span className="item-name"><strong className="item-quantity">{item.quantity} ×</strong><span>{item.name}</span></span>
            <span className="item-price">{formatMoney(item.unitPrice)}</span>
          </li>
        ))}
      </ul>
      <div className="order-card-date">
        <Icon name="clock" size={14} />
        <time dateTime={order.createdAt}>{formatDate(order.createdAt)}</time>
      </div>
      <footer className="order-card-footer">
        <div><span className="total-label">Total del pedido</span><strong className="order-total">{formatMoney(order.total)}</strong></div>
        {children}
      </footer>
    </article>
  );
}
