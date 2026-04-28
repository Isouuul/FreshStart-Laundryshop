import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase/config';
import { signOut } from 'firebase/auth';
import { toast } from 'react-toastify';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const [showPaymentsMenu, setShowPaymentsMenu] = useState(false);
  const dropdownRef = useRef();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success('Logged out successfully!');
      navigate('/');
    } catch (error) {
      toast.error('Logout failed: ' + error.message);
    }
  };

  // CLOSE DROPDOWN WHEN CLICK OUTSIDE
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowPaymentsMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-card">

          {/* LOGO */}
          <div className="logo" onClick={() => navigate('/dashboard')}>
            Fresh-Start
          </div>

          {/* NAV LINKS */}
          <div className="nav-actions">

            <button onClick={() => navigate('/dashboard')} className="nav-link">
              Dashboard
            </button>

            <button onClick={() => navigate('/orders')} className="nav-link">
              Orders
            </button>

            {/* PAYMENTS DROPDOWN (CLICK ONLY) */}
            <div className="dropdown" ref={dropdownRef}>
              <button
                className="nav-link"
                onClick={() => setShowPaymentsMenu(prev => !prev)}
              >
                Account Management ▾
              </button>

              {showPaymentsMenu && (
                <div className="dropdown-menu">

                  <button onClick={() => navigate('/lown')}>
                    Laundry Shop
                  </button>

                  <button onClick={() => navigate('/riders')}>
                    Riders
                  </button>

                  <button onClick={() => navigate('/customers')}>
                    Customers
                  </button>

                </div>
              )}
            </div>

            {/* LOGOUT */}
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>

          </div>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;