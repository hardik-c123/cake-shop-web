import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useSearchParams } from 'react-router-dom';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const Cancel = () => {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState('Payment was cancelled. You can return and try again.');

  useEffect(() => {
    const orderId = searchParams.get('order_id');

    if (!orderId) {
      return;
    }

    const cancelOrder = async () => {
      try {
        await axios.post(`${API_BASE_URL}/api/payment/cancel/${orderId}`);
      } catch (err) {
        console.error('Unable to mark order cancelled:', err);
        setMessage('Payment was cancelled, but the server could not update order status.');
      }
    };

    cancelOrder();
  }, [searchParams]);

  return (
    <div className="page-shell success-page">
      <section className="success-card">
        <span className="eyebrow">Payment cancelled</span>
        <h1>Checkout was not completed.</h1>
        <p>{message}</p>
        <div className="success-actions">
          <Link className="primary-button" to="/checkout">
            Try Payment Again
          </Link>
          <Link className="secondary-button" to="/">
            Back to Store
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Cancel;
