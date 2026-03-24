import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './AdminAuth.css';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const showNotification = (message, isError = false) => {
    const notification = document.createElement("div");
    notification.textContent = message;
    notification.style.cssText = `position: fixed; top: 100px; left: 50%; transform: translateX(-50%); background: ${isError ? '#FF4D4D' : 'linear-gradient(135deg, #1089D3 0%, #12B1D1 100%)'}; color: white; padding: 16px 32px; border-radius: 16px; box-shadow: 0 8px 24px rgba(16, 137, 211, 0.3); z-index: 2000; font-weight: 500; font-size: 15px;`;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:5000/api/admin/login', formData);
      
      // Save admin data
      localStorage.setItem('admin_data', JSON.stringify(response.data.admin));
      
      showNotification('Admin Login Successful! Redirecting...', false);
      
      setTimeout(() => {
        navigate('/adminpage');
      }, 1500);
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(msg);
      showNotification(msg, true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-auth-container">
      <div className="admin-auth-card">
        <div className="admin-auth-header">
          <div className="admin-logo">🛡️</div>
          <h2>Admin Login</h2>
          <p>Access the Super Admin Panel</p>
        </div>

        <form onSubmit={handleSubmit} className="admin-auth-form">
          <div className="form-group">
            <label>Email Address</label>
            <input 
              type="email" 
              name="email" 
              value={formData.email} 
              onChange={handleChange} 
              placeholder="Enter your email"
              required 
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              name="password" 
              value={formData.password} 
              onChange={handleChange} 
              placeholder="Enter your password"
              required 
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="admin-auth-btn" disabled={loading}>
            {loading ? 'Logging in...' : 'Login as Admin'}
          </button>
        </form>

        <div className="admin-auth-footer">
          <p>Don't have an account? <Link to="/adminpage/adminsignup">Sign up here</Link></p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
