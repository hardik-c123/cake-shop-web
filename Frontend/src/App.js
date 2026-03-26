import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './Components/Navbar';
import Home from './pages/Home';
import Success from './pages/Success';
import Checkout from './pages/Checkout';
import OrdersAdmin from './pages/OrdersAdmin';
import Cancel from './pages/Cancel';

function App() {
  return (
    <Router>
      <div className="app-shell">
        <div className="app-glow app-glow-left" />
        <div className="app-glow app-glow-right" />
        <Navbar />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/success" element={<Success />} />
            <Route path="/cancel" element={<Cancel />} />
            <Route path="/admin/orders" element={<OrdersAdmin />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
