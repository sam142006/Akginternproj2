import React, { useState, useEffect } from 'react';

const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1551918120-9739cb430c6d?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
];

export default function Hero({ searchValue, setSearchValue, onSearchSubmit }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [inputVal, setInputVal] = useState(searchValue || "");

  // Update local input state when prop changes
  useEffect(() => {
    setInputVal(searchValue || "");
  }, [searchValue]);

  // Slideshow transition
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearchSubmit(inputVal);
  };

  return (
    <section className="hero-section">
      {/* Dynamic Slide Background */}
      <div className="hero-slider">
        {HERO_IMAGES.map((src, index) => (
          <div 
            key={index} 
            className={`hero-slider-slide ${index === activeIdx ? 'hero-slide-active' : ''}`}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              opacity: index === activeIdx ? 1 : 0,
              transition: 'opacity 1s ease-in-out',
              zIndex: 1
            }}
          >
            <img src={src} className="hero-slide-img" alt="Hotel View" />
          </div>
        ))}
      </div>

      {/* Dark overlay for text contrast */}
      <div className="hero-overlay"></div>

      {/* Hero content */}
      <div className="hero-content">
        <h1 className="hero-title">Find Your Sanctuary</h1>
        <p className="hero-subtitle">Discover premium stays across India's top destinations with live rating and pricing insights.</p>

        {/* Search Bar Form */}
        <form className="search-container" onSubmit={handleSubmit}>
          <div className="search-input-group">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input 
              type="text" 
              placeholder="Search by hotel name or location..." 
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
            />
          </div>
          <button type="submit" className="search-btn">
            Search
          </button>
        </form>
      </div>
    </section>
  );
}
