import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../Components/Navbar/Navbar';
import NotificationModal from '../../Components/NotificationModal/NotificationModal';
import ConfirmationModal from '../../Components/ConfirmationModal/ConfirmationModal';
import { authAPI, classroomAPI, postAPI } from '../../utils/api';
import { socket, connectSocket, disconnectSocket } from '../../utils/socket';
import './TeacherClassroom.css';

// SVGs for Icons
const Icons = {
  Create: () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>),
  MyClass: () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>),
  Manage: () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>),
  Logout: () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>),
  Delete: () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>),
  Trash: () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>),
  Menu: () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>),
  Close: () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>)
};

const TeacherClassroom = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('my-classroom'); // Default view
  const [selectedClassroom, setSelectedClassroom] = useState(null); // For inside view
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false); // Mobile Nav State
  const [selectedFiles, setSelectedFiles] = useState([]); // File state
  const [editingPost, setEditingPost] = useState(null); // Track which post is being edited

  // Modal States
  const [notification, setNotification] = useState({ isOpen: false, title: '', message: '', type: 'success' });
  const [confirmation, setConfirmation] = useState({ isOpen: false, type: '', id: null, title: '', message: '' });

  // State Management
  const [classrooms, setClassrooms] = useState([]);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Get teacher session data
  const userData = (() => {
    const saved = localStorage.getItem('user_data');
    return saved ? JSON.parse(saved) : null;
  })();

  const teacherEmail = userData?.email;
  const teacherName = userData?.name || 'Teacher';

  // Helper to clean legacy teacherName values that have 'undefined' appended
  const cleanName = (name) => name ? name.replace(/ undefined$/, '').trim() : name;

  // Form State
  const [formData, setFormData] = useState({
    subject: '',
    classGrade: '',
    division: '',
    teacherName: teacherName
  });

  // Fetch classrooms - extracted so it can be called to refresh
  const fetchClassrooms = async () => {
    if (!teacherEmail) return;
    setIsLoading(true);
    const result = await classroomAPI.getTeacherClassrooms(teacherEmail);
    if (result.success) {
      setClassrooms(result.data.classrooms);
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

  // Fetch classrooms on mount
  useEffect(() => {
    fetchClassrooms();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teacherEmail]);

  // Re-fetch when switching to manage tab so student count is always fresh
  useEffect(() => {
    if (activeTab === 'manage') {
      fetchClassrooms();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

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

  useEffect(() => {
    if (teacherEmail) {
      connectSocket(teacherEmail);

      const handleStatusUpdate = (data) => {
        console.log('Real-time status update received:', data);
        
        if (data.status === 'banned' || data.status === 'deleted') {
          // Preserve metadata but clear active session
          const storedData = localStorage.getItem('user_data');
          if (storedData) {
            const upDatedData = JSON.parse(storedData);
            upDatedData.isLoggedIn = false;
            localStorage.setItem('user_data', JSON.stringify(upDatedData));
          }
          
          localStorage.removeItem('preferredRole');
          
          setNotification({
            isOpen: true,
            title: data.status === 'deleted' ? 'Account Deleted' : 'Account Restricted',
            message: data.message || (data.status === 'deleted' ? 'Your account has been deleted by an admin.' : 'Your account is no longer active.'),
            type: 'error'
          });
          
          setTimeout(() => {
            navigate('/login/teacher');
            disconnectSocket();
          }, 3000);
        } else if (data.status === 'rejected') {
          // Completely clear all data to allow fresh signup
          localStorage.removeItem('user_data');
          localStorage.removeItem('preferredRole');
          
          setNotification({
            isOpen: true,
            title: 'Application Rejected',
            message: data.message || 'Your application was rejected. You can try signing up again.',
            type: 'error'
          });
          
          setTimeout(() => {
            navigate('/signup');
            disconnectSocket();
          }, 5000); // Give user more time to read rejection reason
        } else if (data.status === 'approved') {
           setNotification({
            isOpen: true,
            title: 'Account Restored',
            message: data.message || 'Your account has been unbanned.',
            type: 'success'
          });
        }
      };

      socket.on('teacher-status-updated', handleStatusUpdate);

      return () => {
        socket.off('teacher-status-updated', handleStatusUpdate);
        disconnectSocket();
      };
    }
  }, [teacherEmail, navigate]);

  // Handle Input Change
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle File Selection
  const handleFileChange = (e) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files).map(file => {
         return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve({
              name: file.name,
              type: file.type,
              size: (file.size / 1024).toFixed(2) + ' KB',
              data: reader.result // Base64 for simulation
            });
            reader.onerror = error => reject(error);
         });
      });

      Promise.all(filesArray).then(files => {
        // Limit to prevent LocalStorage crash (simple check)
        const validFiles = files.filter(f => f.data.length < 20000000); // < 15MB (approx 20M chars for base64)
        if (files.length !== validFiles.length) {
          setNotification({isOpen: true, title: 'File too large', message: 'Some files were skipped because they exceed the 15MB limit.', type: 'warning'});
        }
        setSelectedFiles([...selectedFiles, ...validFiles]);
      });
    }
  };

  // Remove File
  const removeFile = (index) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
  };

  // Create Classroom
  const handleCreateClassroom = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const classroomData = {
      subject: formData.subject,
      classGrade: formData.classGrade,
      division: formData.division,
      teacherEmail,
      teacherName: formData.teacherName || teacherName
    };

    const result = await classroomAPI.createClassroom(classroomData);
    
    if (result.success) {
      const newClassroom = result.data.classroom;
      setClassrooms([...classrooms, newClassroom]);
      
      setNotification({
        isOpen: true,
        title: 'Classroom Created!',
        message: `Your new classroom for ${newClassroom.subject} has been created successfully. Code: ${newClassroom.code}`,
        buttonText: 'Awesome!'
      });
      
      setActiveTab('my-classroom');
      setFormData({ subject: '', classGrade: '', division: '', teacherName: '' });
    } else {
      setNotification({
        isOpen: true,
        title: 'Error',
        message: result.message,
        type: 'error'
      });
    }
    
    setIsLoading(false);
    setIsMobileNavOpen(false);
  };

  // Delete Classroom Logic
  const initiateDeleteClassroom = (id) => {
    setConfirmation({
      isOpen: true,
      type: 'delete-class',
      id: id,
      title: 'Delete Classroom?',
      message: 'This will permanently remove the classroom and all associated data. Are you sure?',
      isDanger: true
    });
  };

  // Delete Post Logic (Soft Delete)
  const initiateDeletePost = (postId) => {
    setConfirmation({
      isOpen: true,
      type: 'delete-post',
      id: postId,
      title: 'Delete Message?',
      message: 'This message will be hidden from students. They will see "This message is deleted by Teacher".',
      isDanger: true,
      confirmText: 'Delete'
    });
  };

  // Edit Post Logic
  const startEditingPost = (post) => {
    setEditingPost({ 
      ...post, 
      files: post.files ? [...post.files] : [] 
    });
  };

  const cancelEditingPost = () => {
    setEditingPost(null);
  };

  // Handle File Addition during Edit
  const handleEditFileChange = (e) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files).map(file => {
         return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve({
              name: file.name,
              type: file.type,
              size: (file.size / 1024).toFixed(2) + ' KB',
              data: reader.result
            });
            reader.onerror = error => reject(error);
         });
      });

      Promise.all(filesArray).then(files => {
        const validFiles = files.filter(f => f.data.length < 20000000); 
        if (files.length !== validFiles.length) {
          setNotification({isOpen: true, title: 'File too large', message: 'Some files were skipped as they exceed the 15MB limit.', type: 'warning'});
        }
        setEditingPost(prev => ({
            ...prev,
            files: [...prev.files, ...validFiles]
        }));
      });
    }
  };

  // Remove File from Edit State
  const removeEditFile = (index) => {
    setEditingPost(prev => ({
        ...prev,
        files: prev.files.filter((_, i) => i !== index)
    }));
  };

  const saveEditedPost = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const postData = {
      title: editingPost.title,
      description: editingPost.description,
      videoLink: editingPost.videoLink,
      files: editingPost.files
    };

    const result = await postAPI.updatePost(editingPost._id, postData);
    
    if (result.success) {
      // Refresh posts
      const postsResult = await postAPI.getClassroomPosts(selectedClassroom._id);
      if (postsResult.success) {
        setPosts(postsResult.data.posts);
      }
      
      setEditingPost(null);
      setNotification({ isOpen: true, title: 'Updated', message: 'Post has been updated successfully.' });
    } else {
      setNotification({ isOpen: true, title: 'Error', message: result.message, type: 'error' });
    }
    
    setIsLoading(false);
  };

  // Logout Logic
  const initiateLogout = () => {
    setConfirmation({
      isOpen: true,
      type: 'logout',
      title: 'Confirm Logout',
      message: 'Are you sure you want to log out? Your data will be saved.',
      isDanger: false,
      confirmText: 'Logout'
    });
    setIsMobileNavOpen(false);
  };

  // Delete Account Logic
  const initiateDeleteAccount = () => {
    setConfirmation({
      isOpen: true,
      type: 'delete-account',
      title: 'Delete Account',
      message: 'This action cannot be undone. All your classrooms and data will be permanently deleted.',
      isDanger: true,
      confirmText: 'Delete Forever'
    });
    setIsMobileNavOpen(false);
  };

  // Confirm Action Handler
  const handleConfirmAction = async () => {
    if (confirmation.type === 'delete-class') {
      setIsLoading(true);
      const result = await classroomAPI.deleteClassroom(confirmation.id, teacherEmail);
      
      if (result.success) {
        setClassrooms(classrooms.filter(c => c._id !== confirmation.id));
        setNotification({ isOpen: true, title: 'Deleted', message: 'Classroom has been deleted.' });
      } else {
        setNotification({ isOpen: true, title: 'Error', message: result.message, type: 'error' });
      }
      setIsLoading(false);
    } 
    else if (confirmation.type === 'delete-post') {
      setIsLoading(true);
      const result = await postAPI.deletePost(confirmation.id, teacherName);
      
      if (result.success) {
        // Refresh posts
        const postsResult = await postAPI.getClassroomPosts(selectedClassroom._id);
        if (postsResult.success) {
          setPosts(postsResult.data.posts);
        }
        setNotification({ isOpen: true, title: 'Deleted', message: 'Message marked as deleted.' });
      } else {
        setNotification({ isOpen: true, title: 'Error', message: result.message, type: 'error' });
      }
      setIsLoading(false);
    }
    else if (confirmation.type === 'logout') {
      // Call backend logout API
      const storedData = localStorage.getItem('user_data');
      if (storedData) {
        const userData = JSON.parse(storedData);
        await authAPI.logout(userData.email, 'teacher');
        userData.isLoggedIn = false;
        localStorage.setItem('user_data', JSON.stringify(userData));
      }
      navigate('/homepage');
    } 
    else if (confirmation.type === 'delete-account') {
      // Call backend delete account API
      const storedData = localStorage.getItem('user_data');
      if (storedData) {
        const userData = JSON.parse(storedData);
        const result = await authAPI.deleteAccount(userData.email, 'teacher');
        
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
        {/* Mobile Menu Toggle */}
        <button className="mobile-menu-toggle" onClick={toggleMobileNav}>
          {isMobileNavOpen ? <Icons.Close /> : <Icons.Menu />}
        </button>

        {/* Mobile Overlay Backdrop */}
        <div className={`mobile-nav-overlay ${isMobileNavOpen ? 'active' : ''}`} onClick={() => setIsMobileNavOpen(false)}></div>

        {/* Left Sidebar */}
        <aside className={`dashboard-sidebar ${isMobileNavOpen ? 'mobile-open' : ''}`}>
          <div className="sidebar-header-mobile">
            <h3>Menu</h3>
            <button className="close-btn-mobile" onClick={() => setIsMobileNavOpen(false)}><Icons.Close /></button>
          </div>

          <nav className="sidebar-menu">
            <button 
              className={`sidebar-btn ${activeTab === 'create' ? 'active' : ''}`}
              onClick={() => { setActiveTab('create'); setSelectedClassroom(null); setIsMobileNavOpen(false); }}
            >
              <Icons.Create /> Create Classroom
            </button>
            <button 
              className={`sidebar-btn ${activeTab === 'my-classroom' ? 'active' : ''}`}
              onClick={() => { setActiveTab('my-classroom'); setSelectedClassroom(null); setIsMobileNavOpen(false); }}
            >
              <Icons.MyClass /> My Classroom
            </button>
            <button 
              className={`sidebar-btn ${activeTab === 'manage' ? 'active' : ''}`}
              onClick={() => { setActiveTab('manage'); setSelectedClassroom(null); setIsMobileNavOpen(false); }}
            >
              <Icons.Manage /> Manage Classroom
            </button>
          </nav>
          
          {/* Teacher Profile Section */}
          {userData && (
            <div className="sidebar-profile" style={{
              padding: '16px',
              borderTop: '1px solid rgba(16, 137, 211, 0.15)',
              borderBottom: '1px solid rgba(16, 137, 211, 0.15)',
              marginTop: 'auto',
              marginBottom: '10px',
              background: 'rgba(16, 137, 211, 0.05)',
              borderRadius: '8px',
              margin: '10px 16px'
            }}>
              <div style={{ fontWeight: '600', color: '#1a2b3c', fontSize: '0.95rem', marginBottom: '4px' }}>
                {teacherName}
              </div>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                {teacherEmail}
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

        {/* Right Main Content */}
        <main className="dashboard-content">
          
          {/* 1. Create Classroom View */}
          {activeTab === 'create' && (
            <div className="view-container fade-in">
              <header className="content-header">
                <h2 className="content-title">Create New Classroom</h2>
                <p className="content-subtitle">Set up a new space for your students.</p>
              </header>
              <div className="form-card">
                <form onSubmit={handleCreateClassroom}>
                  <div className="form-group">
                    <label>Subject Name</label>
                    <input 
                      type="text" 
                      name="subject" 
                      className="form-input" 
                      placeholder="e.g. Mathematics" 
                      value={formData.subject}
                      onChange={handleInputChange}
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <div style={{ display: 'flex', gap: '20px' }}>
                      <div style={{ flex: 1 }}>
                        <label>Class / Grade</label>
                        <input 
                          type="text" 
                          name="classGrade" 
                          className="form-input" 
                          placeholder="e.g. 10" 
                          value={formData.classGrade}
                          onChange={handleInputChange}
                          required 
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label>Division</label>
                        <input 
                          type="text" 
                          name="division" 
                          className="form-input" 
                          placeholder="e.g. A" 
                          value={formData.division}
                          onChange={handleInputChange}
                          required 
                        />
                      </div>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Teacher's Name</label>
                    <input 
                      type="text" 
                      name="teacherName" 
                      className="form-input" 
                      placeholder="e.g. Mr. Sharma" 
                      value={formData.teacherName}
                      onChange={handleInputChange}
                      required 
                    />
                  </div>
                  <button type="submit" className="submit-btn">Create Classroom</button>
                </form>
              </div>
            </div>
          )}

          {/* 2. My Classroom View (List of Cards) */}
          {activeTab === 'my-classroom' && !selectedClassroom && (
            <div className="view-container fade-in">
              <header className="content-header">
                <h2 className="content-title">My Classrooms</h2>
                <p className="content-subtitle">Access and manage your active classes.</p>
              </header>
              <div className="classroom-grid">
                {classrooms.map((room) => (
                  <div key={room.id} className="classroom-card">
                    <div className="card-header">
                      <h3 className="card-subject">{room.subject}</h3>
                      <div className="card-details">Class {room.classGrade} - {room.division}</div>
                    </div>
                    <div className="card-body">
                      <div className="teacher-name">{room.teacher}</div>
                      <div className="class-code">Code: {room.code}</div>
                      <button 
                        className="enter-class-btn"
                        onClick={() => setSelectedClassroom(room)}
                      >
                        Enter
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. Manage Classroom View */}
          {activeTab === 'manage' && (
            <div className="view-container fade-in">
              <header className="content-header">
                <h2 className="content-title">Manage Classrooms</h2>
                <p className="content-subtitle">Delete your existing classrooms.</p>
              </header>
              <div className="manage-table-container">
                <table className="manage-table">
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Class & Div</th>
                      <th>Teacher</th>
                      <th>Students</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                      {classrooms.map((room) => (
                        <tr key={room._id}>
                          <td>{room.subject}</td>
                          <td>{room.classGrade} - {room.division}</td>
                          <td>{room.teacherName}</td>
                          <td>{Array.isArray(room.students) ? room.students.length : 0}</td>
                          <td>
                            <button 
                              className="sidebar-btn delete-account-btn" 
                              style={{ padding: '8px 16px', fontSize: '0.85rem', width: 'auto' }}
                              onClick={() => initiateDeleteClassroom(room._id)}
                            >
                              <Icons.Trash /> Delete
                            </button>
                          </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}


          {/* 4. Inside Classroom Workspace */}
          {selectedClassroom && (
            <div className="view-container fade-in">
              <header className="content-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 className="content-title">{selectedClassroom.subject} Workspace</h2>
                  <p className="content-subtitle">Class {selectedClassroom.classGrade}-{selectedClassroom.division} • Code: {selectedClassroom.code}</p>
                </div>
                <button className="sidebar-btn" onClick={() => setSelectedClassroom(null)}>
                  Back to Classes
                </button>
              </header>

              {/* Post Content Form */}
              <div className="form-card" style={{ maxWidth: '100%' }}>
                <h3 style={{ marginBottom: '1.5rem', color: '#1a2b3c' }}>Share with your class</h3>
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  const title = e.target.postTitle.value;
                  const desc = e.target.postDesc.value;
                  const videoLink = e.target.postVideo.value;
                  
                  if (!title && !desc) return;

                  setIsLoading(true);

                  const postData = {
                    classroomId: selectedClassroom._id,
                    title,
                    description: desc,
                    videoLink,
                    files: selectedFiles,
                    teacherName
                  };

                  const result = await postAPI.createPost(postData);
                  
                  if (result.success) {
                    // Refresh posts
                    const postsResult = await postAPI.getClassroomPosts(selectedClassroom._id);
                    if (postsResult.success) {
                      setPosts(postsResult.data.posts);
                    }
                    
                    e.target.reset();
                    setSelectedFiles([]);
                    setNotification({
                      isOpen: true,
                      title: 'Posted!',
                      message: 'Your message has been posted to the stream.',
                      buttonText: 'Done'
                    });
                  } else {
                    setNotification({
                      isOpen: true,
                      title: 'Error',
                      message: result.message,
                      type: 'error'
                    });
                  }
                  
                  setIsLoading(false);
                }}>
                  <div className="form-group">
                    <input name="postTitle" type="text" className="form-input" placeholder="Title of your post / material" required />
                  </div>
                  <div className="form-group">
                    <textarea name="postDesc" className="form-textarea" placeholder="Description or instructions..." required></textarea>
                  </div>
                  
                  {/* File Upload Section */}
                  <div className="file-upload-section" onClick={() => document.getElementById('fileInput').click()}>
                    <input 
                      id="fileInput" 
                      type="file" 
                      multiple 
                      style={{ display: 'none' }} 
                      onChange={handleFileChange} 
                    />
                    <p style={{ color: '#64748b' }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '-6px', marginRight: '8px' }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                      Click to Upload Files
                    </p>
                    <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.5rem' }}>
                      Supported Types: Images, PDF, Docs (Max 15MB per file)
                    </p>
                  </div>

                  {/* Selected Files Preview */}
                  {selectedFiles.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
                      {selectedFiles.map((file, index) => (
                        <div key={index} style={{ 
                          background: '#f1f5f9', 
                          padding: '8px 12px', 
                          borderRadius: '20px', 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '8px',
                          fontSize: '0.9rem',
                          color: '#334155'
                        }}>
                          <span>📄 {file.name}</span>
                          <button type="button" onClick={() => removeFile(index)} style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="form-group">
                     <input name="postVideo" type="text" className="form-input" placeholder="Add Video Link (YouTube URL)" />
                  </div>

                  <button type="submit" className="submit-btn" style={{ width: 'auto', padding: '12px 40px' }}>
                    Post to Stream
                  </button>
                </form>
              </div>

              {/* Real Stream */}
              <div style={{ marginTop: '3rem' }}>
                <h3 style={{ marginBottom: '1.5rem', color: '#334155' }}>Class Stream</h3>
                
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
                        borderLeft: '4px solid #3b82f6'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                          <h4 style={{ fontSize: '1.2rem', color: '#1a2b3c', margin: 0 }}>{post.title}</h4>
                          <span style={{ fontSize: '0.9rem', color: '#64748b' }}>
                            {new Date(post.createdAt).toLocaleDateString()}
                          </span>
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
                        
                        <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                           <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: '#94a3b8' }}>
                             <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'white' }}>
                                {(cleanName(post.teacherName) || 'T').charAt(0)}
                              </div>
                              <span>Posted by {cleanName(post.teacherName)}</span>
                             {post.isEdited && <span style={{ fontStyle: 'italic', fontSize: '0.8rem' }}>(Edited)</span>}
                           </div>

                             {/* Edit/Delete Actions */}
                             <div style={{ display: 'flex', gap: '10px' }}>
                               {!post.isDeleted && (
                                 <>
                                   <button 
                                     onClick={() => startEditingPost(post)}
                                     style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
                                     title="Edit"
                                   >
                                     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                                   </button>
                                   <button 
                                     onClick={() => initiateDeletePost(post._id)}
                                     style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}
                                     title="Delete"
                                   >
                                     <Icons.Trash />
                                   </button>
                                 </>
                               )}
                               {post.isDeleted && (
                                 <div style={{ color: '#ef4444', fontSize: '0.9rem', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                   <Icons.Trash /> This message is deleted by {post.deletedBy}
                                 </div>
                               )}
                             </div>
                        </div>

                      {/* Edit Modal / Inline Edit */}
                      {editingPost && editingPost._id === post._id && (
                        <div className="fixed-edit-overlay" style={{
                           position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
                           background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                        }}>
                           <div style={{ background: 'white', padding: '2rem', borderRadius: '16px', width: '90%', maxWidth: '500px' }}>
                              <h3>Edit Post</h3>
                              <form onSubmit={saveEditedPost}>
                                <div className="form-group">
                                  <label>Title</label>
                                  <input 
                                    className="form-input" 
                                    value={editingPost.title} 
                                    onChange={(e) => setEditingPost({...editingPost, title: e.target.value})}
                                    required
                                  />
                                </div>
                                <div className="form-group">
                                  <label>Description</label>
                                  <textarea 
                                    className="form-textarea" 
                                    value={editingPost.description} 
                                    onChange={(e) => setEditingPost({...editingPost, description: e.target.value})}
                                    required
                                  />
                                </div>
                                
                                {/* Edit Files */}
                                <div className="form-group">
                                    <label>Attachments</label>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                                        {editingPost.files && editingPost.files.map((file, idx) => (
                                            <div key={idx} style={{ 
                                                border: '1px solid #e2e8f0', 
                                                borderRadius: '8px', 
                                                padding: '10px 14px', 
                                                background: '#fff', 
                                                display: 'flex', 
                                                alignItems: 'center', 
                                                justifyContent: 'space-between',
                                                fontSize: '0.9rem',
                                                color: '#334155',
                                                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                                            }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                  <span style={{ fontSize: '1.2rem' }}>📄</span>
                                                  <span>{file.name}</span>
                                                </div>
                                                <button type="button" onClick={() => removeEditFile(idx)} style={{ 
                                                  border: 'none', 
                                                  background: '#fee2e2', 
                                                  color: '#ef4444', 
                                                  cursor: 'pointer',
                                                  borderRadius: '50%',
                                                  width: '24px',
                                                  height: '24px',
                                                  display: 'flex',
                                                  alignItems: 'center',
                                                  justifyContent: 'center',
                                                  fontSize: '1.1rem',
                                                  lineHeight: '1'
                                                }}>×</button>
                                            </div>
                                        ))}
                                    </div>
                                    
                                    <input 
                                        type="file" 
                                        id="edit-file-upload"
                                        multiple 
                                        style={{ display: 'none' }} 
                                        onChange={handleEditFileChange}
                                    />
                                    <label htmlFor="edit-file-upload" className="choose-file-btn">
                                      Choose Files
                                    </label>
                                </div>

                                {/* Edit Video */}
                                <div className="form-group">
                                    <label>Video Link</label>
                                    <input 
                                        className="form-input" 
                                        value={editingPost.videoLink || ''} 
                                        onChange={(e) => setEditingPost({...editingPost, videoLink: e.target.value})}
                                        placeholder="https://youtube.com/..."
                                    />
                                </div>

                                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', justifyContent: 'flex-end' }}>
                                   <button type="button" className="btn-secondary" onClick={cancelEditingPost} style={{ padding: '8px 16px', border: '1px solid #ccc', borderRadius: '8px', background: 'transparent' }}>Cancel</button>
                                   <button type="submit" className="submit-btn" style={{ width: 'auto' }}>Save Changes</button>
                                </div>
                              </form>
                           </div>
                        </div>
                      )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-stream" style={{ textAlign: 'center', padding: '3rem', background: '#f8fafc', borderRadius: '16px', border: '2px dashed #e2e8f0' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                    <h4 style={{ color: '#64748b' }}>No posts yet. Share something with your class!</h4>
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
        type={notification.type}
        buttonText={notification.buttonText}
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

export default TeacherClassroom;
