import { useRef, useState } from 'react';
import { createOrder } from '../services/api.js';
import { validateOrderForm } from '../utils/orderValidation.js';

export default function useOrderForm(onCreated) {
  const nextId = useRef(2);
  const blankItem = () => ({ id: nextId.current++, name: '', quantity: '1', unitPrice: '' });
  const [customerName, setCustomerName] = useState('');
  const [items, setItems] = useState([{ id: 1, name: '', quantity: '1', unitPrice: '' }]);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [invalidSubmission, setInvalidSubmission] = useState(0);
  const inFlight = useRef(false);

  function clearError(key) {
    setErrors(current => { const next = { ...current }; delete next[key]; return next; });
    setNotice(null);
  }
  function changeCustomer(value) { setCustomerName(value); clearError('customerName'); }
  function changeItem(id, field, value) {
    setItems(current => current.map(item => item.id === id ? { ...item, [field]: value } : item));
    clearError('item-' + id + '-' + field);
  }
  function addItem() { setItems(current => [...current, blankItem()]); clearError('items'); }
  function removeItem(id) {
    setItems(current => current.filter(item => item.id !== id));
    setErrors(current => Object.fromEntries(Object.entries(current).filter(([key]) => !key.startsWith('item-' + id + '-'))));
    setNotice(null);
  }

  async function submit() {
    if (inFlight.current) return;
    const validated = validateOrderForm(customerName, items);
    setErrors(validated.errors);
    setNotice(null);
    if (Object.keys(validated.errors).length) { setInvalidSubmission(value => value + 1); return; }
    inFlight.current = true;
    setSubmitting(true);
    try {
      const confirmed = await createOrder(validated.input);
      onCreated(confirmed);
      setCustomerName('');
      setItems([blankItem()]);
      setNotice({ kind: 'success', message: 'Pedido registrado correctamente.' });
    } catch (error) {
      setNotice({ kind: 'error', message: error.message || 'No pudimos registrar el pedido. Intentá nuevamente.' });
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  return { customerName, items, errors, notice, submitting, invalidSubmission, changeCustomer, changeItem, addItem, removeItem, submit };
}
