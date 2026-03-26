import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CakeSlice, ClipboardList, Sparkles } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <header className="site-header">
      <div className="announcement-bar">
        <Sparkles size={16} />
        <span>Luxury cakes for birthdays, weddings, and same-day celebrations.</span>
      </div>
      <nav className="navbar">
        <Link className="brand-mark" to="/">
          <div className="brand-icon">
            <CakeSlice size={22} />
          </div>
          <div>
            <span className="brand-kicker">Artisan Cake Studio</span>
            <span className="brand-name">Sweet Delights</span>
          </div>
        </Link>

        <div className="nav-links">
          {isHome ? (
            <>
              <a href="#collections">Collections</a>
              <a href="#signature-menu">Signature Menu</a>
              <a href="#why-us">Why Us</a>
            </>
          ) : (
            <Link to="/">Back to Store</Link>
          )}
          <Link to="/admin/orders">Orders</Link>
          <Link className="nav-cta" to="/checkout">
            <ClipboardList size={16} />
            Order Cake
          </Link>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
