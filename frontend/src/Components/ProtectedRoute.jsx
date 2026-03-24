import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRole }) => {
  // Status: 'loading' | 'authorized' | 'redirect_signup' | 'redirect_login'
  const [authStatus, setAuthStatus] = useState('loading');

  useEffect(() => {
    const checkAuth = () => {
      const storedData = localStorage.getItem('user_data');
      
      if (!storedData || storedData === 'undefined') {
        setAuthStatus('redirect_signup');
        return;
      }

      try {
        const userData = JSON.parse(storedData);
        
        if (!userData || !userData.isLoggedIn) {
          setAuthStatus('redirect_login');
          return;
        }

        if (allowedRole && userData.role !== allowedRole) {
          setAuthStatus('redirect_login');
        } else {
          setAuthStatus('authorized');
        }
      } catch (e) {
        console.error("Auth check error:", e);
        setAuthStatus('redirect_login');
      }
    };

    checkAuth();
  }, [allowedRole]);

  if (authStatus === 'loading') return null;

  if (authStatus === 'redirect_signup') {
    return <Navigate to="/signup" replace />;
  }

  if (authStatus === 'redirect_login') {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
