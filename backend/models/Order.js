const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const deliverySchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    address: { type: String, required: true, trim: true },
    notes: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const orderItemSchema = new mongoose.Schema(
  {
    cakeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Cake', default: null },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    image: { type: String, trim: true, default: '' }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    customer: { type: customerSchema, required: true },
    delivery: { type: deliverySchema, required: true },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (value) => Array.isArray(value) && value.length > 0,
        message: 'At least one order item is required.'
      }
    },
    subtotal: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ['online'],
      default: 'online'
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending'
    },
    orderStatus: {
      type: String,
      enum: ['new', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'],
      default: 'new'
    },
    stripeSessionId: { type: String, trim: true, default: '' },
    notificationMessage: { type: String, trim: true, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
