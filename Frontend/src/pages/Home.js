import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { ArrowRight, CakeSlice, Crown, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import CakeCard from '../Components/CakeCard';
import fallbackCakes from '../data/fallbackCakes';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const highlights = [
  { label: 'Custom Celebration Cakes', detail: 'Wedding tiers, birthday themes, and corporate dessert tables.' },
  { label: 'Same-Day Delivery', detail: 'Fast city delivery with careful temperature-safe packaging.' },
  { label: 'Premium Ingredients', detail: 'Real butter, Belgian chocolate, seasonal fruits, and house-made fillings.' }
];

const stats = [
  { value: '1,200+', label: 'Celebrations Served' },
  { value: '4.9/5', label: 'Average Client Rating' },
  { value: '3 hrs', label: 'Express Preparation Window' }
];

const Home = () => {
  const [cakes, setCakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    const fetchCakes = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/cakes`);
        const apiCakes = Array.isArray(res.data) ? res.data : [];

        if (apiCakes.length > 0) {
          setCakes(apiCakes);
          setUsingFallback(false);
        } else {
          setCakes(fallbackCakes);
          setUsingFallback(true);
        }
      } catch (err) {
        console.error('Error fetching cakes:', err);
        setCakes(fallbackCakes);
        setUsingFallback(true);
      } finally {
        setLoading(false);
      }
    };

    fetchCakes();
  }, []);

  return (
    <div className="page-shell home-page">
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">Boutique cake shop for modern celebrations</span>
          <h1>Beautiful cakes that make every table feel special.</h1>
          <p>
            Sweet Delights blends elegant design, premium flavors, and reliable delivery
            so your birthday, wedding, or surprise celebration looks unforgettable.
          </p>

          <div className="hero-actions">
            <a className="primary-button" href="#signature-menu">
              Explore Menu
              <ArrowRight size={18} />
            </a>
            <Link className="secondary-button" to="/checkout">
              Book a Custom Cake
            </Link>
          </div>

          <div className="hero-stats">
            {stats.map((item) => (
              <div key={item.label} className="stat-card">
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-panel">
            <div className="hero-panel-image">
              <img
                src="https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&w=1200&q=80"
                alt="Decorated premium cake"
              />
            </div>
            <div className="hero-panel-info">
              <div>
                <span className="mini-label">Signature Today</span>
                <h3>Velvet Rose Celebration Cake</h3>
              </div>
              <span className="mini-pill">Same-Day Available</span>
            </div>
          </div>
        </div>
      </section>

      <section className="collections-section" id="collections">
        <div className="section-heading">
          <span className="eyebrow">Curated collections</span>
          <h2>Designed for every type of celebration</h2>
        </div>

        <div className="collections-grid">
          <div className="collection-card">
            <Crown size={22} />
            <h3>Luxury Wedding Cakes</h3>
            <p>Elegant multi-tier cakes with handcrafted floral work and refined finishes.</p>
          </div>
          <div className="collection-card">
            <Sparkles size={22} />
            <h3>Birthday Showstoppers</h3>
            <p>Statement cakes with rich textures, bright colors, and personalized themes.</p>
          </div>
          <div className="collection-card">
            <CakeSlice size={22} />
            <h3>Minimal Modern Bakes</h3>
            <p>Clean styling, premium sponge layers, and balanced flavors for stylish gifting.</p>
          </div>
        </div>
      </section>

      <section className="benefits-section" id="why-us">
        <div className="benefit-intro">
          <span className="eyebrow">Why clients choose us</span>
          <h2>Professional quality, reliable service, and presentation that feels premium.</h2>
        </div>

        <div className="benefits-grid">
          <div className="benefit-card">
            <Truck size={20} />
            <h3>Fast Delivery</h3>
            <p>Carefully packed orders delivered fresh for birthdays, office events, and last-minute surprises.</p>
          </div>
          <div className="benefit-card">
            <ShieldCheck size={20} />
            <h3>Trusted Quality</h3>
            <p>Consistent taste, clean finishing, and dependable order handling from kitchen to doorstep.</p>
          </div>
          <div className="benefit-card">
            <Sparkles size={20} />
            <h3>Custom Styling</h3>
            <p>Colors, toppers, messages, and event themes tailored to your celebration brief.</p>
          </div>
        </div>
      </section>

      <section className="menu-section" id="signature-menu">
        <div className="section-heading menu-heading">
          <div>
            <span className="eyebrow">Signature menu</span>
            <h2>Fresh favorites and premium celebration cakes</h2>
          </div>
          <div className="menu-note">
            {usingFallback
              ? 'Showing curated showcase cakes while the backend menu is unavailable.'
              : 'Live menu loaded from your backend cake catalog.'}
          </div>
        </div>

        {loading ? (
          <div className="cake-grid">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="skeleton-card" />
            ))}
          </div>
        ) : (
          <div className="cake-grid">
            {cakes.map((cake, index) => (
              <CakeCard
                key={cake._id || cake.name || index}
                cake={{
                  ...cake,
                  tag: cake.tag || (index % 2 === 0 ? 'Best Seller' : 'Fresh Today'),
                  category: cake.category || 'Signature',
                  rating: cake.rating || '4.9',
                  delivery: cake.delivery || 'Ready in 3 hrs',
                  serves: cake.serves || 'Serves 8-10'
                }}
              />
            ))}
          </div>
        )}
      </section>

      <section className="story-section">
        <div className="story-card">
          <span className="eyebrow">Studio promise</span>
          <h2>We build celebration cakes that look polished and taste memorable.</h2>
          <p>
            Every order is designed to feel premium, from visual finish to delivery experience.
            Customers can now move into a working order flow with delivery date and time selection.
          </p>
        </div>

        <div className="quote-card">
          <p>
            "The cake looked exactly like the design brief and arrived on time. It made the whole event feel more premium."
          </p>
          <span>Client review, anniversary order</span>
        </div>
      </section>

      <section className="cta-banner">
        <div>
          <span className="eyebrow">Ready to order</span>
          <h2>Create your next celebration with a premium cake presentation.</h2>
        </div>
        <Link className="primary-button" to="/checkout">
          Start Your Order
          <ArrowRight size={18} />
        </Link>
      </section>

      <footer className="site-footer">
        <div>
          <strong>Sweet Delights</strong>
          <span>Elegant cakes, custom bakes, and premium celebrations.</span>
        </div>
        <div className="footer-highlights">
          {highlights.map((item) => (
            <div key={item.label}>
              <strong>{item.label}</strong>
              <span>{item.detail}</span>
            </div>
          ))}
        </div>
      </footer>
    </div>
  );
};

export default Home;
