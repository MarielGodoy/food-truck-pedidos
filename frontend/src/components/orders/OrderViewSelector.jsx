export default function OrderViewSelector({ view, onSelect }) {
  return (
    <div className="view-selector" role="group" aria-label="Vista de pedidos">
      <button type="button" aria-pressed={view === 'pending'} onClick={() => onSelect('pending')}>Solo pendientes</button>
      <button type="button" aria-pressed={view === 'all'} onClick={() => onSelect('all')}>Todos los pedidos</button>
    </div>
  );
}
