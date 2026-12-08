import useOrders from '../hooks/useOrders.js';
import OrderList from '../components/orders/OrderList.jsx';
import OrderForm from '../components/orders/OrderForm.jsx';
import OrderViewSelector from '../components/orders/OrderViewSelector.jsx';
import OrderStatusAction from '../components/orders/OrderStatusAction.jsx';
import Icon from '../components/ui/Icon.jsx';

export default function OrdersPage() {
  const { view, setView, orders, loading, error, reload, acceptOrder } = useOrders();

  return (
    <>
      <a className="skip-link" href="#pedidos">Ir a los pedidos</a>
      <header className="app-header">
        <div className="header-inner">
          <a className="brand" href="#pedidos" aria-label="Al paso, ir a pedidos">
            <span className="brand-icon"><Icon name="truck" size={30} /></span>
            <span>al paso<span className="brand-caption">FOOD TRUCK</span></span>
          </a>
          <span className="header-caption">De la cocina al mostrador</span>
          <span className="workspace-label"><span aria-hidden="true" />Tu espacio de trabajo</span>
        </div>
      </header>

      <main className="workspace" id="pedidos">
        <section className="page-intro" aria-labelledby="page-title">
          <div>
            <p className="eyebrow">GESTIÓN DE PEDIDOS</p>
            <h1 id="page-title">Tu cocina, en orden<span>.</span></h1>
            <p className="intro-description">Cada pedido en su lugar. Cada cliente, un paso más cerca.</p>
          </div>
          <div className="intro-stamp" aria-hidden="true">
            <Icon name="truck" size={56} />
            <span>HECHO AL PASO</span>
          </div>
        </section>

        <div className="workspace-grid">
          <aside className="form-column"><OrderForm onCreated={acceptOrder} /></aside>
          <section className="orders-panel" aria-labelledby="orders-heading">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">DE UN VISTAZO</p>
                <h2 id="orders-heading">Los pedidos <span className="count-badge">{loading || error ? '—' : orders.length}</span></h2>
              </div>
              <span className="arrival-note"><Icon name="clock" size={15} />Por orden de llegada</span>
            </div>
            <OrderViewSelector view={view} onSelect={setView} />
            <OrderList
              orders={orders}
              loading={loading}
              error={error}
              view={view}
              onRetry={reload}
              renderAction={order => <OrderStatusAction order={order} onConfirmed={acceptOrder} />}
            />
          </section>
        </div>

        <footer className="workspace-footer">
          <span>al paso / gestión de pedidos</span>
          <span>Más organización. Más sabor.</span>
        </footer>
      </main>
    </>
  );
}
