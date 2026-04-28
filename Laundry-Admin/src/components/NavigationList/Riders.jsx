import React, { useEffect, useState } from 'react';
import { db } from '../../firebase/config';
import { collection, onSnapshot } from 'firebase/firestore';
import {
  ChevronDown,
  Search,
  Eye,
  Truck,
  Clock,
  CheckCircle2,
  X
} from 'lucide-react';
import './Riders.css';

const CustomDropdown = ({ options, value, onChange, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedLabel = options.find(opt => opt.value === value)?.label || placeholder;

  return (
    <div className="glass-dropdown">
      <button className="dropdown-trigger" onClick={() => setIsOpen(!isOpen)}>
        <span>{selectedLabel}</span>
        <ChevronDown size={16} className={isOpen ? 'rotate' : ''} />
      </button>
      {isOpen && (
        <div className="dropdown-menu">
          {options.map(opt => (
            <div
              key={opt.value}
              className={`menu-item ${value === opt.value ? 'active' : ''}`}
              onClick={() => { onChange(opt.value); setIsOpen(false); }}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const Riders = () => {
  const [riders, setRiders] = useState([]);
  const [filteredRiders, setFilteredRiders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');

  // Modal State
  const [selectedRider, setSelectedRider] = useState(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'Riders'), (snapshot) => {
      const riderData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      riderData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setRiders(riderData);
      setFilteredRiders(riderData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let result = riders.filter(rider =>
      (rider.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
       rider.phone?.includes(searchTerm) ||
       rider.email?.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (statusFilter === 'all' || rider.status === statusFilter) &&
      (availabilityFilter === 'all' || rider.availability === availabilityFilter)
    );
    setFilteredRiders(result);
  }, [searchTerm, statusFilter, availabilityFilter, riders]);

  return (
    <div className="premium-riders-container">
      <header className="dashboard-header">
        <div className="header-text">
          <h1>Rider Stream</h1>
          <p>Real-time delivery rider management</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <Clock size={20} className="icon-blue" />
            <div><p>Total Riders</p><h3>{riders.length}</h3></div>
          </div>
          <div className="stat-card">
            <CheckCircle2 size={20} className="icon-green" />
            <div>
              <p>Active Now</p>
              <h3>{filteredRiders.length}</h3>
            </div>
          </div>
        </div>
      </header>

      <div className="glass-utility-bar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search riders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filters-row">
          <CustomDropdown
            options={[
              { value: 'all', label: 'All Status' },
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' }
            ]}
            value={statusFilter}
            onChange={setStatusFilter}
          />
          <CustomDropdown
            options={[
              { value: 'all', label: 'All Availability' },
              { value: 'available', label: 'Available' },
              { value: 'busy', label: 'Busy' }
            ]}
            value={availabilityFilter}
            onChange={setAvailabilityFilter}
          />
        </div>
      </div>

      <div className="table-wrapper">
        <table className="modern-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Rider</th>
              <th>Status</th>
              <th>Availability</th>
              <th>Phone</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredRiders.map(rider => (
              <tr key={rider.id}>
                <td className="mono-text">{rider.riderId}</td>
                <td>
                  <div className="customer-cell">
                    <div className="avatar">{rider.fullName ? rider.fullName[0] : '?'}</div>
                    <div>
                      <div className="name">{rider.fullName}</div>
                      <div className="phone">{rider.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`status-glow ${rider.status}`}>{rider.status}</span>
                </td>
                <td>
                  <span className={`availability-tag ${rider.availability || 'available'}`}>
                    <Truck size={12} />
                    {rider.availability || 'Available'}
                  </span>
                </td>
                <td className="phone-text">{rider.phone}</td>
                <td className="actions-cell">
                  <button
                    className="icon-btn"
                    onClick={() => setSelectedRider(rider)}
                  >
                    <Eye size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredRiders.length === 0 && !loading && (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No riders found matching your criteria.
          </div>
        )}
      </div>

      {/* --- PREMIUM MODAL --- */}
      {selectedRider && (
        <div className="modal-overlay" onClick={() => setSelectedRider(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedRider(null)}>
              <X size={18} />
            </button>

            <div className="modal-header">
              <span className="rider-id-badge">{selectedRider.riderId}</span>
              <h2>Rider Details</h2>
            </div>

            <div className="modal-body">
              <section>
                <h3 className="section-title">Personal Information</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Full Name</label>
                    <p>{selectedRider.fullName}</p>
                  </div>
                  <div className="detail-item">
                    <label>Phone Number</label>
                    <p>{selectedRider.phone}</p>
                  </div>
                  <div className="detail-item full-width">
                    <label>Email Address</label>
                    <p>{selectedRider.email || 'No email provided'}</p>
                  </div>
                  <div className="detail-item">
                    <label>Birthdate</label>
                    <p>{selectedRider.birthdate || 'Not provided'}</p>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="section-title">Account Details</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Status</label>
                    <p className={`status-text ${selectedRider.status}`}>
                      {selectedRider.status}
                    </p>
                  </div>
                  <div className="detail-item">
                    <label>Availability</label>
                    <p className={`status-text ${selectedRider.availability}`}>
                      {selectedRider.availability || 'Available'}
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Riders;
