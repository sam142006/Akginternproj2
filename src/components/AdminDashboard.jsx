import React from 'react';

export default function AdminDashboard({ hotels, onAddHotel, onEditHotel, onDeleteHotel }) {
  return (
    <div className="admin-dashboard-container container-custom animate-fade">
      {/* Admin header */}
      <div className="admin-header">
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: '800' }}>Property Listings Manager</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            List, update, and manage your hotel property registry.
          </p>
        </div>
        <button className="admin-add-btn" onClick={onAddHotel}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Add New Property
        </button>
      </div>

      {/* Property listings table */}
      <div className="admin-table-wrapper">
        {hotels.length > 0 ? (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Property</th>
                <th>Location</th>
                <th>Price / Night</th>
                <th>Rating</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {hotels.map((hotel) => (
                <tr key={hotel.id}>
                  {/* Property Details */}
                  <td>
                    <div className="admin-cell-hotel">
                      <img 
                        src={hotel.thumbnail || "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80"} 
                        className="admin-cell-img" 
                        alt={hotel.name} 
                      />
                      <div>
                        <div className="admin-cell-name">{hotel.name}</div>
                        <div className="admin-cell-id">ID: #{hotel.id}</div>
                      </div>
                    </div>
                  </td>

                  {/* Location */}
                  <td>{hotel.location}</td>

                  {/* Price */}
                  <td style={{ fontWeight: '700' }}>
                    ₹{Number(hotel.price || 0).toLocaleString('en-IN')}
                  </td>

                  {/* Rating */}
                  <td>
                    <div className="admin-rating-badge">
                      <span>★</span>
                      <span>{parseFloat(hotel.rating || 0).toFixed(1)}</span>
                    </div>
                  </td>

                  {/* Actions */}
                  <td>
                    <div className="admin-action-btn-group" style={{ justifyContent: 'flex-end' }}>
                      <button 
                        className="admin-action-btn edit" 
                        onClick={() => onEditHotel(hotel)}
                        title="Edit Property"
                        aria-label="Edit Property"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                      </button>
                      <button 
                        className="admin-action-btn delete" 
                        onClick={() => onDeleteHotel(hotel.id)}
                        title="Delete Property"
                        aria-label="Delete Property"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          <line x1="10" y1="11" x2="10" y2="17"></line>
                          <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" style={{ marginBottom: '16px' }}>
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            <h3>No Properties Registered</h3>
            <p style={{ marginTop: '8px' }}>
              Get started by adding your first hotel listing to the manager.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
