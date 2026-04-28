import React, { useEffect, useState } from 'react';
import { db } from '../../firebase/config';
import { collection, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import {
  ChevronDown,
  Search,
  Eye,
  Package,
  Truck,
  Clock,
  CheckCircle2,
  X,
  Check,
  XCircle
} from 'lucide-react';
import './Lown.css';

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

const Lown = () => {
  const [shopOwners, setShopOwners] = useState([]);
  const [filteredShops, setFilteredShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal State
  const [selectedShop, setSelectedShop] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleApproveShop = async () => {
    if (!selectedShop) return;
    setIsUpdating(true);
    try {
      await updateDoc(doc(db, 'shopOwners', selectedShop.id), {
        status: 'approved'
      });
      setSelectedShop(null);
    } catch (error) {
      console.error('Error approving shop:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRejectShop = async () => {
    if (!selectedShop) return;
    setIsUpdating(true);
    try {
      await updateDoc(doc(db, 'shopOwners', selectedShop.id), {
        status: 'rejected'
      });
      setSelectedShop(null);
    } catch (error) {
      console.error('Error rejecting shop:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'shopOwners'), (snapshot) => {
      const shopData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      shopData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setShopOwners(shopData);
      setFilteredShops(shopData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let result = shopOwners.filter(shop =>
      (shop.shopName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
       shop.ownerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
       shop.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
       shop.phone?.includes(searchTerm)) &&
      (statusFilter === 'all' || shop.status === statusFilter)
    );
    setFilteredShops(result);
  }, [searchTerm, statusFilter, shopOwners]);

  return (
    <div className="premium-lown-container">
      <header className="dashboard-header">
        <div className="header-text">
          <h1>Shop Stream</h1>
          <p>Real-time shop management</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <Clock size={20} className="icon-blue" />
            <div><p>Total Shops</p><h3>{shopOwners.length}</h3></div>
          </div>
          <div className="stat-card">
            <CheckCircle2 size={20} className="icon-green" />
            <div>
              <p>Active Shops</p>
              <h3>{filteredShops.length}</h3>
            </div>
          </div>
        </div>
      </header>

      <div className="glass-utility-bar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search shops..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filters-row">
          <CustomDropdown
            options={[
              { value: 'all', label: 'All Status' },
              { value: 'pending', label: 'Pending' },
              { value: 'approved', label: 'Approved' },
              { value: 'rejected', label: 'Rejected' }
            ]}
            value={statusFilter}
            onChange={setStatusFilter}
          />
        </div>
      </div>

      <div className="table-wrapper">
        <table className="modern-table">
          <thead>
            <tr>
              <th>Shop Name</th>
              <th>Owner</th>
              <th>Status</th>
              <th>Email</th>
              <th>Phone</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredShops.map(shop => (
              <tr key={shop.id}>
                <td>
                  <div className="customer-cell">
                    <div className="avatar">{shop.shopName ? shop.shopName[0] : '?'}</div>
                    <div>
                      <div className="name">{shop.shopName}</div>
                      <div className="phone">{shop.shopAddress || 'No address'}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="mono-text">{shop.ownerName}</span>
                </td>
                <td>
                  <span className={`status-glow ${shop.status}`}>{shop.status}</span>
                </td>
                <td className="phone-text">{shop.email}</td>
                <td className="phone-text">{shop.phone}</td>
                <td className="actions-cell">
                  <button
                    className="icon-btn"
                    onClick={() => setSelectedShop(shop)}
                  >
                    <Eye size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredShops.length === 0 && !loading && (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No shops found matching your criteria.
          </div>
        )}
      </div>

      {/* --- PREMIUM MODAL --- */}
      {selectedShop && (
        <div className="modal-overlay" onClick={() => setSelectedShop(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedShop(null)}>
              <X size={18} />
            </button>

            <div className="modal-header">
              <span className="item-id-badge">{selectedShop.shopName}</span>
              <h2>Shop Details</h2>
            </div>

            <div className="modal-body">
              <section>
                <h3 className="section-title">Shop Information</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Shop Name</label>
                    <p>{selectedShop.shopName}</p>
                  </div>
                  <div className="detail-item">
                    <label>Owner Name</label>
                    <p>{selectedShop.ownerName}</p>
                  </div>
                  <div className="detail-item full-width">
                    <label>Shop Address</label>
                    <p>{selectedShop.shopAddress || 'No address provided'}</p>
                  </div>
                  <div className="detail-item">
                    <label>Phone</label>
                    <p>{selectedShop.phone}</p>
                  </div>
                  <div className="detail-item">
                    <label>Email</label>
                    <p>{selectedShop.email}</p>
                  </div>
                  <div className="detail-item">
                    <label>Business Permit</label>
                    <p>{selectedShop.businessPermit || 'Not provided'}</p>
                  </div>
                </div>
              </section>

              <section>
                <h3 className="section-title">Account Details</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Status</label>
                    <p className={`status-text ${selectedShop.status}`}>
                      {selectedShop.status}
                    </p>
                  </div>
                  <div className="detail-item">
                    <label>Gender</label>
                    <p>{selectedShop.gender || 'Not specified'}</p>
                  </div>
                </div>
              </section>

              {selectedShop.status === 'pending' && (
                <section>
                  <h3 className="section-title">Shop Verification</h3>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                      onClick={handleApproveShop}
                      disabled={isUpdating}
                      style={{
                        flex: 1,
                        backgroundColor: '#16a34a',
                        color: 'white',
                        padding: '12px',
                        borderRadius: '8px',
                        border: 'none',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        cursor: isUpdating ? 'not-allowed' : 'pointer',
                        opacity: isUpdating ? 0.6 : 1
                      }}
                    >
                      <Check size={16} />
                      Approve Shop
                    </button>
                    <button
                      onClick={handleRejectShop}
                      disabled={isUpdating}
                      style={{
                        flex: 1,
                        backgroundColor: '#991b1b',
                        color: 'white',
                        padding: '12px',
                        borderRadius: '8px',
                        border: 'none',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        cursor: isUpdating ? 'not-allowed' : 'pointer',
                        opacity: isUpdating ? 0.6 : 1
                      }}
                    >
                      <XCircle size={16} />
                      Reject Shop
                    </button>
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

export default Lown;