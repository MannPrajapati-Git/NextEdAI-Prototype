import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../Components/Navbar/Navbar';
import { authAPI } from '../../utils/api';
import NotificationModal from '../../Components/NotificationModal/NotificationModal';
import './SignupPage.css';

const TeacherSignup = () => {
  const navigate = useNavigate();

  // Single step side-by-side layout
  const [teacherData, setTeacherData] = useState({
    name: '',
    mobileNumber: '',
    email: '',
    password: '',
    confirmPassword: '',
    institutionName: '',
    designation: '',
    department: '',
    subject: ''
  });

  const [noticeAccepted, setNoticeAccepted] = useState(false);
  const [notification, setNotification] = useState({ isOpen: false, title: '', message: '', type: 'info' });

  const handleTeacherChange = (e) => {
    setTeacherData({ ...teacherData, [e.target.name]: e.target.value });
  };

  const showNotification = (message, title = "Notification") => {
    setNotification({ isOpen: true, title, message });
  };

  // Merged validation into handleSubmit

  const handleSignup = async () => {
    // Validate all fields at once
    const { name, mobileNumber, email, password, confirmPassword, institutionName, designation, department, subject } = teacherData;

    if (!name || !mobileNumber || !email || !password || !confirmPassword) {
      showNotification('Please fill in all General Information fields on the left.', 'Validation Error');
      return;
    }
    if (password !== confirmPassword) {
      showNotification('Passwords do not match.', 'Validation Error');
      return;
    }
    if (!institutionName || !designation || !department || !subject) {
      showNotification('Please fill in all Professional Information fields on the right.', 'Validation Error');
      return;
    }

    if (!noticeAccepted) {
      showNotification('You must accept the usage policy notice to proceed.', 'Agreement Required');
      return;
    }

    // Call backend API (excluding confirmPassword)
    const payload = { ...teacherData };
    delete payload.confirmPassword;

    const result = await authAPI.signupTeacher(payload);

    if (result.success) {
      // Store user data in localStorage
      const userData = {
        ...result.data.teacher,
        role: 'teacher',
        isLoggedIn: false
      };
      localStorage.setItem('user_data', JSON.stringify(userData));
      localStorage.setItem('preferredRole', 'teacher');
      
      showNotification(`Signup successful as Teacher! Redirecting...`, "Success");
      
      setTimeout(() => {
        navigate('/login/teacher');
      }, 1500);
    } else {
      showNotification(result.message, "Error");
    }
  };

  return (
    <>
      <Navbar />
      <section className="signup-section">
        <div className="signup-container">
          <header className="signup-header">
            <h1 className="signup-title">
              Teacher <span className="brand-highlight">Signup</span>
            </h1>
             <button className="back-link" onClick={() => navigate('/signup')}>
                ← Choose different role
            </button>
          </header>

          <div className="signup-cards-wrapper">
            <div className="split-signup-container">

              {/* LEFT PANE - General Information */}
              <div className="split-left-pane">
                <h2 style={{ color: '#9C27B0' }}>General Information</h2>
                
                <div className="form-group">
                  <label className="form-label">Full Name <span style={{color: 'red'}}>*</span></label>
                  <input 
                    type="text" 
                    name="name"
                    className="form-input" 
                    placeholder="Enter your full name" 
                    value={teacherData.name} 
                    onChange={handleTeacherChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Mobile Number <span style={{color: 'red'}}>*</span></label>
                  <input 
                    type="text" 
                    name="mobileNumber"
                    className="form-input" 
                    placeholder="Enter your mobile number" 
                    value={teacherData.mobileNumber} 
                    onChange={handleTeacherChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address (prefer institutional email) <span style={{color: 'red'}}>*</span></label>
                  <input 
                    type="email" 
                    name="email"
                    className="form-input" 
                    placeholder="name@institution.edu" 
                    value={teacherData.email} 
                    onChange={handleTeacherChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Password <span style={{color: 'red'}}>*</span></label>
                  <input 
                    type="password" 
                    name="password"
                    className="form-input" 
                    placeholder="Create a password" 
                    value={teacherData.password} 
                    onChange={handleTeacherChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm Password <span style={{color: 'red'}}>*</span></label>
                  <input 
                    type="password" 
                    name="confirmPassword"
                    className="form-input" 
                    placeholder="Confirm your password" 
                    value={teacherData.confirmPassword} 
                    onChange={handleTeacherChange}
                  />
                </div>
              </div>

              {/* RIGHT PANE - Professional Details */}
              <div className="split-right-pane" style={{ background: 'linear-gradient(135deg, #9C27B0 0%, #E040FB 100%)' }}>
                <h2>Contact Details</h2>

                <div className="form-group">
                  <label className="form-label">University / Institution Name <span style={{color: 'red'}}>*</span></label>
                  <input 
                    type="text" 
                    name="institutionName"
                    className="form-input" 
                    placeholder="e.g. ABC University" 
                    value={teacherData.institutionName} 
                    onChange={handleTeacherChange}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group half">
                    <label className="form-label">Designation <span style={{color: 'red'}}>*</span></label>
                    <input 
                      type="text" 
                      name="designation"
                      className="form-input" 
                      placeholder="e.g. Assistant Professor, HOD" 
                      value={teacherData.designation} 
                      onChange={handleTeacherChange}
                    />
                  </div>
                  <div className="form-group half">
                    <label className="form-label">Department <span style={{color: 'red'}}>*</span></label>
                    <input 
                      type="text" 
                      name="department"
                      className="form-input" 
                      placeholder="e.g. Science Dept, IT" 
                      value={teacherData.department} 
                      onChange={handleTeacherChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Subjects Teaching <span style={{color: 'red'}}>*</span></label>
                  <input 
                    type="text" 
                    name="subject"
                    className="form-input" 
                    placeholder="e.g. Mathematics, Operating Systems" 
                    value={teacherData.subject} 
                    onChange={handleTeacherChange}
                  />
                </div>

                <div className="notice-checkbox-group" style={{ 
                  display: 'flex', 
                  alignItems: 'flex-start', 
                  gap: '10px', 
                  margin: '20px 0', 
                  padding: '15px', 
                  borderRadius: '4px' 
                }}>
                  <input 
                    type="checkbox" 
                    id="usageNotice" 
                    checked={noticeAccepted} 
                    onChange={(e) => setNoticeAccepted(e.target.checked)} 
                    style={{ marginTop: '4px', cursor: 'pointer', transform: 'scale(1.2)' }}
                  />
                  <label htmlFor="usageNotice" style={{ fontSize: '12px', lineHeight: '1.5', cursor: 'pointer' }}>
                    <strong>Terms & Conditions:</strong> Your activities are recorded by the admin so make sure you use this platform sincerely otherwise your account will be banned.
                  </label>
                </div>

                <button 
                  className="signup-button"
                  style={{ color: '#9C27B0' }}
                  onClick={handleSignup}
                >
                  Register Teacher Account
                </button>
              </div>

            </div>
          </div>
        </div>
      </section>

      <NotificationModal 
        isOpen={notification.isOpen}
        onClose={() => setNotification({ ...notification, isOpen: false })}
        title={notification.title}
        message={notification.message}
      />
    </>
  );
};

export default TeacherSignup;
