import { useEffect, useRef } from 'react';
import useOrderForm from '../../hooks/useOrderForm.js';
import ItemFields from './ItemFields.jsx';
import Icon from '../ui/Icon.jsx';
import FeedbackMessage from '../ui/FeedbackMessage.jsx';

export default function OrderForm({ onCreated }) {
  const form = useOrderForm(onCreated);
  const formElement = useRef(null);
  useEffect(() => {
    if (!form.invalidSubmission) return;
    const first = Object.keys(form.errors)[0];
    formElement.current?.elements.namedItem(first === 'items' ? 'addItem' : first)?.focus();
  }, [form.invalidSubmission]);

  return (
    <>
      <form
        className="order-form"
        ref={formElement}
        aria-labelledby="form-heading"
        noValidate
        onSubmit={event => { event.preventDefault(); form.submit(); }}
      >
        <div className="form-heading">
          <span className="form-heading-icon"><Icon name="plus" size={22} /></span>
          <div><h2 id="form-heading">Nuevo pedido</h2><p>Un buen servicio empieza acá.</p></div>
        </div>
        <div className="form-body">
          <div className="field">
            <label htmlFor="customerName">Nombre del cliente</label>
            <input
              id="customerName"
              name="customerName"
              placeholder="¿Para quién es el pedido?"
              autoComplete="off"
              required
              value={form.customerName}
              disabled={form.submitting}
              onChange={event => form.changeCustomer(event.target.value)}
              aria-invalid={Boolean(form.errors.customerName)}
              aria-describedby={form.errors.customerName ? 'customerName-error' : undefined}
            />
            {form.errors.customerName && <p className="field-error" id="customerName-error">{form.errors.customerName}</p>}
          </div>

          <div className="items-heading"><span>¿Qué va a llevar?</span><span>{form.items.length} {form.items.length === 1 ? 'ítem' : 'ítems'}</span></div>
          {form.items.map((item, index) => (
            <ItemFields
              key={item.id}
              item={item}
              index={index}
              errors={form.errors}
              disabled={form.submitting}
              onChange={form.changeItem}
              onRemove={form.removeItem}
            />
          ))}
          {form.errors.items && <p className="field-error" id="items-error">{form.errors.items}</p>}
          <button
            className="button button-secondary add-item"
            type="button"
            name="addItem"
            onClick={form.addItem}
            disabled={form.submitting}
            aria-describedby={form.errors.items ? 'items-error' : undefined}
          >
            <Icon name="plus" size={16} />Agregar ítem
          </button>

          <p className="form-total-note">
            <Icon name="bag" size={16} />
            <span>El total se confirma al registrar el pedido.<br />Todos los importes están en pesos argentinos.</span>
          </p>
          {form.notice && <div className="form-feedback"><FeedbackMessage kind={form.notice.kind}>{form.notice.message}</FeedbackMessage></div>}
          <button className="button button-primary form-submit" type="submit" disabled={form.submitting}>
            <span>{form.submitting ? 'Registrando pedido…' : 'Registrar pedido'}</span><Icon name="arrow" size={17} />
          </button>
          <p className="form-legend">Todos los campos son obligatorios.</p>
        </div>
      </form>
      <div className="form-note"><Icon name="check" size={17} /><p>Primero recibido, después preparado.<br />Vos cocinás; acá mantenés el orden.</p></div>
    </>
  );
}
