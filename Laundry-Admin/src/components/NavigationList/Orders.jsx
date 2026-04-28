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
import './Orders.css';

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

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [serviceTypeFilter, setServiceTypeFilter] = useState('all');

  // Modal State
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'Pending Orders'), (snapshot) => {
      const orderData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      orderData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setOrders(orderData);
      setFilteredOrders(orderData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let result = orders.filter(order =>
      (order.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || order.orderNumber.includes(searchTerm)) &&
      (statusFilter === 'all' || order.status === statusFilter) &&
      (serviceTypeFilter === 'all' || order.serviceType === serviceTypeFilter)
    );
    setFilteredOrders(result);
  }, [searchTerm, statusFilter, serviceTypeFilter, orders]);

  return (
    <div className="premium-orders-container">
      <header className="dashboard-header">
        <div className="header-text">
          <h1>Order Stream</h1>
          <p>Real-time laundry operations management</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <Clock size={20} className="icon-blue" />
            <div><p>Active</p><h3>{orders.length}</h3></div>
          </div>
          <div className="stat-card">
            <CheckCircle2 size={20} className="icon-green" />
            <div>
              <p>Revenue</p>
              <h3>₱{orders.reduce((acc, curr) => acc + (Number(curr.total) || 0), 0).toLocaleString()}</h3>
            </div>
          </div>
        </div>
      </header>

      <div className="glass-utility-bar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filters-row">
          <CustomDropdown
            options={[
              { value: 'all', label: 'All Status' },
              { value: 'processing', label: 'Processing' },
              { value: 'completed', label: 'Completed' }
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
              <th>Amount</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(order => (
              <tr key={order.id}>
                <td className="mono-text">{order.orderNumber}</td>
                <td>
                  <div className="customer-cell">
                    <div className="avatar">{order.fullName ? order.fullName[0] : '?'}</div>
                    <div>
                      <div className="name">{order.fullName}</div>
                      <div className="phone">{order.phone}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`service-tag ${order.serviceType}`}>
                    {order.serviceType === 'Delivery' ? <Truck size={12} /> : <Package size={12} />}
                    {order.serviceType}
                  </span>
                </td>
                <td>
                  <span className={`status-glow ${order.status}`}>{order.status}</span>
                </td>
                <td className="price-text">₱{order.total}</td>
                <td className="actions-cell">
                  <button
                    className="icon-btn"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <Eye size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredOrders.length === 0 && !loading && (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No orders found matching your criteria.
          </div>
        )}
      </div>

      {/* --- PREMIUM MODAL --- */}
      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedOrder(null)}>
              <X size={18} />
            </button>

            <div className="modal-header">
              <span className="order-id-badge">{selectedOrder.orderNumber}</span>
              <h2>Order Details</h2>
            </div>

            <div className="modal-body">
              <section>
                <h3 className="section-title">Customer Information</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Full Name</label>
                    <p>{selectedOrder.fullName}</p>
                  </div>
                  <div className="detail-item">
                    <label>Phone Number</label>
                    <p>{selectedOrder.phone}</p>
                  </div>
                  <div className="detail-item full-width">
                    <label>Address</label>
                    <p>{selectedOrder.address || 'No address provided'}</p>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="section-title">Service & Payment</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Service Type</label>
                    <p>
                      <span className={`tag-${selectedOrder.serviceType}`}>
                        {selectedOrder.serviceType}
                      </span>
                    </p>
                  </div>
                  <div className="detail-item">
                    <label>Current Status</label>
                    <p className={`status-text ${selectedOrder.status}`}>
                      {selectedOrder.status}
                    </p>
                  </div>
                  <div className="detail-item full-width">
                    <label>Total Amount Paid</label>
                    <p className="price-highlight">₱{selectedOrder.total}</p>
                  </div>
                </div>
              </section>

              {selectedOrder.notes && (
                <section>
                  <h3 className="section-title">Special Instructions</h3>
                  <div className="detail-item full-width">
                    <p>{selectedOrder.notes}</p>
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;