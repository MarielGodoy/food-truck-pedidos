import Icon from '../ui/Icon.jsx';

export default function ItemFields({ item, index, errors, disabled, onChange, onRemove }) {
  const prefix = 'item-' + item.id + '-';
  const field = (name, label, attributes = {}) => (
    <div className="field">
      <label htmlFor={prefix + name}>{label}</label>
      <input
        id={prefix + name}
        name={prefix + name}
        value={item[name]}
        onChange={event => onChange(item.id, name, event.target.value)}
        aria-invalid={Boolean(errors[prefix + name])}
        aria-describedby={errors[prefix + name] ? prefix + name + '-error' : undefined}
        required
        {...attributes}
      />
      {errors[prefix + name] && <p className="field-error" id={prefix + name + '-error'}>{errors[prefix + name]}</p>}
    </div>
  );

  return (
    <fieldset className="item-fields" disabled={disabled}>
      <legend>Ítem {index + 1}</legend>
      {field('name', 'Nombre del ítem', { placeholder: 'Ej. Hamburguesa completa', autoComplete: 'off' })}
      <div className="numeric-fields">
        {field('quantity', 'Cantidad', { inputMode: 'numeric' })}
        {field('unitPrice', 'Precio unitario ($)', { inputMode: 'decimal', placeholder: '0,00' })}
      </div>
      <button type="button" className="item-remove" onClick={() => onRemove(item.id)} aria-label={'Quitar ítem ' + (index + 1)}>
        <Icon name="trash" size={13} />Quitar ítem
      </button>
    </fieldset>
  );
}
