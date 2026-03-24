import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../Components/Navbar/Navbar';
import { authAPI } from '../../utils/api';
import NotificationModal from '../../Components/NotificationModal/NotificationModal';
import './SignupPage.css';

const StudentSignup = () => {
  const navigate = useNavigate();

  // Single step side-by-side layout
  const [studentData, setStudentData] = useState({
    name: '',
    mobileNumber: '',
    email: '',
    password: '',
    confirmPassword: '',
    institutionName: '',
    studentId: '', // Enrollment / Roll Number
    programName: '',
    courseDepartment: '', // Department
    year: '' // Semester
  });
  
  const [noticeAccepted, setNoticeAccepted] = useState(false);
  const [notification, setNotification] = useState({ isOpen: false, title: '', message: '', type: 'info' });

  const handleStudentChange = (e) => {
    setStudentData({ ...studentData, [e.target.name]: e.target.value });
  };

  const showNotification = (message, title = "Notification") => {
    setNotification({ isOpen: true, title, message });
  };

  // Merged validation into handleSubmit

  const handleSignup = async () => {
    // Validate all fields
    const { name, mobileNumber, email, password, confirmPassword, institutionName, studentId, programName, courseDepartment, year } = studentData;
    
    if (!name || !mobileNumber || !email || !password || !confirmPassword) {
      showNotification('Please fill in all General Information fields on the left.', 'Validation Error');
      return;
    }
    if (password !== confirmPassword) {
      showNotification('Passwords do not match.', 'Validation Error');
      return;
    }
    if (!institutionName || !studentId || !programName || !courseDepartment || !year) {
      showNotification('Please fill in all Contact/Academic Details on the right.', 'Validation Error');
      return;
    }

    if (!noticeAccepted) {
      showNotification('You must accept the usage policy notice to proceed.', 'Agreement Required');
      return;
    }

    // Call backend API (excluding confirmPassword)
    const payload = { ...studentData };
    delete payload.confirmPassword;
    
    const result = await authAPI.signupStudent(payload);

    if (result.success) {
      // Store user data in localStorage
      const userData = {
        ...result.data.student,
        role: 'student',
        isLoggedIn: false
      };
      localStorage.setItem('user_data', JSON.stringify(userData));
      localStorage.setItem('preferredRole', 'student');
      
      showNotification(`Signup successful as Student! Redirecting...`, "Success");
      
      setTimeout(() => {
        navigate('/login/student'); 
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
              Student <span className="brand-highlight">Signup</span>
            </h1>
            <button className="back-link" onClick={() => navigate('/signup')}>
                ← Choose different role
            </button>
          </header>

          <div className="signup-cards-wrapper">
            <div className="split-signup-container">
              
              {/* LEFT PANE - General Information */}
              <div className="split-left-pane">
                <h2>General Information</h2>
                
                <div className="form-group">
                  <label className="form-label">Full Name <span style={{color: 'red'}}>*</span></label>
                  <input 
                    type="text" 
                    name="name"
                    className="form-input" 
                    placeholder="Enter your full name" 
                    value={studentData.name} 
                    onChange={handleStudentChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Mobile Number <span style={{color: 'red'}}>*</span></label>
                  <input 
                    type="text" 
                    name="mobileNumber"
                    className="form-input" 
                    placeholder="Enter your mobile number" 
                    value={studentData.mobileNumber} 
                    onChange={handleStudentChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address (prefer institutional email) <span style={{color: 'red'}}>*</span></label>
                  <input 
                    type="email" 
                    name="email"
                    className="form-input" 
                    placeholder="name@institution.edu" 
                    value={studentData.email} 
                    onChange={handleStudentChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Password <span style={{color: 'red'}}>*</span></label>
                  <input 
                    type="password" 
                    name="password"
                    className="form-input" 
                    placeholder="Create a password" 
                    value={studentData.password} 
                    onChange={handleStudentChange} 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm Password <span style={{color: 'red'}}>*</span></label>
                  <input 
                    type="password" 
                    name="confirmPassword"
                    className="form-input" 
                    placeholder="Confirm your password" 
                    value={studentData.confirmPassword} 
                    onChange={handleStudentChange} 
                  />
                </div>
              </div>

              {/* RIGHT PANE - Contact / Academic Details */}
              <div className="split-right-pane">
                <h2>Contact Details</h2>
                
                <div className="form-group">
                  <label className="form-label">University / Institution Name <span style={{color: 'red'}}>*</span></label>
                  <input 
                    type="text" 
                    name="institutionName"
                    className="form-input" 
                    placeholder="e.g. ABC University" 
                    value={studentData.institutionName} 
                    onChange={handleStudentChange}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group half">
                    <label className="form-label">Enrollment / Roll Number <span style={{color: 'red'}}>*</span></label>
                    <input 
                      type="text" 
                      name="studentId"
                      className="form-input" 
                      placeholder="e.g. 2023001" 
                      value={studentData.studentId} 
                      onChange={handleStudentChange}
                    />
                  </div>
                  <div className="form-group half">
                    <label className="form-label">Semester of Study <span style={{color: 'red'}}>*</span></label>
                    <input 
                      type="text" 
                      name="year"
                      className="form-input" 
                      placeholder="e.g. 3rd Semester" 
                      value={studentData.year} 
                      onChange={handleStudentChange}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group half">
                    <label className="form-label">Program / Course Name <span style={{color: 'red'}}>*</span></label>
                    <input 
                      type="text" 
                      name="programName"
                      className="form-input" 
                      placeholder="e.g. B.Tech, MBA" 
                      value={studentData.programName} 
                      onChange={handleStudentChange}
                    />
                  </div>
                  <div className="form-group half">
                    <label className="form-label">Department <span style={{color: 'red'}}>*</span></label>
                    <input 
                      type="text" 
                      name="courseDepartment"
                      className="form-input" 
                      placeholder="e.g. CSE, IT, CE" 
                      value={studentData.courseDepartment} 
                      onChange={handleStudentChange}
                    />
                  </div>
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
                  onClick={handleSignup}
                >
                  Register Student Account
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

export default StudentSignup;
