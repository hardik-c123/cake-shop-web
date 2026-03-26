import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { loadStripe } from '@stripe/stripe-js';
import { CalendarDays, CreditCard, MapPin, Phone, ShoppingBag } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import fallbackCakes from '../data/fallbackCakes';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || '');
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const deliverySlots = [
  '09:00 AM - 11:00 AM',
  '11:00 AM - 01:00 PM',
  '02:00 PM - 04:00 PM',
  '05:00 PM - 07:00 PM',
  '07:00 PM - 09:00 PM'
];

const tomorrowDate = () => {
  const nextDay = new Date();
  nextDay.setDate(nextDay.getDate() + 1);
  return nextDay.toISOString().split('T')[0];
};

const Checkout = () => {
  const [searchParams] = useSearchParams();
  const [catalog, setCatalog] = useState(fallbackCakes);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    cakeId: searchParams.get('cakeId') || fallbackCakes[0]._id,
    quantity: 1,
    customerName: '',
    email: '',
    phone: '',
    deliveryDate: tomorrowDate(),
    timeSlot: deliverySlots[0],
    address: '',
    notes: ''
  });

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/cakes`);
        if (Array.isArray(res.data) && res.data.length > 0) {
          setCatalog(res.data);
          setFormData((current) => ({
            ...current,
            cakeId: searchParams.get('cakeId') || res.data[0]._id
          }));
        }
      } catch (err) {
        console.error('Unable to fetch live catalog:', err);
      } finally {
        setLoadingCatalog(false);
      }
    };

    fetchCatalog();
  }, [searchParams]);

  const selectedCake = useMemo(
    () => catalog.find((cake) => String(cake._id) === String(formData.cakeId)) || catalog[0],
    [catalog, formData.cakeId]
  );

  const subtotal = useMemo(() => {
    if (!selectedCake) return 0;
    return Number(selectedCake.price || 0) * Number(formData.quantity || 1);
  }, [selectedCake, formData.quantity]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: name === 'quantity' ? Number(value) : value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    if (!selectedCake) {
      setError('Please select a cake before continuing.');
      setSubmitting(false);
      return;
    }

    try {
      const response = await axios.post(`${API_BASE_URL}/api/payment/create-checkout-session`, {
        customer: {
          name: formData.customerName,
          email: formData.email,
          phone: formData.phone
        },
        delivery: {
          date: formData.deliveryDate,
          timeSlot: formData.timeSlot,
          address: formData.address,
          notes: formData.notes
        },
        items: [
          {
            cakeId: selectedCake._id,
            name: selectedCake.name,
            price: selectedCake.price,
            quantity: formData.quantity,
            image: selectedCake.image || ''
          }
        ]
      });

      const stripe = await stripePromise;

      if (response.data.url) {
        window.location.href = response.data.url;
        return;
      }

      if (stripe && response.data.id) {
        const result = await stripe.redirectToCheckout({ sessionId: response.data.id });
        if (result.error) {
          setError(result.error.message || 'Unable to redirect to payment.');
        }
      } else {
        setError('Stripe publishable key is not configured on the frontend.');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Unable to start checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell checkout-page">
      <section className="checkout-layout">
        <div className="checkout-copy">
          <span className="eyebrow">Place your order</span>
          <h1>Choose your cake, delivery date, and payment.</h1>
          <p>
            This checkout flow stores the order in MongoDB, lets the customer choose delivery
            date and time, and sends them to Stripe for online payment.
          </p>

          <div className="checkout-benefits">
            <div>
              <ShoppingBag size={18} />
              <span>Secure order record</span>
            </div>
            <div>
              <CalendarDays size={18} />
              <span>Delivery scheduling</span>
            </div>
            <div>
              <CreditCard size={18} />
              <span>Online payment</span>
            </div>
          </div>
        </div>

        <div className="checkout-card">
          <form className="checkout-form" onSubmit={handleSubmit}>
            <div className="form-section">
              <h3>Cake Selection</h3>
              <label>
                Cake
                <select name="cakeId" value={formData.cakeId} onChange={handleChange} required>
                  {catalog.map((cake) => (
                    <option key={cake._id} value={cake._id}>
                      {cake.name} - Rs. {Number(cake.price || 0).toLocaleString('en-IN')}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Quantity
                <input
                  type="number"
                  name="quantity"
                  min="1"
                  max="10"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            <div className="form-section">
              <h3>Customer Details</h3>
              <label>
                Full Name
                <input name="customerName" value={formData.customerName} onChange={handleChange} required />
              </label>
              <label>
                Email
                <input type="email" name="email" value={formData.email} onChange={handleChange} required />
              </label>
              <label>
                Phone Number
                <div className="input-with-icon">
                  <Phone size={16} />
                  <input name="phone" value={formData.phone} onChange={handleChange} required />
                </div>
              </label>
            </div>

            <div className="form-section">
              <h3>Delivery Schedule</h3>
              <label>
                Delivery Date
                <input
                  type="date"
                  name="deliveryDate"
                  min={tomorrowDate()}
                  value={formData.deliveryDate}
                  onChange={handleChange}
                  required
                />
              </label>
              <label>
                Delivery Time Slot
                <select name="timeSlot" value={formData.timeSlot} onChange={handleChange} required>
                  {deliverySlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Delivery Address
                <div className="input-with-icon textarea-wrap">
                  <MapPin size={16} />
                  <textarea name="address" value={formData.address} onChange={handleChange} rows="4" required />
                </div>
              </label>
              <label>
                Cake Message / Notes
                <textarea name="notes" value={formData.notes} onChange={handleChange} rows="3" />
              </label>
            </div>

            {error && <div className="form-error">{error}</div>}

            <button className="primary-button checkout-submit" type="submit" disabled={submitting || loadingCatalog}>
              {submitting ? 'Redirecting to payment...' : 'Pay Online and Confirm Order'}
            </button>
          </form>
        </div>

        <aside className="order-summary-card">
          <span className="eyebrow">Order summary</span>
          {selectedCake && (
            <>
              <img src={selectedCake.image} alt={selectedCake.name} />
              <h3>{selectedCake.name}</h3>
              <p>{selectedCake.description}</p>
              <div className="summary-row">
                <span>Unit Price</span>
                <strong>Rs. {Number(selectedCake.price || 0).toLocaleString('en-IN')}</strong>
              </div>
              <div className="summary-row">
                <span>Quantity</span>
                <strong>{formData.quantity}</strong>
              </div>
              <div className="summary-row">
                <span>Delivery</span>
                <strong>{formData.deliveryDate} at {formData.timeSlot}</strong>
              </div>
              <div className="summary-row total-row">
                <span>Total</span>
                <strong>Rs. {subtotal.toLocaleString('en-IN')}</strong>
              </div>
            </>
          )}
        </aside>
      </section>
    </div>
  );
};

export default Checkout;
