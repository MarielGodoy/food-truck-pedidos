import useOrders from '../hooks/useOrders.js';
import OrderList from '../components/orders/OrderList.jsx';
import Icon from '../components/ui/Icon.jsx';

export default function OrdersPage() {
  const orders = useOrders();
  return <>
    <a className="skip-link" href="#pedidos">Ir a los pedidos</a>
    <header className="app-header"><div className="header-inner"><a className="brand" href="#pedidos" aria-label="Al paso, ir a pedidos"><span className="brand-icon"><Icon name="truck" size={30} /></span><span>al paso<span className="brand-caption">FOOD TRUCK</span></span></a><span className="header-caption">De la cocina al mostrador</span><span className="workspace-label"><span aria-hidden="true" />Tu espacio de trabajo</span></div></header>
    <main className="workspace" id="pedidos">
      <section className="page-intro" aria-labelledby="page-title"><div><p className="eyebrow">GESTIÓN DE PEDIDOS</p><h1 id="page-title">Tu cocina, en orden<span>.</span></h1><p className="intro-description">Cada pedido en su lugar. Cada cliente, un paso más cerca.</p></div><div className="intro-stamp" aria-hidden="true"><Icon name="truck" size={56} /><span>HECHO AL PASO</span></div></section>
      <div className="workspace-grid">
        <aside className="form-column"><div className="form-placeholder"><Icon name="plus" /><h2>Nuevo pedido</h2><p>La próxima historia incorporará el formulario.</p></div></aside>
        <section className="orders-panel" aria-labelledby="orders-heading"><div className="panel-heading"><div><p className="eyebrow">DE UN VISTAZO</p><h2 id="orders-heading">Los pedidos <span className="count-badge">{orders.loading || orders.error ? '—' : orders.orders.length}</span></h2></div><span className="arrival-note"><Icon name="clock" size={15} />Por orden de llegada</span></div><div className="view-selector" role="group" aria-label="Vista de pedidos"><button type="button" aria-pressed={orders.view === 'all'} onClick={() => orders.setView('all')}>Todos los pedidos</button></div><OrderList {...orders} onRetry={orders.reload} /></section>
      </div>
      <footer className="workspace-footer"><span>al paso / gestión de pedidos</span><span>Más organización. Más sabor.</span></footer>
    </main>
  </>;
}
