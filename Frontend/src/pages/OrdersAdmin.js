import React, { useEffect, useState } from 'react';
import axios from 'axios';

const statusOptions = ['new', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const OrdersAdmin = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/orders`);
      setOrders(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, orderStatus) => {
    try {
      const res = await axios.patch(`${API_BASE_URL}/api/orders/${orderId}/status`, { orderStatus });
      setOrders((current) =>
        current.map((order) => (order._id === orderId ? res.data : order))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update order status.');
    }
  };

  return (
    <div className="page-shell admin-page">
      <section className="admin-header">
        <span className="eyebrow">Shop dashboard</span>
        <h1>Incoming cake orders</h1>
        <p>
          This page acts as the shop-side order inbox. Each successful Stripe payment updates the order
          so the baker can track scheduled delivery date, time, and customer details.
        </p>
      </section>

      {loading ? (
        <div className="admin-empty">Loading orders...</div>
      ) : error ? (
        <div className="admin-empty">{error}</div>
      ) : orders.length === 0 ? (
        <div className="admin-empty">No orders yet. Once customers pay, orders will appear here.</div>
      ) : (
        <div className="admin-orders-grid">
          {orders.map((order) => (
            <article key={order._id} className="admin-order-card">
              <div className="admin-order-top">
                <div>
                  <strong>{order.customer.name}</strong>
                  <span>{order.customer.email}</span>
                </div>
                <div className={`status-pill status-${order.orderStatus}`}>
                  {order.orderStatus.replaceAll('_', ' ')}
                </div>
              </div>

              <div className="admin-order-meta">
                <span>Phone: {order.customer.phone}</span>
                <span>Payment: {order.paymentStatus}</span>
                <span>Delivery: {order.delivery.date} at {order.delivery.timeSlot}</span>
              </div>

              <div className="admin-order-items">
                {order.items.map((item) => (
                  <div key={`${order._id}-${item.name}`} className="admin-order-item">
                    <span>{item.name} x {item.quantity}</span>
                    <strong>Rs. {(item.price * item.quantity).toLocaleString('en-IN')}</strong>
                  </div>
                ))}
              </div>

              <div className="admin-order-address">
                <strong>Address</strong>
                <span>{order.delivery.address}</span>
                {order.delivery.notes && <span>Notes: {order.delivery.notes}</span>}
              </div>

              <div className="admin-order-notification">
                <strong>Shop Message</strong>
                <span>{order.notificationMessage || 'No notification text generated yet.'}</span>
              </div>

              <label className="admin-status-control">
                Update Status
                <select
                  value={order.orderStatus}
                  onChange={(event) => updateStatus(order._id, event.target.value)}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status.replaceAll('_', ' ')}
                    </option>
                  ))}
                </select>
              </label>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersAdmin;
