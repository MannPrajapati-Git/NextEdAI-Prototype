import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../Components/Navbar/Navbar';
import NotificationModal from '../../Components/NotificationModal/NotificationModal';
import ConfirmationModal from '../../Components/ConfirmationModal/ConfirmationModal';
import { authAPI, classroomAPI, postAPI } from '../../utils/api';
import { socket, connectSocket, disconnectSocket } from '../../utils/socket';
import './StudentClassroom.css';

// Reuse Teacher's Icons or define specific ones
const Icons = {
  Join: () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>),
  MyClass: () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>),
  Manage: () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>),
  Logout: () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>),
  Delete: () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>),
  Leave: () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>),
  Menu: () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>),
  Close: () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>)
};

const StudentClassroom = () => {
  const navigate = useNavigate();
  
  // Identifying the student
  const [userData] = useState(() => {
    const saved = localStorage.getItem('user_data');
    return saved ? JSON.parse(saved) : null;
  });

  const userEmail = userData?.email;
  const studentName = userData?.name || 'Student';

  // Helper to clean legacy teacherName values that have 'undefined' appended
  const cleanName = (name) => name ? name.replace(/ undefined$/, '').trim() : name;

  const [activeTab, setActiveTab] = useState('my-classroom'); // Default view
  const [selectedClassroom, setSelectedClassroom] = useState(null); // For inside view
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false); // Mobile Nav State
  
  // Identifying the student (in a real app, this comes from Auth)
  // For this mock, we'll assume the student entered their name in Join, 
  // OR we use a session-based name. Let's try to get it from local storage user_data if available.
  // Modal States
  const [notification, setNotification] = useState({ isOpen: false, title: '', message: '', type: 'success' });
  const [confirmation, setConfirmation] = useState({ isOpen: false, type: '', id: null, title: '', message: '' });

  // State Management
  const [myClassrooms, setMyClassrooms] = useState([]);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch enrolled classrooms
  const fetchMyClassrooms = useCallback(async () => {
    if (!userEmail) return;
    
    setIsLoading(true);
    const result = await classroomAPI.getStudentClassrooms(userEmail);
    
    if (result.success) {
      setMyClassrooms(result.data.classrooms);
    } else {
      setNotification({
        isOpen: true,
        title: 'Error',
        message: result.message,
        type: 'error'
      });
    }
    setIsLoading(false);
  }, [userEmail]);

  useEffect(() => {
    fetchMyClassrooms();
  }, [fetchMyClassrooms]);

  // Handle real-time status updates (ban/delete)
  useEffect(() => {
    if (!userEmail) return;

    connectSocket(userEmail);

    const handleStatusUpdate = (data) => {
      // If student is banned
      if (data.status === 'banned') {
        const storedData = localStorage.getItem('user_data');
        if (storedData) {
          try {
            const upDatedData = JSON.parse(storedData);
            upDatedData.isLoggedIn = false;
            localStorage.setItem('user_data', JSON.stringify(upDatedData));
            // Trigger storage event for other tabs/components
            window.dispatchEvent(new Event('storage'));
          } catch (error) {
            console.error("Error updating local storage:", error);
          }
        }

        setNotification({
          isOpen: true,
          title: 'Account Restricted',
          message: data.message || `Your account has been ${data.status} by an admin.`,
          type: 'error',
          buttonText: 'OK'
        });

        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } 
      // If student is deleted or rejected
      else if (data.status === 'deleted' || data.status === 'rejected') {
        localStorage.removeItem('user_data');
        localStorage.removeItem('preferredRole');
        // Trigger storage event
        window.dispatchEvent(new Event('storage'));

        setNotification({
          isOpen: true,
          title: data.status === 'deleted' ? 'Account Deleted' : 'Application Rejected',
          message: data.message || `Your account has been ${data.status} by an admin.`,
          type: 'error',
          buttonText: 'OK'
        });

        setTimeout(() => {
          navigate('/signup');
        }, 3000);
      }
    };

    socket.on('student-status-updated', handleStatusUpdate);

    // New: Stream updates
    socket.on('classroom-deleted', (data) => {
      setNotification({
        isOpen: true,
        title: 'Classroom Removed',
        message: data.message,
        type: 'warning'
      });
      fetchMyClassrooms();
      if (selectedClassroom?._id === data.classroomId) {
        setSelectedClassroom(null);
        setActiveTab('my-classroom');
      }
    });

    socket.on('post-added', (data) => {
      if (selectedClassroom?._id === data.classroomId) {
        setPosts(prev => [data.post, ...prev]);
      }
    });

    socket.on('post-updated', (data) => {
      setPosts(prev => prev.map(p => p._id === data.postId ? data.post : p));
    });

    socket.on('post-deleted', (data) => {
      setPosts(prev => prev.map(p => 
        p._id === data.postId ? { ...p, isDeleted: true, deletedBy: data.deletedBy } : p
      ));
    });

    return () => {
      socket.off('student-status-updated', handleStatusUpdate);
      socket.off('classroom-deleted');
      socket.off('post-added');
      socket.off('post-updated');
      socket.off('post-deleted');
      disconnectSocket();
    };
  }, [userEmail, navigate]);

  // Fetch posts when classroom is selected
  useEffect(() => {
    const fetchPosts = async () => {
      if (!selectedClassroom) return;
      
      setIsLoading(true);
      const result = await postAPI.getClassroomPosts(selectedClassroom._id);
      
      if (result.success) {
        setPosts(result.data.posts);
      } else {
        setNotification({
          isOpen: true,
          title: 'Error',
          message: result.message,
          type: 'error'
        });
      }
      setIsLoading(false);
    };

    fetchPosts();
  }, [selectedClassroom]);



  // Join Form State
  const [joinData, setJoinData] = useState({
    name: studentName, // Default to extracted name, but allow editing
    code: ''
  });



  // Handle Join
  const handleJoinClassroom = async (e) => {
    e.preventDefault();
    const { name, code } = joinData;
    
    setIsLoading(true);
    const result = await classroomAPI.joinClassroom(code, userEmail, name);
    
    if (result.success) {
      setNotification({
        isOpen: true,
        title: 'Success!',
        message: `You have successfully joined ${result.data.classroom.subject}.`,
        buttonText: 'Start Learning'
      });
      setActiveTab('my-classroom');
      setJoinData({ ...joinData, code: '' });
      fetchMyClassrooms(); // Refresh local list
    } else {
      setNotification({
        isOpen: true,
        title: 'Error Joining',
        message: result.message,
        type: 'error'
      });
    }
    
    setIsLoading(false);
    setIsMobileNavOpen(false);
  };

  // Logic to Leave Classroom
  const initiateLeaveClassroom = (id) => {
    setConfirmation({
      isOpen: true,
      type: 'leave-class',
      id: id,
      title: 'Leave Classroom?',
      message: 'Are you sure you want to leave this classroom?',
      isDanger: true,
      confirmText: 'Leave'
    });
  };

  // Logic for Global Actions
  const initiateLogout = () => {
     setConfirmation({
      isOpen: true,
      type: 'logout',
      title: 'Confirm Logout',
      message: 'Are you sure you want to log out?',
      isDanger: false,
      confirmText: 'Logout'
    });
    setIsMobileNavOpen(false);
  };

  const initiateDeleteAccount = () => {
    setConfirmation({
      isOpen: true,
      type: 'delete-account',
      title: 'Delete My Account',
      message: 'This will delete your account session. (Note: In this demo, it just clears your local session).',
      isDanger: true,
      confirmText: 'Delete'
    });
    setIsMobileNavOpen(false);
  };

  // Confirm Action Handler
  const handleConfirmAction = async () => {
    if (confirmation.type === 'leave-class') {
        setIsLoading(true);
        const result = await classroomAPI.leaveClassroom(confirmation.id, userEmail);
        
        if (result.success) {
          setNotification({ isOpen: true, title: 'Left', message: 'You have left the classroom.' });
          fetchMyClassrooms(); // Refresh list
        } else {
          setNotification({ isOpen: true, title: 'Error', message: result.message, type: 'error' });
        }
        setIsLoading(false);
    }
    else if (confirmation.type === 'logout') {
      // Call backend logout API
      if (userEmail) {
        await authAPI.logout(userEmail, 'student');
        const userDataCopy = { ...userData, isLoggedIn: false };
        localStorage.setItem('user_data', JSON.stringify(userDataCopy));
      }
      navigate('/homepage');
    }
    else if (confirmation.type === 'delete-account') {
      // Call backend delete account API
      if (userEmail) {
        const result = await authAPI.deleteAccount(userEmail, 'student');
        
        if (result.success) {
          // Clear all local data
          localStorage.removeItem('user_data');
          localStorage.removeItem('preferredRole');
          navigate('/homepage');
        } else {
          setNotification({ isOpen: true, title: 'Error', message: result.message, type: 'error' });
        }
      }
    }
    setConfirmation({ ...confirmation, isOpen: false });
  };

  const toggleMobileNav = () => setIsMobileNavOpen(!isMobileNavOpen);

  return (
    <>
      <Navbar />
      <div className="dashboard-container">
        
        <button className="mobile-menu-toggle" onClick={toggleMobileNav}>
          {isMobileNavOpen ? <Icons.Close /> : <Icons.Menu />}
        </button>
        <div className={`mobile-nav-overlay ${isMobileNavOpen ? 'active' : ''}`} onClick={() => setIsMobileNavOpen(false)}></div>

        {/* Sidebar */}
        <aside className={`dashboard-sidebar ${isMobileNavOpen ? 'mobile-open' : ''}`}>
           <div className="sidebar-header-mobile">
            <h3>Menu</h3>
            <button className="close-btn-mobile" onClick={() => setIsMobileNavOpen(false)}><Icons.Close /></button>
          </div>

          <nav className="sidebar-menu">
            <button 
              className={`sidebar-btn ${activeTab === 'join' ? 'active' : ''}`}
              onClick={() => { setActiveTab('join'); setSelectedClassroom(null); setIsMobileNavOpen(false); }}
            >
              <Icons.Join /> Join Classroom
            </button>
            <button 
              className={`sidebar-btn ${activeTab === 'my-classroom' ? 'active' : ''}`}
              onClick={() => { setActiveTab('my-classroom'); setSelectedClassroom(null); setIsMobileNavOpen(false); }}
            >
              <Icons.MyClass /> My Classrooms
            </button>
            <button 
              className={`sidebar-btn ${activeTab === 'manage' ? 'active' : ''}`}
              onClick={() => { setActiveTab('manage'); setSelectedClassroom(null); setIsMobileNavOpen(false); }}
            >
              <Icons.Manage /> Manage Classrooms
            </button>
          </nav>

          {/* Student Profile Section */}
          {userData && (
            <div className="sidebar-profile" style={{
              padding: '16px',
              borderTop: '1px solid rgba(16, 137, 211, 0.15)',
              borderBottom: '1px solid rgba(16, 137, 211, 0.15)',
              marginTop: 'auto',
              background: 'rgba(16, 137, 211, 0.05)',
              borderRadius: '8px',
              margin: '10px 16px'
            }}>
              <div style={{ fontWeight: '600', color: '#1a2b3c', fontSize: '0.95rem', marginBottom: '4px' }}>
                {studentName}
              </div>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                {userEmail}
              </div>
            </div>
          )}
          
          <div className="sidebar-footer">
            <button className="sidebar-btn logout-btn" onClick={initiateLogout}>
              <Icons.Logout /> Logout
            </button>
            <button className="sidebar-btn delete-account-btn" onClick={initiateDeleteAccount}>
              <Icons.Delete /> Delete My Account
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="dashboard-content">

          {/* 1. Join Classroom View */}
          {activeTab === 'join' && (
            <div className="view-container fade-in">
              <header className="content-header">
                <h2 className="content-title">Join a Classroom</h2>
                <p className="content-subtitle">Enter the code shared by your teacher.</p>
              </header>
              <div className="form-card">
                <form onSubmit={handleJoinClassroom}>
                  <div className="form-group">
                    <label>Your Identity (Email)</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={userEmail || 'Guest'}
                      disabled
                      style={{ background: '#e2e8f0', color: '#64748b' }}
                    />
                  </div>
                  <div className="form-group">
                    <label>Enter Name</label>
                     <input 
                      type="text" 
                      className="form-input" 
                      value={joinData.name}
                      onChange={(e) => setJoinData({...joinData, name: e.target.value})}
                      placeholder="Your Full Name"
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Classroom Code (6-digit)</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. 483921" 
                      value={joinData.code}
                      onChange={(e) => setJoinData({...joinData, code: e.target.value})}
                      required 
                    />
                  </div>
                  <button type="submit" className="submit-btn" disabled={!joinData.code}>
                    Join Classroom
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* 2. My Classrooms List */}
          {activeTab === 'my-classroom' && !selectedClassroom && (
            <div className="view-container fade-in">
              <header className="content-header">
                <h2 className="content-title">My Classrooms</h2>
                <p className="content-subtitle">Your active courses and subjects.</p>
              </header>
              {myClassrooms.length > 0 ? (
                <div className="classroom-grid">
                  {myClassrooms.map((room) => (
                    <div key={room._id} className="classroom-card">
                      <div className="card-header">
                        <h3 className="card-subject">{room.subject}</h3>
                        <div className="card-details">Class {room.classGrade} - {room.division}</div>
                      </div>
                      <div className="card-body">
                        <div className="teacher-name">{room.teacherName}</div>
                         <div className="class-code" style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
                           Class Code: {room.code}
                         </div>
                        <button 
                          className="enter-class-btn"
                          onClick={() => setSelectedClassroom(room)}
                        >
                          Enter Classroom
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'white', borderRadius: '16px', color: '#64748b' }}>
                  <h3>You haven't joined any classrooms yet.</h3>
                  <p>Go to "Join Classroom" to get started!</p>
                </div>
              )}
            </div>
          )}

          {/* 3. Manage Classrooms */}
          {activeTab === 'manage' && (
             <div className="view-container fade-in">
              <header className="content-header">
                <h2 className="content-title">Manage Enrollments</h2>
                <p className="content-subtitle">Leave classrooms you no longer attend.</p>
              </header>
              <div className="manage-table-container">
                <table className="manage-table">
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Class & Div</th>
                      <th>Teacher</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myClassrooms.map((room) => (
                      <tr key={room._id}>
                        <td>{room.subject}</td>
                        <td>{room.classGrade} - {room.division}</td>
                        <td>{room.teacherName}</td>
                        <td>
                          <button 
                            className="sidebar-btn delete-account-btn"
                            style={{ padding: '8px 16px', fontSize: '0.85rem', width: 'auto' }}
                            onClick={() => initiateLeaveClassroom(room._id)}
                          >
                            <Icons.Leave /> Leave
                          </button>
                        </td>
                      </tr>
                    ))}
                    {myClassrooms.length === 0 && (
                       <tr>
                         <td colSpan="4" style={{ textAlign: 'center', color: '#94a3b8' }}>No active enrollments.</td>
                       </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. Inside Classroom (Stream) */}
          {selectedClassroom && (
            <div className="view-container fade-in">
              <header className="content-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 className="content-title">{selectedClassroom.subject}</h2>
                  <p className="content-subtitle">Taught by {selectedClassroom.teacherName}</p>
                </div>
                <button className="sidebar-btn" onClick={() => setSelectedClassroom(null)}>
                  Back to Classrooms
                </button>
              </header>

              {/* Read-Only Stream */}
              <div style={{ marginTop: '1rem' }}> 
                 {isLoading && posts.length === 0 ? (
                   <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading stream...</div>
                 ) : posts.length > 0 ? (
                  <div className="stream-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {posts.map(post => (
                      <div key={post._id} className="post-card" style={{ 
                        background: 'white', 
                        padding: '24px', 
                        borderRadius: '16px', 
                        boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                        borderLeft: post.isDeleted ? '4px solid #cbd5e1' : '4px solid #10b981'
                      }}>
                        {post.isDeleted ? (
                           <div style={{ color: '#94a3b8', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '8px' }}>
                             <Icons.Delete /> This message is deleted by {post.deletedBy || 'Teacher'}
                           </div>
                        ) : (
                          <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                              <h4 style={{ fontSize: '1.2rem', color: '#1a2b3c', margin: 0 }}>{post.title}</h4>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                <span style={{ fontSize: '0.9rem', color: '#64748b' }}>
                                  {new Date(post.createdAt).toLocaleDateString()}
                                </span>
                                {post.isEdited && <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic' }}>(Edited)</span>}
                              </div>
                            </div>
                            <p style={{ color: '#334155', marginBottom: '16px', whiteSpace: 'pre-wrap' }}>{post.description}</p>
                            
                            {/* Attachments */}
                            {post.files && post.files.length > 0 && (
                              <div style={{ marginBottom: '16px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                {post.files.map((file, fIndex) => (
                                  <div key={fIndex} style={{ 
                                    border: '1px solid #e2e8f0', 
                                    borderRadius: '8px', 
                                    padding: '10px', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '10px', 
                                    background: '#f8fafc',
                                    width: 'fit-content'
                                  }}>
                                    <div style={{ 
                                      width: '40px', 
                                      height: '40px', 
                                      background: '#e0f2fe', 
                                      borderRadius: '8px', 
                                      display: 'flex', 
                                      alignItems: 'center', 
                                      justifyContent: 'center',
                                      color: '#0284c7' 
                                    }}>
                                      📄
                                    </div>
                                    <div>
                                      <div style={{ fontWeight: '500', fontSize: '0.9rem', color: '#334155' }}>{file.name}</div>
                                      <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{file.size}</div>
                                    </div>
                                    <a href={file.data} download={file.name} style={{ marginLeft: '10px', color: '#3b82f6', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '500' }}>
                                      Download
                                    </a>
                                  </div>
                                ))}
                              </div>
                            )}
                            
                            {post.videoLink && (
                              <div style={{ marginTop: '10px', padding: '10px', background: '#f8fafc', borderRadius: '8px' }}>
                                <a href={post.videoLink} target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>
                                  Watch Video
                                </a>
                              </div>
                            )}
                            
                            <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: '#94a3b8' }}>
                               <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'white' }}>
                                 {(cleanName(post.teacherName) || 'T').charAt(0)}
                               </div>
                               <span>Posted by {cleanName(post.teacherName)}</span>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ 
                    background: 'white', 
                    padding: '3rem', 
                    borderRadius: '16px', 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    textAlign: 'center',
                    color: '#94a3b8'
                  }}>
                    No posts yet from your teacher.
                  </div>
                )}
              </div>
            </div>
          )}

        </main>
      </div>

      <NotificationModal 
        isOpen={notification.isOpen}
        onClose={() => setNotification({ ...notification, isOpen: false })}
        title={notification.title}
        message={notification.message}
        buttonText={notification.buttonText}
        type={notification.type}
      />

      <ConfirmationModal 
        isOpen={confirmation.isOpen}
        onClose={() => setConfirmation({ ...confirmation, isOpen: false })}
        onConfirm={handleConfirmAction}
        title={confirmation.title}
        message={confirmation.message}
        isDanger={confirmation.isDanger}
        confirmText={confirmation.confirmText}
      />
    </>
  );
};

export default StudentClassroom;
