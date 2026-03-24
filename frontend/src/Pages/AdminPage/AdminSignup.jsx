import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './AdminAuth.css';
import '../SignupPage/SignupPage.css'; // For split layout classes
import Navbar from '../../Components/Navbar/Navbar';

const AdminSignup = () => {
  const navigate = useNavigate();
  // Single step sidebar layout
  const [formData, setFormData] = useState({
    name: '',
    mobileNumber: '',
    email: '',
    password: '',
    confirmPassword: '',
    institutionName: '',
    designation: '',
    department: ''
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

  // Validation merged into submit

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate all fields
    const { name, mobileNumber, email, password, confirmPassword, institutionName, designation, department } = formData;
    
    if (!name || !mobileNumber || !email || !password || !confirmPassword) {
      setError('Please fill in all General Information fields on the left.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!institutionName || !designation || !department) {
      setError('Please fill in all Professional Information fields on the right.');
      return;
    }

    setLoading(true);
    setError('');

    // Remove confirmPassword from payload
    const payload = { ...formData };
    delete payload.confirmPassword;

    try {
      await axios.post('http://localhost:5000/api/admin/signup', payload);
      showNotification('Admin Signup Successful! Redirecting to Login...', false);
      
      setTimeout(() => {
        navigate('/adminpage/adminlogin');
      }, 2000);
    } catch (err) {
      const msg = err.response?.data?.message || 'Signup failed. Please try again.';
      setError(msg);
      showNotification(msg, true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <section className="signup-section">
        <div className="signup-container">
          <header className="signup-header">
            <h1 className="signup-title">
              Admin <span className="brand-highlight">Signup</span>
            </h1>
            <Link className="back-link" to="/adminpage/adminlogin">
              ← Back to Login
            </Link>
          </header>

          <div className="signup-cards-wrapper">
            <div className="split-signup-container">

              {/* LEFT PANE - General Information */}
              <div className="split-left-pane">
                <h2 style={{ color: '#1089D3', marginBottom: '5px' }}>General Information</h2>
                <p style={{ color: '#666', marginBottom: '25px', fontSize: '0.9rem' }}>Fill all fields to create your admin account</p>

                <div className="form-group">
                  <label className="form-label">Full Name <span style={{color: 'red'}}>*</span></label>
                  <input type="text" name="name" className="form-input" value={formData.name} onChange={handleChange} placeholder="Enter your full name" required />
                </div>

                <div className="form-group">
                  <label className="form-label">Mobile Number <span style={{color: 'red'}}>*</span></label>
                  <input type="text" name="mobileNumber" className="form-input" value={formData.mobileNumber} onChange={handleChange} placeholder="Enter your mobile number" required />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address <span style={{color: 'red'}}>*</span></label>
                  <input type="email" name="email" className="form-input" value={formData.email} onChange={handleChange} placeholder="Enter your email" required />
                </div>

                <div className="form-group">
                  <label className="form-label">Password <span style={{color: 'red'}}>*</span></label>
                  <input type="password" name="password" className="form-input" value={formData.password} onChange={handleChange} placeholder="Create a strong password" required />
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm Password <span style={{color: 'red'}}>*</span></label>
                  <input type="password" name="confirmPassword" className="form-input" value={formData.confirmPassword} onChange={handleChange} placeholder="Confirm your password" required />
                </div>
              </div>

              {/* RIGHT PANE - Professional Details */}
              <div className="split-right-pane">
                <h2>Professional Details</h2>

                <div className="form-group">
                  <label className="form-label">University / Institution Name <span style={{color: 'red'}}>*</span></label>
                  <input type="text" name="institutionName" className="form-input" value={formData.institutionName} onChange={handleChange} placeholder="e.g. ABC University" required />
                </div>

                <div className="form-row">
                  <div className="form-group half">
                    <label className="form-label">Designation <span style={{color: 'red'}}>*</span></label>
                    <input type="text" name="designation" className="form-input" value={formData.designation} onChange={handleChange} placeholder="e.g. Assistant Professor" required />
                  </div>
                  <div className="form-group half">
                    <label className="form-label">Department <span style={{color: 'red'}}>*</span></label>
                    <input type="text" name="department" className="form-input" value={formData.department} onChange={handleChange} placeholder="e.g. CSE, IT, CE" required />
                  </div>
                </div>

                {error && <div className="error-message" style={{ marginTop: '20px' }}>{error}</div>}

                <div style={{ marginTop: 'auto', paddingTop: '30px' }}>
                  <button
                    type="button"
                    className="signup-button"
                    style={{ width: '100%', background: 'white', color: '#1089D3', fontWeight: 'bold' }}
                    onClick={handleSubmit}
                    disabled={loading}
                  >
                    {loading ? 'Creating Account...' : 'Sign Up as Super Admin'}
                  </button>
                  <p style={{ marginTop: '15px', textAlign: 'center', fontSize: '13px', color: 'rgba(255,255,255,0.85)' }}>
                    Already have an account? <Link to="/adminpage/adminlogin" style={{ color: 'white', textDecoration: 'underline', fontWeight: '600' }}>Login here</Link>
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default AdminSignup;
