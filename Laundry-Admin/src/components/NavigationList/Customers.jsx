import React, { useEffect, useState } from 'react';
import { db } from '../../firebase/config';
import { collection, onSnapshot } from 'firebase/firestore';
import {
  ChevronDown,
  Search,
  Eye,
  Package,
  Truck,
  Clock,
  CheckCircle2,
  X
} from 'lucide-react';
import './Customers.css';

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

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [serviceTypeFilter, setServiceTypeFilter] = useState('all');

  // Modal State
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
      const customerData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      customerData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setCustomers(customerData);
      setFilteredCustomers(customerData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let result = customers.filter(customer =>
      (customer.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
       customer.phone?.includes(searchTerm) ||
       customer.email?.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (statusFilter === 'all' || customer.status === statusFilter) &&
      (serviceTypeFilter === 'all' || customer.serviceType === serviceTypeFilter)
    );
    setFilteredCustomers(result);
  }, [searchTerm, statusFilter, serviceTypeFilter, customers]);

  return (
    <div className="premium-customers-container">
      <header className="dashboard-header">
        <div className="header-text">
          <h1>Customer Stream</h1>
          <p>Real-time customer management</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <Clock size={20} className="icon-blue" />
            <div><p>Total Customers</p><h3>{customers.length}</h3></div>
          </div>
          <div className="stat-card">
            <CheckCircle2 size={20} className="icon-green" />
            <div>
              <p>Active Today</p>
              <h3>{filteredCustomers.length}</h3>
            </div>
          </div>
        </div>
      </header>

      <div className="glass-utility-bar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search customers..."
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
              { value: 'all', label: 'All Services' },
              { value: 'Pickup', label: 'Pickup' },
              { value: 'Delivery', label: 'Delivery' }
            ]}
            value={serviceTypeFilter}
            onChange={setServiceTypeFilter}
          />
        </div>
      </div>

      <div className="table-wrapper">
        <table className="modern-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Service</th>
              <th>Status</th>
              <th>Phone</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map(customer => (
              <tr key={customer.id}>
                <td className="mono-text">{customer.email}</td>
                <td>
                  <div className="customer-cell">
                    <div className="avatar">{customer.fullName ? customer.fullName[0] : '?'}</div>
                    <div>
                      <div className="name">{customer.fullName}</div>
                      <div className="phone">{customer.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`service-tag ${customer.serviceType || 'Pickup'}`}>
                    {customer.serviceType === 'Delivery' ? <Truck size={12} /> : <Package size={12} />}
                    {customer.serviceType || 'Pickup'}
                  </span>
                </td>
                <td>
                  <span className={`status-glow ${customer.status}`}>{customer.status}</span>
                </td>
                <td className="phone-text">{customer.phone}</td>
                <td className="actions-cell">
                  <button
                    className="icon-btn"
                    onClick={() => setSelectedCustomer(customer)}
                  >
                    <Eye size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredCustomers.length === 0 && !loading && (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No customers found matching your criteria.
          </div>
        )}
      </div>

      {/* --- PREMIUM MODAL --- */}
      {selectedCustomer && (
        <div className="modal-overlay" onClick={() => setSelectedCustomer(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedCustomer(null)}>
              <X size={18} />
            </button>

            <div className="modal-header">
              <span className="customer-id-badge">{selectedCustomer.email}</span>
              <h2>Customer Details</h2>
            </div>

            <div className="modal-body">
              <section>
                <h3 className="section-title">Personal Information</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Full Name</label>
                    <p>{selectedCustomer.fullName}</p>
                  </div>
                  <div className="detail-item">
                    <label>Phone Number</label>
                    <p>{selectedCustomer.phone}</p>
                  </div>
                  <div className="detail-item full-width">
                    <label>Email Address</label>
                    <p>{selectedCustomer.email || 'No email provided'}</p>
                  </div>
                  <div className="detail-item">
                    <label>Birthdate</label>
                    <p>{selectedCustomer.birthdate || 'Not provided'}</p>
                  </div>
                  <div className="detail-item">
                    <label>Gender</label>
                    <p>{selectedCustomer.gender || 'Not specified'}</p>
                  </div>
                  <div className="detail-item full-width">
                    <label>Address</label>
                    <p>{selectedCustomer.address || 'No address provided'}</p>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="section-title">Account Details</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Status</label>
                    <p className={`status-text ${selectedCustomer.status}`}>
                      {selectedCustomer.status}
                    </p>
                  </div>
                  <div className="detail-item">
                    <label>Role</label>
                    <p>{selectedCustomer.role || 'User'}</p>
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

export default Customers;