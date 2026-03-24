import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../Components/Navbar/Navbar';
import './LoginPage.css';

const LoginPage = () => {
  const navigate = useNavigate();

  // Smart Redirect Logic
  useEffect(() => {
    const preferredRole = localStorage.getItem('preferredRole');
    if (preferredRole === 'student') {
        navigate('/login/student');
    } else if (preferredRole === 'teacher') {
        navigate('/login/teacher');
    }
    // If no preference (or 'cleared'), stay here.
  }, [navigate]);

  return (
    <>
      <Navbar />
      <section className="login-section">
        <div className="login-container">
          <header className="login-header">
            <h1 className="login-title">
              Login to <span className="brand-highlight">NextEd AI</span>
            </h1>
            <p className="login-subtitle">
              Select your role to continue to your dashboard.
            </p>
          </header>

          <div className="login-cards-wrapper selection-wrapper">
            {/* Student Selection Card */}
            <div className="login-card selection-card" onClick={() => navigate('/login/student')}>
              <div className="card-icon large-icon">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                  <path d="M6 12v5c3 3 9 3 12 0v-5"/>
                </svg>
              </div>
              <h2 className="card-title">Login as Student</h2>
              <button className="login-button selection-btn">
                Continue as Student
              </button>
            </div>

            {/* Teacher Selection Card */}
            <div className="login-card selection-card" onClick={() => navigate('/login/teacher')}>
              <div className="card-icon large-icon">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
                </svg>
              </div>
              <h2 className="card-title">Login as Teacher</h2>
              <button className="login-button selection-btn">
                Continue as Teacher
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default LoginPage;
