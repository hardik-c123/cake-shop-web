import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock3, Star } from 'lucide-react';

const placeholderImage =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420"><rect width="600" height="420" fill="%23f9d8e8"/><circle cx="140" cy="120" r="58" fill="%23f7b2cf"/><circle cx="455" cy="90" r="44" fill="%23f5c5d9"/><rect x="85" y="182" width="430" height="132" rx="26" fill="%23fff7fb"/><rect x="132" y="140" width="336" height="82" rx="20" fill="%23ffffff"/><rect x="172" y="102" width="256" height="58" rx="18" fill="%23ffe7f1"/><text x="50%25" y="52%25" dominant-baseline="middle" text-anchor="middle" font-family="Georgia, serif" font-size="34" fill="%238f385d">Sweet Delights</text></svg>';

const formatPrice = (price) => `Rs. ${Number(price || 0).toLocaleString('en-IN')}`;

const CakeCard = ({ cake }) => {
  const [imageSrc, setImageSrc] = useState(cake.image || placeholderImage);

  return (
    <article className="cake-card">
      <div className="cake-card-media">
        <img
          src={imageSrc}
          alt={cake.name}
          onError={() => setImageSrc(placeholderImage)}
        />
        <div className="cake-card-badge">{cake.tag || 'Best Seller'}</div>
      </div>

      <div className="cake-card-content">
        <div className="cake-card-topline">
          <span className="cake-card-category">{cake.category || 'Celebration Cake'}</span>
          <span className="cake-card-rating">
            <Star size={14} fill="currentColor" />
            {cake.rating || '4.9'}
          </span>
        </div>

        <h3>{cake.name}</h3>
        <p>{cake.description}</p>

        <div className="cake-card-meta">
          <span>{formatPrice(cake.price)}</span>
          <span>
            <Clock3 size={14} />
            {cake.delivery || 'Ready in 3 hrs'}
          </span>
        </div>

        <div className="cake-card-footer">
          <div>
            <strong>{cake.serves || 'Serves 8-10'}</strong>
            <span>Freshly baked to order</span>
          </div>
          <Link className="cake-card-button" to={`/checkout?cakeId=${cake._id || ''}`}>
            Order Now
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default CakeCard;
