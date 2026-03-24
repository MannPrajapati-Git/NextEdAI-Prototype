import React, { useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import SignupModal from "../SignupModal/SignupModal";
import { socket } from '../../utils/socket';
import "./Navbar.css";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [authState, setAuthState] = useState({
    exists: false,
    isLoggedIn: false,
    role: null,
    name: ''
  });
  const [showNotificationDot, setShowNotificationDot] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  // Check auth state on mount and location change (to catch login/signup/logout updates)
  useEffect(() => {
    const checkAuth = () => {
      const storedData = localStorage.getItem('user_data');
      if (storedData && storedData !== 'undefined') {
        try {
          const userData = JSON.parse(storedData);
          if (userData) {
            setAuthState({
              exists: true,
              isLoggedIn: !!userData.isLoggedIn,
              role: userData.role || null,
              name: userData.name || ''
            });
            return;
          }
        } catch (error) {
          console.error("Error parsing user data:", error);
        }
      }
      
      // Default / Not logged in state
      setAuthState({
        exists: false,
        isLoggedIn: false,
        role: null,
        name: ''
      });
    };

    checkAuth();
    
    // Also listen for storage events in case tabs interact
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, [location]); // Re-run when location changes (e.g. after login redirect)

  // Listen for teacher/student approval/unban to show notification dot
  useEffect(() => {
    const userDataStr = localStorage.getItem('user_data');
    if (!userDataStr) return;

    let userData;
    try {
      userData = JSON.parse(userDataStr);
    } catch { return; }

    // Only for teachers and students
    if (userData?.role !== 'teacher' && userData?.role !== 'student') return;

    // Connect socket if needed
    if (!socket.connected) socket.connect();
    
    // Join room for this email
    socket.emit('join-room', userData.email);

    const handleStatusUpdate = (data) => {
      console.log('Navbar received status update:', data);
      if (data.status === 'approved') {
         setShowNotificationDot(true);
         // Optionally update local storage so it persists across refreshes?
         // Trying to keep it simple: just visual cue
      }
    };

    // Listen for both teacher and student status updates
    socket.on('teacher-status-updated', handleStatusUpdate);
    socket.on('student-status-updated', handleStatusUpdate);

    // Also check if we are currently pending?
    // The requirement says "if admin accept... dot on login button"
    // If they are already approved, they can just login. 
    // This is mainly for the "Waiting" state.

    return () => {
      socket.off('teacher-status-updated', handleStatusUpdate);
      socket.off('student-status-updated', handleStatusUpdate);
    };
  }, []);

  const handleHamburgerClick = () => {
    setMobileOpen((prev) => !prev);
  };

  const handleNavClick = (path) => {
    navigate(path);
    setMobileOpen(false);
  };

  const handleLogoClick = () => {
    navigate("/");
    setMobileOpen(false);
  };

  // Dynamic Button Logic
  const handleAuthButtonClick = () => {
    setMobileOpen(false);
    
    if (authState.isLoggedIn) {
      // If logged in, go to role-specific dashboard
      if (authState.role === 'student') navigate('/student');
      else if (authState.role === 'teacher') navigate('/teacher');
    } else if (authState.exists) {
      // User signed up and exists -> Go to Login
      navigate('/login');
    } else {
      // User does NOT exist -> Go to Signup
      navigate('/signup');
    }
  };

  // Determine Button Text
  const getButtonText = () => {
    if (authState.isLoggedIn) {
      if (authState.role === 'student') return 'Student';
      if (authState.role === 'teacher') return 'Teacher';
      return 'Dashboard';
    } 
    
    // If user exists (signed up) but not logged in -> show Login
    if (authState.exists) {
      return 'Login';
    }
    
    return 'Signup';
  };

  return (
    <>
      <nav className="navbar-container">
        <div className="navbar">
          {/* Logo */}
          <div className="logo-section" onClick={handleLogoClick}>
            <div className="logo-icon">
              {/* Logo Removed as per user request */}
            </div>
            <span className="logo-text" id="brandName">
              NextEd AI
            </span>
          </div>

          {/* Desktop nav links */}
          <ul className="nav-links">
            <li>
              <NavLink
                to="/homepage"
                className={({ isActive }) =>
                  "nav-link" + (isActive ? " active" : "")
                }
              >
                Home
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/chatbotpage"
                className={({ isActive }) =>
                  "nav-link" + (isActive ? " active" : "")
                }
              >
                ChatBot
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/tutorpage"
                className={({ isActive }) =>
                  "nav-link" + (isActive ? " active" : "")
                }
              >
                AITutor
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/aboutpage"
                className={({ isActive }) =>
                  "nav-link" + (isActive ? " active" : "")
                }
              >
                About
              </NavLink>
            </li>
          </ul>

          {/* Auth Button */}
          <button
            className="nav-auth-btn navbar-auth-button"
            onClick={handleAuthButtonClick}
          >
            {getButtonText()}
            {showNotificationDot && <span className="nav-notification-dot"></span>}
          </button>

          {/* Hamburger */}
          <div
            className={
              "hamburger-menu" + (mobileOpen ? " active" : "")
            }
            id="hamburgerMenu"
            onClick={handleHamburgerClick}
          >
            <div className="hamburger-line" />
            <div className="hamburger-line" />
            <div className="hamburger-line" />
          </div>
        </div>

        {/* Mobile menu */}
        <div
          className={
            "mobile-menu" + (mobileOpen ? " active" : "")
          }
          id="mobileMenu"
        >
          <button
            className="mobile-nav-link"
            onClick={() => handleNavClick("/homepage")}
          >
            Home
          </button>
          <button
            className="mobile-nav-link"
            onClick={() => handleNavClick("/chatbotpage")}
          >
            ChatBot
          </button>
          <button
            className="mobile-nav-link"
            onClick={() => handleNavClick("/tutorpage")}
          >
            AITutor
          </button>
          <button
            className="mobile-nav-link"
            onClick={() => handleNavClick("/aboutpage")}
          >
            About
          </button>
          <button
            className="mobile-login-button"
            id="mobileLoginButton"
            onClick={handleAuthButtonClick}
          >
            {getButtonText()}
          </button>
        </div>
      </nav>
      <SignupModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
};

export default Navbar;
