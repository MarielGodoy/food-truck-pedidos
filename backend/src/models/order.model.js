import mongoose from 'mongoose';

export const ORDER_STATUSES = Object.freeze(['recibido', 'en preparación', 'listo', 'entregado']);

const itemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
  unitPrice: { type: Number, required: true, min: 0, validate: Number.isFinite },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  customerName: { type: String, required: true, trim: true },
  items: { type: [itemSchema], required: true, validate: (items) => items.length > 0 },
  total: { type: Number, required: true, min: 0, immutable: true, validate: Number.isFinite },
  status: { type: String, enum: ORDER_STATUSES, required: true, default: 'recibido' },
  createdAt: { type: Date, required: true, default: Date.now, immutable: true },
}, {
  toJSON: {
    versionKey: false,
    transform(_document, value) {
      value.id = value._id.toString();
      delete value._id;
      return value;
    },
  },
});

orderSchema.index({ createdAt: 1, _id: 1 });
export const Order = mongoose.model('Order', orderSchema);
