import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../Components/Navbar/Navbar';
import { authAPI } from '../../utils/api';
import './LoginPage.css';
import { connectSocket, disconnectSocket, subscribeToStatusUpdate } from '../../utils/socket';

const StudentLogin = () => {
  const navigate = useNavigate();

  const [studentData, setStudentData] = useState({
    email: '',
    password: ''
  });

  const showNotification = (message, isError = false) => {
    const notification = document.createElement("div");
    notification.textContent = message;
    notification.style.cssText = `position: fixed; top: 100px; left: 50%; transform: translateX(-50%); background: ${isError ? '#FF4D4D' : 'linear-gradient(135deg, #1089D3 0%, #12B1D1 100%)'}; color: white; padding: 16px 32px; border-radius: 16px; box-shadow: 0 8px 24px rgba(16, 137, 211, 0.3); z-index: 2000; font-weight: 500; font-size: 15px;`;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
  };

  // Listen for real-time rejection/deletion even on login page
  useEffect(() => {
    const storedData = localStorage.getItem('user_data');
    if (storedData) {
      try {
        const userData = JSON.parse(storedData);
        if (userData.isLoggedIn) {
          navigate('/');
          return;
        }
        
        if (userData.email) {
          connectSocket(userData.email);
          const cleanup = subscribeToStatusUpdate('student', userData.email, (data) => {
            if (data.status === 'deleted' || data.status === 'rejected') {
              localStorage.removeItem('user_data');
              localStorage.removeItem('preferredRole');
              window.dispatchEvent(new Event('storage'));
              showNotification(`Your account was ${data.status}. Redirecting...`, true);
              setTimeout(() => navigate('/signup'), 3000);
            }
          });
          return () => {
            cleanup();
            disconnectSocket();
          };
        }
      } catch {
        localStorage.removeItem('user_data');
      }
    }
  }, [navigate]);

  const handleStudentChange = (e) => {
    setStudentData({ ...studentData, [e.target.name]: e.target.value });
  };

  const handleLogin = async () => {
    if (!studentData.email || !studentData.password) {
      showNotification("Please fill in all fields.", true);
      return;
    }

    // Call backend API
    const result = await authAPI.loginStudent(studentData);

    if (result.success) {
      // Check for approval message
      if (result.data.approvalMessage) {
        showNotification(result.data.approvalMessage);
      }

      // Store user data in localStorage
      const studentUser = {
        ...result.data.student,
        role: 'student',
        isLoggedIn: true
      };
      localStorage.setItem('user_data', JSON.stringify(studentUser));
      localStorage.setItem('preferredRole', 'student');
      
      showNotification("Login successful! Redirecting...");
      
      window.dispatchEvent(new Event('storage'));
      
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } else {
      // Clear active session flags if any but keep account metadata for Navbar state
      const storedData = localStorage.getItem('user_data');
      if (storedData) {
        try {
          const userData = JSON.parse(storedData);
          userData.isLoggedIn = false;
          localStorage.setItem('user_data', JSON.stringify(userData));
        } catch (error) {
          console.error("Session sync failed:", error);
        }
      }

      // Handle different status errors
      if (result.status === 'not_found' || result.status === 'rejected') {
        // Completely clear data so they can sign up again
        localStorage.removeItem('user_data');
        localStorage.removeItem('preferredRole');
        window.dispatchEvent(new Event('storage'));
        showNotification(result.message || "Your account was not found. Please sign up again.", true);
        setTimeout(() => navigate('/signup'), 2000);
      } else if (result.status === 'pending') {
        showNotification("⏳ Your account is pending approval. Please wait for admin verification.", true);
      } else if (result.status === 'banned') {
        showNotification(result.message || "You can't login because admin banned you. Ask admin to unban.", true);
      } else {
        showNotification(result.message, true);
      }
    }
  };

  return (
    <>
      <Navbar />
      <section className="login-section">
        <div className="login-container">
          <header className="login-header">
            <h1 className="login-title">
              Login as <span className="brand-highlight">Student</span>
            </h1>
            <button className="back-link" onClick={() => {
              localStorage.removeItem('preferredRole');
              navigate('/login');
            }}>
                ← Choose different role
            </button>
          </header>

          <div className="login-cards-wrapper single-card-view">
            <div className="login-card full-width-card">
              <div className="card-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                  <path d="M6 12v5c3 3 9 3 12 0v-5"/>
                </svg>
              </div>
              <h2 className="card-title">Welcome Student</h2>
              
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input 
                  type="email" 
                  name="email"
                  className="form-input" 
                  placeholder="name@example.com" 
                  value={studentData.email} 
                  onChange={handleStudentChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input 
                  type="password" 
                  name="password"
                  className="form-input" 
                  placeholder="Enter your password" 
                  value={studentData.password} 
                  onChange={handleStudentChange}
                />
              </div>

              <button 
                className="login-button"
                onClick={handleLogin}
              >
                Login as Student
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default StudentLogin;
