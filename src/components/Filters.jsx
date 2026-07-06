import React from 'react';

const CITIES = [
  "Ahmedabad", "Bengaluru", "Chennai", "Delhi", "Goa", 
  "Gurgaon", "Hyderabad", "Jaipur", "Kolkata", "Mumbai", "Noida", "Pune"
];

export default function Filters({ filters, setFilters }) {
  const handleLocationClick = (city) => {
    if (filters.location === city) {
      // Toggle off if already selected
      setFilters(prev => ({ ...prev, location: "", skip: 0 }));
    } else {
      setFilters(prev => ({ ...prev, location: city, skip: 0 }));
    }
  };

  const handlePriceChange = (e) => {
    const val = e.target.value;
    setFilters(prev => ({ ...prev, max_price: val, skip: 0 }));
  };

  const handleRatingChange = (e) => {
    const val = e.target.value;
    setFilters(prev => ({ ...prev, min_rating: val, skip: 0 }));
  };

  const clearAllFilters = () => {
    setFilters({
      search: "",
      location: "",
      min_price: "",
      max_price: "12000",
      min_rating: "1.0",
      max_rating: "5.0",
      order_by: "-rating",
      limit: 12,
      skip: 0
    });
  };

  return (
    <aside className="filters-panel animate-fade">
      <div className="filters-header">
        <h3>Filters</h3>
        {(filters.location || filters.search || filters.max_price !== "12000" || filters.min_rating !== "1.0") && (
          <button className="clear-filters-btn" onClick={clearAllFilters}>
            Clear All
          </button>
        )}
      </div>

      {/* Location Section */}
      <div className="filter-section">
        <h4 className="filter-section-title">Destinations</h4>
        <div className="location-badges-grid">
          {CITIES.map((city) => (
            <button
              key={city}
              className={`loc-badge ${filters.location === city ? 'active' : ''}`}
              onClick={() => handleLocationClick(city)}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range Section */}
      <div className="filter-section">
        <h4 className="filter-section-title">Budget (Max Nightly)</h4>
        <div className="range-container">
          <input
            type="range"
            min="1000"
            max="12000"
            step="500"
            value={filters.max_price || 12000}
            onChange={handlePriceChange}
            className="slider-input"
          />
          <div className="range-labels">
            <span>₹1,000</span>
            <span style={{ fontWeight: '700', color: 'var(--primary)' }}>
              ₹{Number(filters.max_price || 12000).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      {/* Rating Range Section */}
      <div className="filter-section">
        <h4 className="filter-section-title">Minimum Guest Rating</h4>
        <div className="range-container">
          <input
            type="range"
            min="1"
            max="5"
            step="0.5"
            value={filters.min_rating || 1.0}
            onChange={handleRatingChange}
            className="slider-input"
          />
          <div className="range-labels">
            <span>1.0 ⭐</span>
            <span style={{ fontWeight: '700', color: 'var(--primary)' }}>
              {parseFloat(filters.min_rating || 1.0).toFixed(1)} ⭐ & Above
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
