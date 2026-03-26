import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock3, Gift, PhoneCall } from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const buildCalendarLink = (order) => {
  if (!order?.delivery?.date || !order?.delivery?.timeSlot) {
    return '';
  }

  const [startPart] = order.delivery.timeSlot.split(' - ');
  const normalizedStart = new Date(`${order.delivery.date} ${startPart}`);
  const normalizedEnd = new Date(normalizedStart.getTime() + 2 * 60 * 60 * 1000);

  const formatDate = (value) => value.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Cake Delivery - ${order.customer?.name || 'Sweet Delights'}`,
    dates: `${formatDate(normalizedStart)}/${formatDate(normalizedEnd)}`,
    details: `Sweet Delights delivery scheduled for ${order.delivery.date} at ${order.delivery.timeSlot}.`,
    location: order.delivery.address || 'Delivery address'
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

const Success = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('loading');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const calendarLink = buildCalendarLink(order);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      setStatus('idle');
      return;
    }

    const verifyPayment = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/payment/session/${sessionId}`);
        setOrder(res.data.order);
        setStatus(res.data.paymentStatus === 'paid' ? 'paid' : 'pending');
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to verify payment session.');
        setStatus('error');
      }
    };

    verifyPayment();
  }, [searchParams]);

  return (
    <div className="page-shell success-page">
      <section className="success-card">
        <div className="success-icon">
          <CheckCircle2 size={72} />
        </div>

        <span className="eyebrow">Order confirmation</span>
        <h1>
          {status === 'paid'
            ? 'Payment completed and order confirmed.'
            : status === 'loading'
              ? 'Checking your payment details.'
              : 'Your order request has been received.'}
        </h1>
        <p>
          {status === 'paid'
            ? `Your cake order is confirmed${order ? ` for ${order.delivery.date} at ${order.delivery.timeSlot}` : ''}.`
            : status === 'error'
              ? error
              : 'You will see your final confirmation details here after payment returns from Stripe.'}
        </p>

        {order && (
          <div className="success-order-summary">
            <div>
              <strong>Customer</strong>
              <span>{order.customer.name}</span>
            </div>
            <div>
              <strong>Delivery</strong>
              <span>{order.delivery.date} at {order.delivery.timeSlot}</span>
            </div>
            <div>
              <strong>Payment</strong>
              <span>{order.paymentStatus}</span>
            </div>
          </div>
        )}

        <div className="success-steps">
          <div>
            <Clock3 size={18} />
            <span>Kitchen review within 15 minutes</span>
          </div>
          <div>
            <Gift size={18} />
            <span>Customization confirmed before baking</span>
          </div>
          <div>
            <PhoneCall size={18} />
            <span>Delivery call before dispatch</span>
          </div>
        </div>

        <div className="success-actions">
          <Link className="primary-button" to="/">
            Back to Home
          </Link>
          {calendarLink && (
            <a className="secondary-button" href={calendarLink} target="_blank" rel="noreferrer">
              Add to Calendar
            </a>
          )}
          <Link className="secondary-button" to="/admin/orders">
            View Orders
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Success;
