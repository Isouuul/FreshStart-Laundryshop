import React, { useState } from 'react';
import { auth, db } from '../firebase/config';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { toast } from 'react-toastify';
import { Lock, Mail, ShieldCheck, Loader2 } from 'lucide-react'; // Premium icons
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;
      const adminRef = doc(db, 'Admin', user.uid);
      const adminSnap = await getDoc(adminRef);

      if (!adminSnap.exists() || adminSnap.data().role !== 'admin') {
        throw new Error('Unauthorized: Admin access required.');
      }

      toast.success('Access Granted');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="mesh-gradient-bg"></div>
      
      <div className="auth-card-wrapper">
        <div className="glass-card">
          <div className="auth-header">
            <div className="logo-badge">
              <ShieldCheck size={32} strokeWidth={1.5} />
            </div>
            <h1>FRESH START</h1>
            <p className="subtitle">Secure Administrator Portal</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="input-field">
              <Mail className="input-icon" size={18} />
              <input
                type="email"
                name="email"
                placeholder="Admin Email"
                required
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="input-field">
              <Lock className="input-icon" size={18} />
              <input
                type="password"
                name="password"
                placeholder="Password"
                required
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? <Loader2 className="spinner" size={20} /> : 'AUTHENTICATE'}
            </button>

            <div className="auth-actions">
              <a href="#forgot" className="forgot-link">Forgot credentials?</a>
            </div>
          </form>

        </div>
      </div>
    
    </div>
    
  );
};

export default Login;