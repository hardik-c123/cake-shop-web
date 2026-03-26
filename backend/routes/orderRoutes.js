const express = require('express');
const Order = require('../models/Order');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Unable to fetch orders', error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    return res.status(200).json(order);
  } catch (err) {
    return res.status(500).json({ message: 'Unable to fetch order', error: err.message });
  }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const allowedStatuses = ['new', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    return res.status(200).json(order);
  } catch (err) {
    return res.status(500).json({ message: 'Unable to update order status', error: err.message });
  }
});

module.exports = router;
