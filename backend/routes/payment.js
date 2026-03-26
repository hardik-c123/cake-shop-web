const express = require('express');
const Stripe = require('stripe');
const Cake = require('../models/Cake');
const Order = require('../models/Order');

const router = express.Router();

const getStripeClient = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('Missing STRIPE_SECRET_KEY in backend environment.');
  }

  return new Stripe(process.env.STRIPE_SECRET_KEY);
};

const normalizeItems = (items = []) =>
  items
    .filter((item) => item && item.name && Number(item.quantity) > 0)
    .map((item) => ({
      cakeId: item.cakeId || null,
      name: String(item.name).trim(),
      price: Number(item.price),
      quantity: Number(item.quantity),
      image: item.image || ''
    }))
    .filter((item) => Number.isFinite(item.price) && item.price >= 0);

router.post('/create-checkout-session', async (req, res) => {
  try {
    const stripe = getStripeClient();
    const { customer, delivery, items } = req.body;
    const normalizedItems = normalizeItems(items);

    if (!customer?.name || !customer?.email || !customer?.phone) {
      return res.status(400).json({ message: 'Customer details are required.' });
    }

    if (!delivery?.date || !delivery?.timeSlot || !delivery?.address) {
      return res.status(400).json({ message: 'Delivery details are required.' });
    }

    if (normalizedItems.length === 0) {
      return res.status(400).json({ message: 'At least one valid item is required.' });
    }

    const subtotal = normalizedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = await Order.create({
      customer,
      delivery,
      items: normalizedItems,
      subtotal,
      paymentMethod: 'online',
      paymentStatus: 'pending',
      orderStatus: 'new',
      notificationMessage: `New order from ${customer.name} for ${delivery.date} at ${delivery.timeSlot}.`
    });

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: normalizedItems.map((item) => ({
        price_data: {
          currency: 'inr',
          product_data: {
            name: item.name,
            images: item.image ? [item.image] : undefined
          },
          unit_amount: Math.round(item.price * 100)
        },
        quantity: item.quantity
      })),
      mode: 'payment',
      customer_email: customer.email,
      metadata: {
        orderId: String(order._id),
        deliveryDate: delivery.date,
        deliveryTimeSlot: delivery.timeSlot
      },
      success_url: `${frontendUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${frontendUrl}/cancel?order_id=${order._id}`
    });

    order.stripeSessionId = session.id;
    await order.save();

    return res.status(200).json({
      id: session.id,
      url: session.url,
      orderId: order._id
    });
  } catch (err) {
    return res.status(500).json({ message: 'Unable to create checkout session', error: err.message });
  }
});

router.get('/session/:sessionId', async (req, res) => {
  try {
    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);
    const orderId = session.metadata?.orderId;

    let order = null;
    if (orderId) {
      order = await Order.findById(orderId);
    }

    if (order && session.payment_status === 'paid' && order.paymentStatus !== 'paid') {
      order.paymentStatus = 'paid';
      order.orderStatus = 'confirmed';
      order.notificationMessage = `Payment received for ${order.customer.name}. Delivery scheduled on ${order.delivery.date} at ${order.delivery.timeSlot}.`;
      await order.save();
    }

    return res.status(200).json({
      sessionId: session.id,
      paymentStatus: session.payment_status,
      order
    });
  } catch (err) {
    return res.status(500).json({ message: 'Unable to fetch payment session', error: err.message });
  }
});

router.post('/cancel/:orderId', async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.paymentStatus = 'failed';
    order.orderStatus = 'cancelled';
    order.notificationMessage = `Payment was cancelled for ${order.customer.name}.`;
    await order.save();

    return res.status(200).json(order);
  } catch (err) {
    return res.status(500).json({ message: 'Unable to cancel order', error: err.message });
  }
});

router.get('/catalog/:cakeId', async (req, res) => {
  try {
    const cake = await Cake.findById(req.params.cakeId);

    if (!cake) {
      return res.status(404).json({ message: 'Cake not found' });
    }

    return res.status(200).json(cake);
  } catch (err) {
    return res.status(500).json({ message: 'Unable to fetch cake', error: err.message });
  }
});

module.exports = router;
