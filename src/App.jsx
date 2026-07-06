import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Filters from './components/Filters';
import HotelGrid from './components/HotelGrid';
import HotelDetailsModal from './components/HotelDetailsModal';
import AdminDashboard from './components/AdminDashboard';
import HotelFormModal from './components/HotelFormModal';
import { fetchHotels, createHotel, updateHotel, deleteHotel } from './utils/api';
import './App.css';

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("hotel_haven_theme") || "light");
  const [viewMode, setViewMode] = useState('explore');
  const [hotels, setHotels] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState({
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

  const [activeHotelId, setActiveHotelId] = useState(null);
  const [adminActiveHotel, setAdminActiveHotel] = useState(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("hotel_haven_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const loadHotels = useCallback(() => {
    setLoading(true);
    const queryFilters = viewMode === 'admin' 
      ? { ...filters, limit: 100, skip: 0 } 
      : filters;

    fetchHotels(queryFilters)
      .then((res) => {
        setHotels(res.data || []);
        setTotalCount(res.count || 0);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Fetch hotels failed", err);
        setError("Could not load hotels. Please check connection.");
        setLoading(false);
      });
  }, [filters, viewMode]);

  useEffect(() => {
    loadHotels();
  }, [loadHotels]);

  const handleSearchSubmit = (searchVal) => {
    setFilters(prev => ({ ...prev, search: searchVal, skip: 0 }));
  };

  const handleCreateHotel = (hotelData) => {
    createHotel(hotelData)
      .then((res) => {
        addToast(res.message || "Hotel created successfully!", "success");
        setShowFormModal(false);
        loadHotels();
      })
      .catch((err) => {
        addToast("Error creating hotel. Please try again.", "danger");
      });
  };

  const handleUpdateHotel = (hotelData) => {
    if (!adminActiveHotel) return;
    updateHotel(adminActiveHotel.id, hotelData)
      .then((res) => {
        addToast(res.message || "Hotel listing updated!", "success");
        setAdminActiveHotel(null);
        setShowFormModal(false);
        loadHotels();
      })
      .catch((err) => {
        addToast("Error updating hotel listing.", "danger");
      });
  };

  const handleDeleteHotel = (id) => {
    if (window.confirm("Are you sure you want to delete this property listing?")) {
      deleteHotel(id)
        .then((res) => {
          addToast(res.message || "Property removed successfully.", "success");
          loadHotels();
        })
        .catch((err) => {
          addToast("Failed to delete property listing.", "danger");
        });
    }
  };

  const handleOpenEditForm = (hotel) => {
    setAdminActiveHotel(hotel);
    setShowFormModal(true);
  };

  const handleOpenAddForm = () => {
    setAdminActiveHotel(null);
    setShowFormModal(true);
  };

  return (
    <div className="app-container">
      <Header 
        viewMode={viewMode} 
        setViewMode={setViewMode} 
        theme={theme} 
        toggleTheme={toggleTheme} 
      />

      <main className="main-content">
        {viewMode === 'explore' ? (
          <>
            <Hero 
              searchValue={filters.search} 
              setSearchValue={(val) => setFilters(prev => ({ ...prev, search: val }))}
              onSearchSubmit={handleSearchSubmit} 
            />

            <div className="container-custom explorer-layout">
              <Filters 
                filters={filters} 
                setFilters={setFilters} 
              />

              {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
                  <div style={{
                    width: '50px',
                    height: '50px',
                    border: '4px solid var(--border-color)',
                    borderTopColor: 'var(--primary)',
                    borderRadius: '50%',
                    animation: 'spin 1.2s linear infinite',
                    marginBottom: '16px'
                  }}></div>
                  <h3 style={{ color: 'var(--text-secondary)' }}>Searching available stays...</h3>
                </div>
              ) : error ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--danger)' }}>
                  <h3>{error}</h3>
                  <button className="pagination-btn" style={{ marginTop: '16px' }} onClick={loadHotels}>Retry</button>
                </div>
              ) : (
                <HotelGrid 
                  hotels={hotels} 
                  onViewDetails={setActiveHotelId} 
                  filters={filters} 
                  setFilters={setFilters} 
                  totalCount={totalCount}
                />
              )}
            </div>
          </>
        ) : (
          <AdminDashboard 
            hotels={hotels} 
            onAddHotel={handleOpenAddForm} 
            onEditHotel={handleOpenEditForm} 
            onDeleteHotel={handleDeleteHotel} 
          />
        )}
      </main>

      <footer className="footer">
        <div className="container-custom">
          <p>
            &copy; {new Date().getFullYear()} <strong>Hotel Haven Explorer</strong>. Built with React, Vite &amp; local CRUD state fallback.
          </p>
        </div>
      </footer>

      {activeHotelId && (
        <HotelDetailsModal 
          hotelId={activeHotelId} 
          onClose={() => setActiveHotelId(null)} 
          addToast={addToast}
        />
      )}

      {showFormModal && (
        <HotelFormModal 
          hotel={adminActiveHotel} 
          onClose={() => setShowFormModal(false)} 
          onSubmit={adminActiveHotel ? handleUpdateHotel : handleCreateHotel}
        />
      )}

      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            <span style={{ fontSize: '16px' }}>
              {toast.type === 'success' && '✓'}
              {toast.type === 'danger' && '✕'}
              {toast.type === 'warning' && '⚠'}
            </span>
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
      
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
