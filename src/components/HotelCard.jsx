import React, { useState } from 'react';

export default function HotelCard({ hotel, onViewDetails }) {
  const [photoIdx, setPhotoIdx] = useState(0);

  const photos = hotel.photos && hotel.photos.length > 0 
    ? hotel.photos 
    : [hotel.thumbnail || "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80"];

  const handleNextPhoto = (e) => {
    e.stopPropagation();
    setPhotoIdx((prev) => (prev + 1) % photos.length);
  };

  const handlePrevPhoto = (e) => {
    e.stopPropagation();
    setPhotoIdx((prev) => (prev - 1 + photos.length) % photos.length);
  };

  return (
    <div className="hotel-card animate-fade">
      <div className="card-media-wrapper">
        <div className="card-badge-rating">
          <span style={{ color: '#f59e0b' }}>★</span>
          <span>{parseFloat(hotel.rating || 0).toFixed(1)}</span>
        </div>

        <div className="card-badge-location">
          {hotel.location}
        </div>

        <img 
          src={photos[photoIdx]} 
          className="card-img" 
          alt={`${hotel.name} - View ${photoIdx + 1}`} 
          loading="lazy"
        />

        {photos.length > 1 && (
          <>
            <button className="card-slider-btn prev" onClick={handlePrevPhoto}>
              &#10094;
            </button>
            <button className="card-slider-btn next" onClick={handleNextPhoto}>
              &#10095;
            </button>
          </>
        )}

        {photos.length > 1 && (
          <div className="card-slider-indicators">
            {photos.map((_, i) => (
              <span 
                key={i} 
                className={`indicator-dot ${i === photoIdx ? 'active' : ''}`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="card-info">
        <h4 className="card-title" title={hotel.name}>{hotel.name}</h4>
        <p className="card-desc">{hotel.description || "No description provided."}</p>

        <div className="card-footer">
          <div className="card-price-group">
            <span className="card-price-label">Price</span>
            <div className="card-price">
              ₹{Number(hotel.price || 0).toLocaleString('en-IN')}
              <span>/night</span>
            </div>
          </div>
          <button 
            className="card-view-btn"
            onClick={() => onViewDetails(hotel.id)}
          >
            Details
          </button>
        </div>
      </div>
    </div>
  );
}
