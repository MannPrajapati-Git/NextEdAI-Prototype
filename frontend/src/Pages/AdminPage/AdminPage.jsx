import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './AdminPage.css';
import { adminAPI } from '../../utils/api';
import ConfirmationModal from '../../Components/ConfirmationModal/ConfirmationModal';
import InputModal from '../../Components/ConfirmationModal/InputModal';
import { socket } from '../../utils/socket';

const AdminPage = () => {
  // State
  const [activeView, setActiveView] = useState('teachers');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modals, setModals] = useState({
    teacherModal: false,
    studentModal: false,
    bannedTeacherModal: false,
    bannedStudentModal: false,
    teacherProfileModal: false,
    studentProfileModal: false,
    studentRequestModal: false,
    approvalInputModal: false,
    rejectionInputModal: false,
    classroomContentModal: false,
    postModal: false,
  });
  const [classroomPosts, setClassroomPosts] = useState([]);
  const [currentClassroom, setCurrentClassroom] = useState(null);
  const [currentPost, setCurrentPost] = useState(null);
  const [postLoading, setPostLoading] = useState(false);
  const [currentTeacher, setCurrentTeacher] = useState(null);
  const [currentStudent, setCurrentStudent] = useState(null);
  const [confirm, setConfirm] = useState({ visible: false, title: '', message: '', onConfirm: null });
  const [toasts, setToasts] = useState([]);
  const [teacherSearch, setTeacherSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [loading, setLoading] = useState(false);

  // Real Data from Backend
  const [stats, setStats] = useState({ totalTeachers: 0, activeTeachers: 0, pendingRequests: 0, bannedTeachers: 0 });
  const [teachers, setTeachers] = useState([]);
  const [teacherRequests, setTeacherRequests] = useState([]);
  const [bannedTeachers, setBannedTeachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  // Student data
  const [students, setStudents] = useState([]);
  const [studentRequests, setStudentRequests] = useState([]);
  const [studentStats, setStudentStats] = useState({ totalStudents: 0, activeStudents: 0, pendingRequests: 0, bannedStudents: 0 });
  const [bannedStudents, setBannedStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Classroom students viewer
  const [classroomStudentsData, setClassroomStudentsData] = useState(null); // { classroom, students }
  const [classroomStudentsLoading, setClassroomStudentsLoading] = useState(false);

  // Admin Data
  const navigate = useNavigate();
  const [admin, setAdmin] = useState({ name: 'Super Admin', email: 'admin@nexted.ai' });

  useEffect(() => {
    const data = localStorage.getItem('admin_data');
    if (data) {
      setAdmin(JSON.parse(data));
    }
  }, []);

  const fetchAllTeacherData = async () => {
    await Promise.all([
      fetchStats(),
      fetchTeachers(),
      fetchTeacherRequests(),
      fetchBannedTeachers(),
      fetchStudents(),
      fetchStudentStats(),
      fetchStudentRequests(),
      fetchBannedStudents()
    ]);
  };

  // Socket listener for new teacher requests
  useEffect(() => {
    if (!socket.connected) socket.connect();

    const handleNewRequest = (data) => {
      showToast('New teacher registration request received!');
      
      // Update stats
      setStats(prev => ({
        ...prev,
        pendingRequests: prev.pendingRequests + 1,
        totalTeachers: prev.totalTeachers + 1
      }));

      // Update requests list
      setTeacherRequests(prev => {
        // checks if already exists
        if (prev.find(r => r.email === data.data.email)) return prev;
        
        const newRequest = {
          ...data.data,
          id: data.data._id,
          initials: `${data.data.name?.charAt(0) || ''}${data.data.surname?.charAt(0) || ''}`,
          qualification: data.data.qualifications,
          experience: 'N/A',
          dept: data.data.department
        };
        return [newRequest, ...prev];
      });
    };

    socket.on('admin-new-teacher-request', handleNewRequest);

    return () => {
      socket.off('admin-new-teacher-request', handleNewRequest);
    };
  }, []);

  // Socket listener for new student requests
  useEffect(() => {
    if (!socket.connected) socket.connect();

    const handleNewStudent = (data) => {
      showToast('New student registration request received!');
      
      // Update stats
      setStudentStats(prev => ({
        ...prev,
        pendingRequests: prev.pendingRequests + 1,
        totalStudents: prev.totalStudents + 1
      }));

      // Update student requests list
      setStudentRequests(prev => {
        if (prev.find(s => s.email === data.data.email)) return prev;
        const newRequest = {
          ...data.data,
          id: data.data._id,
          initials: `${data.data.name?.charAt(0) || 'S'}`,
          role: 'student'
        };
        return [newRequest, ...prev];
      });
    };

    socket.on('admin-new-student-request', handleNewStudent);

    return () => {
      socket.off('admin-new-student-request', handleNewStudent);
    };
  }, []);

  // Fetch all teacher data on mount
  useEffect(() => {
    fetchAllTeacherData();
  }, []);

  const fetchStats = async () => {
    const result = await adminAPI.getTeacherStats();
    if (result.success) {
      setStats(result.data.data);
    }
  };

  const fetchTeachers = async () => {
    const result = await adminAPI.getAllTeachers();
    if (result.success) {
      setTeachers(result.data.data.map(t => ({
        ...t,
        id: t._id,
        initials: `${t.name?.charAt(0) || ''}${t.surname?.charAt(0) || ''}`,
        dept: t.department
      })));
    }
  };

  const fetchTeacherRequests = async () => {
    const result = await adminAPI.getTeacherRequests();
    if (result.success) {
      setTeacherRequests(result.data.data.map(t => ({
        ...t,
        id: t._id,
        initials: `${t.name?.charAt(0) || ''}${t.surname?.charAt(0) || ''}`,
        qualification: t.qualifications,
        experience: 'N/A', // Not in our model
        dept: t.department
      })));
    }
  };

  const fetchBannedTeachers = async () => {
    const result = await adminAPI.getBannedTeachers();
    if (result.success) {
      setBannedTeachers(result.data.data.map(t => ({
        ...t,
        id: t._id,
        initials: `${t.name?.charAt(0) || ''}${t.surname?.charAt(0) || ''}`,
        dept: t.department
      })));
    }
  };

  const fetchStudents = async () => {
    const result = await adminAPI.getAllStudents();
    if (result.success) {
      setStudents(result.data.data.map(s => ({
        ...s,
        id: s._id,
        initials: `${s.name?.charAt(0) || 'S'}`,
        role: 'student'
      })));
    }
  };

  const fetchStudentStats = async () => {
    const result = await adminAPI.getStudentStats();
    if (result.success) {
      setStudentStats(result.data.data);
    }
  };

  const fetchStudentRequests = async () => {
    const result = await adminAPI.getStudentRequests();
    if (result.success) {
      setStudentRequests(result.data.data);
    }
  };

  const fetchBannedStudents = async () => {
    const result = await adminAPI.getBannedStudents();
    if (result.success) {
      setBannedStudents(result.data.data.map(s => ({
        ...s,
        id: s._id,
        initials: `${s.name?.charAt(0) || 'S'}`,
        role: 'student'
      })));
    }
  };

  const handleLogout = () => {
    showConfirm('Logout?', 'Are you sure you want to logout?', () => {
      localStorage.removeItem('admin_data');
      navigate('/adminpage/adminlogin');
    });
  };

  // Refs for touch swipe
  const touchStartX = useRef(0);

  // Derived counts from real data
  const totalTeachers = stats.totalTeachers;
  const activeTeachers = stats.activeTeachers;
  const pendingTeachers = stats.pendingRequests;
  const bannedTeachersCount = stats.bannedTeachers;

  const totalStudents = studentStats.totalStudents;
  const activeStudents = studentStats.activeStudents;
  const pendingStudents = studentStats.pendingRequests || 0;
  const bannedStudentsCount = studentStats.bannedStudents;

  // Handlers
  const toggleSidebar = () => setSidebarOpen(prev => !prev);
  const closeSidebar = () => setSidebarOpen(false);

  const openModal = (modalId) => {
    setModals(prev => ({ ...prev, [modalId]: true }));
    document.body.style.overflow = 'hidden';
  };

  const closeModal = (modalId) => {
    setModals(prev => ({ ...prev, [modalId]: false }));
    document.body.style.overflow = '';
  };

  const showConfirm = (title, message, onConfirm, options = {}) => {
    setConfirm({ visible: true, title, message, onConfirm, options });
  };

  const hideConfirm = () => {
    setConfirm({ visible: false, title: '', message: '', onConfirm: null });
  };

  const showToast = (message) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  // Teacher Actions
  const handleApproveClick = (teacherId, teacherName) => {
    setCurrentTeacher({ id: teacherId, name: teacherName });
    openModal('approvalInputModal');
  };

  const handleApproveSubmit = async (message) => {
    closeModal('approvalInputModal');
    const finalMessage = message.trim() || 'Your account has been approved. Welcome to NextEd AI!';
    const result = await adminAPI.approveTeacher(currentTeacher.id, finalMessage);
    if (result.success) {
      showToast('Teacher approved successfully!');
      await fetchAllTeacherData();
    } else {
      showToast('Failed to approve teacher');
    }
    setCurrentTeacher(null);
  };

  const handleRejectClick = (teacherId, teacherName) => {
    setCurrentTeacher({ id: teacherId, name: teacherName });
    openModal('rejectionInputModal');
  };

  const handleRejectSubmit = async (reason) => {
    closeModal('rejectionInputModal');
    if (!reason.trim()) {
      showToast('Rejection reason is required');
      return;
    }
    const result = await adminAPI.rejectTeacher(currentTeacher.id, reason);
    if (result.success) {
      showToast('Teacher rejected');
      await fetchAllTeacherData();
    } else {
      showToast('Failed to reject teacher');
    }
    setCurrentTeacher(null);
  };

  const handleDelete = async (teacherId, teacherName) => {
    showConfirm(`Delete ${teacherName}?`, 'This will DELETE all classrooms created by this teacher!', async () => {
      const result = await adminAPI.deleteTeacher(teacherId);
      if (result.success) {
        showToast(`${teacherName} has been deleted`);
        await fetchAllTeacherData();
      } else {
        showToast('Failed to delete teacher');
      }
    }, { isDanger: true, confirmText: "Yes, Delete" });
  };

  const handleBan = async (teacherId, teacherName) => {
    showConfirm(`Ban ${teacherName}?`, `${teacherName} will lose platform access.`, async () => {
      const result = await adminAPI.banTeacher(teacherId);
      if (result.success) {
        showToast(`${teacherName} has been banned`);
        await fetchAllTeacherData();
      } else {
        showToast('Failed to ban teacher');
      }
    }, { isDanger: true, confirmText: "Yes, Ban" });
  };

  const handleUnban = async (teacherId, teacherName) => {
    showConfirm(`Unban ${teacherName}?`, `${teacherName} will regain platform access.`, async () => {
      const result = await adminAPI.unbanTeacher(teacherId);
      if (result.success) {
        showToast(`${teacherName} has been unbanned`);
        await fetchAllTeacherData();
      } else {
        showToast('Failed to unban teacher');
      }
    }, { isDanger: false, confirmText: "Yes, Unban" });
  };

  // Student Approve/Reject Actions
  const handleStudentApproveClick = (studentId, studentName) => {
    setCurrentStudent({ id: studentId, name: studentName });
    openModal('approvalInputModal');
  };

  const handleStudentRejectClick = (studentId, studentName) => {
    setCurrentStudent({ id: studentId, name: studentName });
    openModal('rejectionInputModal');
  };

  const handleStudentApproveSubmit = async (approvalMessage) => {
    if (!currentStudent) return;

    const result = await adminAPI.approveStudent(currentStudent.id, approvalMessage);
    
    if (result.success) {
      showToast(`✅ ${currentStudent.name} approved successfully!`);
      
      // Update student requests
      setStudentRequests(prev => prev.filter(s => s.id !== currentStudent.id));
      
      // Update stats
      setStudentStats(prev => ({
        ...prev,
        pendingRequests: prev.pendingRequests - 1,
        activeStudents: prev.activeStudents + 1
      }));

      // Fetch fresh data
      await fetchStudents();
      
      closeModal('approvalInputModal');
      setCurrentStudent(null);
    } else {
      showToast('❌ Failed to approve student');
    }
  };

  const handleStudentRejectSubmit = async (rejectedReason) => {
    if (!currentStudent) return;

    const result = await adminAPI.rejectStudent(currentStudent.id, rejectedReason);
    
    if (result.success) {
      showToast(`❌ ${currentStudent.name} rejected`);
      
      // Remove from requests
      setStudentRequests(prev => prev.filter(s => s.id !== currentStudent.id));
      
      // Update stats
      setStudentStats(prev => ({
        ...prev,
        pendingRequests: prev.pendingRequests - 1,
        totalStudents: prev.totalStudents - 1
      }));
      
      closeModal('rejectionInputModal');
      setCurrentStudent(null);
    } else {
      showToast('❌ Failed to reject student');
    }
  };

  // Student Actions
  const handleStudentDelete = async (studentId, studentName) => {
    showConfirm(`Delete ${studentName}?`, 'This will permanently remove the student account.', async () => {
      const result = await adminAPI.deleteStudent(studentId);
      if (result.success) {
        showToast(`${studentName} deleted`);
        await fetchStudents();
        await fetchBannedStudents();
        await fetchStudentStats();
      } else {
        showToast('Failed to delete student');
      }
    }, { isDanger: true, confirmText: "Yes, Delete" });
  };

  const handleStudentBan = async (studentId, studentName) => {
    showConfirm(`Ban ${studentName}?`, 'Student will be logged out instantly.', async () => {
      const result = await adminAPI.banStudent(studentId);
      if (result.success) {
        showToast(`${studentName} banned`);
        await fetchStudents();
        await fetchBannedStudents();
        await fetchStudentStats();
      } else {
        showToast('Failed to ban student');
      }
    }, { isDanger: true, confirmText: "Yes, Ban" });
  };

  const handleStudentUnban = async (studentId, studentName) => {
    showConfirm(`Unban ${studentName}?`, 'Student will regain access.', async () => {
      const result = await adminAPI.unbanStudent(studentId);
      if (result.success) {
        showToast(`${studentName} unbanned`);
        await fetchStudents();
        await fetchBannedStudents();
        await fetchStudentStats();
      } else {
        showToast('Failed to unban student');
      }
    }, { isDanger: false, confirmText: "Yes, Unban" });
  };

  const viewStudentProfile = async (studentId) => {
    const result = await adminAPI.getStudentProfile(studentId);
    if (result.success) {
      setSelectedStudent(result.data.data);
      openModal('studentProfileModal');
    } else {
      showToast('Failed to load student profile');
    }
  };

  const viewTeacherProfile = async (teacherId) => {
    const result = await adminAPI.getTeacherProfile(teacherId);
    if (result.success) {
      setSelectedTeacher(result.data.data);
      openModal('teacherProfileModal');
    } else {
      showToast('Failed to load teacher profile');
    }
  };

  const viewClassroomStudents = async (classroom) => {
    setClassroomStudentsLoading(true);
    setClassroomStudentsData({ classroom, students: [] });
    const result = await adminAPI.getClassroomStudents(classroom._id);
    if (result.success) {
      setClassroomStudentsData(result.data.data);
    } else {
      showToast('Failed to load student list');
      setClassroomStudentsData(null);
    }
    setClassroomStudentsLoading(false);
  };

  // Classroom & Post Management Handlers
  const handleAdminDeleteClassroom = async (classroomId, classroomName) => {
    showConfirm(`Delete Classroom?`, `This will permanently delete "${classroomName}" and all its posts!`, async () => {
      const result = await adminAPI.deleteClassroom(classroomId);
      if (result.success) {
        showToast('Classroom deleted successfully');
        // Refresh teacher profile to show updated list
        if (selectedTeacher) {
          viewTeacherProfile(selectedTeacher.teacher._id);
        }
      } else {
        showToast('Failed to delete classroom');
      }
    }, { isDanger: true, confirmText: 'Yes, Delete' });
  };

  const openClassroomContent = async (classroom) => {
    setCurrentClassroom(classroom);
    setPostLoading(true);
    openModal('classroomContentModal');
    
    const result = await adminAPI.getClassroomPosts(classroom._id);
    if (result.success) {
      setClassroomPosts(result.data.data || []);
    } else {
      showToast('Failed to load classroom posts');
    }
    setPostLoading(false);
  };

  const handleAdminDeletePost = async (postId) => {
    showConfirm('Delete Post?', 'Are you sure you want to delete this post?', async () => {
      const result = await adminAPI.adminDeletePost(postId, admin.email);
      if (result.success) {
        showToast('Post deleted');
        // Refresh posts
        const updatedPosts = await adminAPI.getClassroomPosts(currentClassroom._id);
        if (updatedPosts.success) setClassroomPosts(updatedPosts.data.data);
      } else {
        showToast('Failed to delete post');
      }
    }, { isDanger: true });
  };

  const handleAdminSavePost = async (postData) => {
    let result;
    if (currentPost) {
      result = await adminAPI.adminUpdatePost(currentPost._id, postData);
    } else {
      result = await adminAPI.adminCreatePost(currentClassroom._id, {
        ...postData,
        teacherName: `Admin (${admin.name})`
      });
    }

    if (result.success) {
      showToast(currentPost ? 'Post updated' : 'Post created');
      closeModal('postModal');
      // Refresh posts
      const updatedPosts = await adminAPI.getClassroomPosts(currentClassroom._id);
      if (updatedPosts.success) setClassroomPosts(updatedPosts.data.data);
    } else {
      showToast('Failed to save post');
    }
  };

  const openPostModal = (post = null) => {
    setCurrentPost(post);
    openModal('postModal');
  };

  // Filtered lists
  const filteredTeachers = teachers.filter(t =>
    (t.name || '').toLowerCase().includes(teacherSearch.toLowerCase()) ||
    t.email.toLowerCase().includes(teacherSearch.toLowerCase()) ||
    (t.dept || '').toLowerCase().includes(teacherSearch.toLowerCase())
  );

  const filteredStudents = students.filter(s =>
    (s.name || '').toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.email?.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.studentId?.toLowerCase().includes(studentSearch.toLowerCase()) ||
    (s.courseDepartment || '').toLowerCase().includes(studentSearch.toLowerCase()) ||
    (s.year || '').toLowerCase().includes(studentSearch.toLowerCase())
  );

  // Touch swipe for sidebar
  useEffect(() => {
    const handleTouchStart = (e) => {
      touchStartX.current = e.changedTouches[0].screenX;
    };
    const handleTouchEnd = (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX.current;
      if (diff > 80 && touchStartX.current < 40 && window.innerWidth <= 900) {
        setSidebarOpen(true);
      }
      if (diff < -80 && sidebarOpen) {
        setSidebarOpen(false);
      }
    };
    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchend', handleTouchEnd, { passive: true });
    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [sidebarOpen]);

  // Escape key handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (confirm.visible) {
          hideConfirm();
          return;
        }
        const anyModalOpen = Object.values(modals).some(v => v);
        if (anyModalOpen) {
          setModals({
            teacherModal: false,
            studentModal: false,
            bannedTeacherModal: false,
            bannedStudentModal: false,
            teacherProfileModal: false,
            studentProfileModal: false,
            studentRequestModal: false,
            approvalInputModal: false,
            rejectionInputModal: false,
          });
          document.body.style.overflow = '';
        }
        if (sidebarOpen) closeSidebar();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [confirm.visible, modals, sidebarOpen]);

  return (
    <>
      <button
        className={`hamburger ${sidebarOpen ? 'active' : ''}`}
        onClick={toggleSidebar}
        aria-label="Toggle menu"
      >
        <span></span><span></span><span></span>
      </button>
      <div className={`sidebar-overlay ${sidebarOpen ? 'active' : ''}`} onClick={closeSidebar}></div>

      <div className="dashboard">
        {/* Sidebar */}
        <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="brand">
            <div className="brand-icon">
              <svg viewBox="0 0 24 24"><path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/></svg>
            </div>
            <h1 className="gradient-text">NextEd AI</h1>
            <p className="brand-subtitle">Super Admin Panel</p>
          </div>
          <p className="nav-section-label">Management</p>
          <div className="nav-buttons">
            <button
              className={`nav-btn ${activeView === 'teachers' ? 'active' : ''}`}
              onClick={() => { setActiveView('teachers'); closeSidebar(); }}
            >
              <svg viewBox="0 0 24 24"><path d="M20 17a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H9.46c.35.61.54 1.3.54 2h10v11h-9v2h9zM15 7v2H9v-2h6zm0 4v2H9v-2h6zM6 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm0 2a1 1 0 1 1 0 2 1 1 0 0 1 0-2zM2 13c0-2 4-3.1 6-3.1S14 11 14 13v1H2v-1zm2-.17c.55-.52 2.03-1.33 4-1.33s3.45.81 4 1.33V13H4v-.17zM2 18v2h12v-2H2z"/></svg>
              Manage Teachers
            </button>
            <button
              className={`nav-btn ${activeView === 'students' ? 'active' : ''}`}
              onClick={() => { setActiveView('students'); closeSidebar(); }}
            >
              <svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0-6c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm0 7c-2.67 0-8 1.34-8 4v3h16v-3c0-2.66-5.33-4-8-4zm6 5H6v-.99c.2-.72 3.3-2.01 6-2.01s5.8 1.29 6 2v1z"/></svg>
              Manage Students
            </button>
          </div>
          <div className="sidebar-footer">
            <div className="admin-info">
              <div className="admin-avatar">{admin.name ? admin.name.charAt(0).toUpperCase() : 'A'}</div>
              <div className="admin-details">
                <h4 style={{fontSize: '14px', marginBottom: '2px'}}>{admin.name}</h4>
                <span style={{fontSize: '11px', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '120px'}} title={admin.email}>{admin.email}</span>
              </div>
            </div>
            <button onClick={handleLogout} className="logout-btn" style={{marginTop: '10px', width: '100%', padding: '8px', background: 'var(--primary-blue)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600'}}>
              Logout
            </button>
            <button onClick={() => {
                showConfirm('Delete Account?', 'This will permanently delete your admin account.', async () => {
                    try {
                        const response = await axios.delete(`http://localhost:5000/api/admin/delete-account/${admin.email}`);
                        if (response.status === 200) {
                             localStorage.removeItem('admin_data');
                             navigate('/adminpage/adminsignup');
                        }
                    } catch (err) {
                        console.error("Error deleting account:", err);
                        showToast("Failed to delete account");
                    }
                }, { isDanger: true, confirmText: "Yes, Delete" });
            }} className="delete-account-btn" style={{marginTop: '8px', width: '100%', padding: '8px', background: 'rgba(255, 77, 77, 0.1)', color: '#FF4D4D', border: '1px solid rgba(255, 77, 77, 0.2)', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '500', transition: 'all 0.2s'}}>
              Delete Account
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          {/* Teachers View */}
          <div className={`page-view ${activeView === 'teachers' ? 'active' : ''}`} id="teachersView">
            <div className="content-header">
              <div>
                <h2>Manage Teachers</h2>
                <p className="content-header-sub">View and manage all registered teachers</p>
              </div>
              <button className="btn-view-requests" onClick={() => openModal('teacherModal')}>
                <svg viewBox="0 0 24 24" fill="white"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
                View Requests
                {pendingTeachers > 0 && (
                  <span className="request-count-badge">{pendingTeachers}</span>
                )}
              </button>
            </div>
            <div className="stats-row">
              <div className="stat-card">
                <div className="stat-card-icon"><svg viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg></div>
                <h3>{totalTeachers}</h3><p>Total Teachers</p>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon"><svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg></div>
                <h3>{activeTeachers}</h3><p>Active</p>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon"><svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg></div>
                <h3>{pendingTeachers}</h3><p>Pending Requests</p>
              </div>
              <div className="stat-card clickable" onClick={() => openModal('bannedTeacherModal')}>
                <div className="stat-card-icon"><svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/></svg></div>
                <h3>{bannedTeachersCount}</h3><p>Banned</p><div className="click-hint">👆 Tap to manage</div>
              </div>
            </div>

            <div className="table-card">
              <div className="table-card-header">
                <h3>All Teachers</h3>
                <div className="table-search">
                  <svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
                  <input
                    type="text"
                    placeholder="Search teachers..."
                    value={teacherSearch}
                    onChange={(e) => setTeacherSearch(e.target.value)}
                  />
                </div>
              </div>
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Teacher Full Name</th><th>Department</th><th>Actions</th></tr></thead>
                  <tbody id="teacherTableBody">
                    {filteredTeachers.map(teacher => (
                      <tr key={teacher.id} data-name={teacher.name}>
                        <td>
                          <div className="user-cell">
                            <div className="user-avatar">{teacher.initials}</div>
                            <div>
                              <div className="user-name">{teacher.name}</div>
                              <div className="user-email">{teacher.email}</div>
                            </div>
                          </div>
                        </td>
                        <td><span className="department-badge">{teacher.dept}</span></td>
                        <td>
                          <div className="actions-cell">
                            <button className="action-btn" onClick={() => viewTeacherProfile(teacher.id)}>
                              <span className="tooltip">View Profile</span>
                              <svg viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
                            </button>
                            <button className="action-btn" onClick={() => handleDelete(teacher.id, teacher.name)}>
                              <span className="tooltip">Delete</span>
                              <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                            </button>
                            <button className="action-btn" onClick={() => handleBan(teacher.id, teacher.name)}>
                              <span className="tooltip">Ban</span>
                              <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/></svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

              </div>
              
              {/* Mobile Cards (Teachers) */}
              <div className="mobile-cards">
                {filteredTeachers.map(teacher => (
                  <div key={teacher.id} className="mobile-card">
                    <div className="mobile-card-header">
                      <div className="user-cell">
                        <div className="user-avatar">{teacher.initials}</div>
                        <div>
                          <div className="user-name">{teacher.name} {teacher.surname}</div>
                          <div className="user-email">{teacher.email}</div>
                        </div>
                      </div>
                      <div className="action-btn" onClick={(e) => { e.stopPropagation(); viewTeacherProfile(teacher.id); }} style={{background: 'rgba(16,137,211,0.1)', width: '32px', height: '32px'}}>
                        <svg viewBox="0 0 24 24" style={{width: '18px', height: '18px'}}><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
                      </div>
                    </div>
                    <div className="mobile-card-info">
                      <div className="mobile-card-info-item">
                        <span className="mobile-card-info-label">Department</span>
                        <span className="department-badge" style={{alignSelf: 'flex-start'}}>{teacher.dept}</span>
                      </div>
                    </div>
                    <div className="mobile-card-actions">
                      <button className="mobile-action-btn" onClick={() => handleBan(teacher.id, teacher.name)}>
                        <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/></svg>
                        Ban
                      </button>
                      <button className="mobile-action-btn" style={{color: '#FF4D4D', background: 'rgba(255, 77, 77, 0.1)'}} onClick={() => handleDelete(teacher.id, teacher.name)}>
                        <svg viewBox="0 0 24 24" style={{fill: '#FF4D4D'}}><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className={`no-results ${filteredTeachers.length === 0 && teacherSearch ? 'show' : ''}`} id="teacherNoResults">
               <svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
                <p>No teachers found</p>
              </div>
            </div>
          </div>

          {/* Students View */}
          <div className={`page-view ${activeView === 'students' ? 'active' : ''}`} id="studentsView">
            <div className="content-header">
              <div>
                <h2>Manage Students</h2>
                <p className="content-header-sub">View and manage all registered students</p>
              </div>
              <button className="btn-view-requests" onClick={() => openModal('studentRequestModal')}>
                <svg viewBox="0 0 24 24" fill="white"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
                View Requests
                {pendingStudents > 0 && (
                  <span className="request-count-badge">{pendingStudents}</span>
                )}
              </button>
            </div>

            <div className="stats-row">
              <div className="stat-card">
                <div className="stat-card-icon"><svg viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg></div>
                <h3>{studentStats.totalStudents}</h3><p>Total Students</p>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon"><svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg></div>
                <h3>{studentStats.activeStudents}</h3><p>Active</p>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon"><svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg></div>
                <h3>0</h3><p>Pending Requests</p>
              </div>
              <div className="stat-card clickable" onClick={() => openModal('bannedStudentModal')}>
                <div className="stat-card-icon"><svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/></svg></div>
                <h3>{studentStats.bannedStudents}</h3><p>Banned</p><div className="click-hint">👆 Tap to manage</div>
              </div>
            </div>
            
            <div className="table-card">
              <div className="table-card-header">
                <h3>All Students</h3>
                <div className="table-search">
                  <svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
                  <input
                    type="text"
                    placeholder="Search students..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                  />
                </div>
              </div>
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Student Info</th><th>Department / Year</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {filteredStudents.map(student => (
                      <tr key={student.id}>
                        <td>
                          <div className="user-cell">
                            <div className="user-avatar">{student.initials}</div>
                            <div>
                              <div className="user-name">{student.name}</div>
                              <div className="user-email">{student.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div>{student.courseDepartment}</div>
                          <div style={{fontSize: '11px', color: 'var(--muted-text)'}}>Year: {student.year}</div>
                        </td>
                        <td>
                          <span className={`status-badge ${student.isBanned ? 'banned' : 'active'}`}>
                            {student.isBanned ? 'Banned' : 'Active'}
                          </span>
                        </td>
                        <td>
                          <div className="actions-cell">
                            <button className="action-btn" onClick={() => viewStudentProfile(student.id)}>
                              <span className="tooltip">View Profile</span>
                              <svg viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
                            </button>
                            <button className="action-btn" onClick={() => handleStudentDelete(student.id, student.name)}>
                              <span className="tooltip">Delete</span>
                              <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                            </button>
                            {student.isBanned ? (
                              <button className="action-btn" onClick={() => handleStudentUnban(student.id, student.name)}>
                                <span className="tooltip">Unban</span>
                                <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/></svg>
                              </button>
                            ) : (
                              <button className="action-btn" onClick={() => handleStudentBan(student.id, student.name)}>
                                <span className="tooltip">Ban</span>
                                <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/></svg>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards (Students) */}
              <div className="mobile-cards">
                {filteredStudents.map(student => (
                  <div key={student.id} className="mobile-card">
                    <div className="mobile-card-header">
                      <div className="user-cell">
                        <div className="user-avatar student">{student.initials}</div>
                        <div>
                          <div className="user-name">{student.name} {student.surname}</div>
                          <div className="user-email">{student.email}</div>
                        </div>
                      </div>
                      <div className="action-btn" onClick={(e) => { e.stopPropagation(); viewStudentProfile(student.id); }} style={{background: 'rgba(16,137,211,0.1)', width: '32px', height: '32px'}}>
                        <svg viewBox="0 0 24 24" style={{width: '18px', height: '18px'}}><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>
                      </div>
                    </div>
                    <div className="mobile-card-info">
                      <div className="mobile-card-info-item">
                        <span className="mobile-card-info-label">Dept</span>
                        <span className="mobile-card-info-value">{student.courseDepartment}</span>
                      </div>
                      <div className="mobile-card-info-item">
                        <span className="mobile-card-info-label">Year</span>
                        <span className="mobile-card-info-value">{student.year}</span>
                      </div>
                      <div className="mobile-card-info-item">
                        <span className="mobile-card-info-label">Status</span>
                        <span className={`status-badge ${student.isBanned ? 'banned' : 'active'}`} style={{fontSize: '11px', padding: '2px 8px'}}>
                            {student.isBanned ? 'Banned' : 'Active'}
                        </span>
                      </div>
                    </div>
                    <div className="mobile-card-actions">
                        {student.isBanned ? (
                           <button className="mobile-action-btn" onClick={() => handleStudentUnban(student.id, student.name)}>
                             <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/></svg>
                             Unban
                           </button>
                        ) : (
                          <button className="mobile-action-btn" onClick={() => handleStudentBan(student.id, student.name)}>
                             <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/></svg>
                             Ban
                          </button>
                        )}
                      <button className="mobile-action-btn" style={{color: '#FF4D4D', background: 'rgba(255, 77, 77, 0.1)'}} onClick={() => handleStudentDelete(student.id, student.name)}>
                        <svg viewBox="0 0 24 24" style={{fill: '#FF4D4D'}}><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              </div>
          </div>
        </main>
      </div>

      {/* Teacher Requests Modal */}
      <div className={`modal-overlay ${modals.teacherModal ? 'active' : ''}`} onClick={(e) => e.target === e.currentTarget && closeModal('teacherModal')}>
        <div className="modal">
          <div className="modal-header">
            <div className="modal-header-left">
              <h3>Teacher Requests</h3>
              <span className="modal-header-badge">
                <span className="status-dot"></span>
                <span>{pendingTeachers} Pending</span>
              </span>
            </div>
            <button className="modal-close" onClick={() => closeModal('teacherModal')}>
              <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
            </button>
          </div>
          <div className="modal-body">
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Full Name</th><th>Email</th><th>Qualification</th><th>Department</th><th>Status</th><th>Approve</th><th>Reject</th>
                  </tr>
                </thead>
                <tbody>
                  {teacherRequests.map(req => (
                    <tr key={req.id}>
                      <td><div className="user-cell"><div className="user-avatar">{req.initials}</div><div className="user-name">{req.name}</div></div></td>
                      <td style={{ fontSize: 13, color: 'var(--muted-text)' }}>{req.email}</td>
                      <td>{req.qualification}</td>
                      <td><span className="department-badge">{req.dept}</span></td>
                      <td><span className="status-pending"><span className="status-dot"></span>Pending</span></td>
                      <td><button className="btn-approve" onClick={() => handleApproveClick(req.id, req.name)}>Approve</button></td>
                      <td><button className="btn-reject" onClick={() => handleRejectClick(req.id, req.name)}>Reject</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards (Teacher Requests) */}
            <div className="modal-mobile-cards">
              {teacherRequests.map(req => (
                <div key={req.id} className="modal-mobile-card">
                  <div className="mobile-card-header">
                    <div className="user-cell">
                      <div className="user-avatar">{req.initials}</div>
                      <div>
                        <div className="user-name">{req.name}</div>
                        <div className="user-email">{req.email}</div>
                      </div>
                    </div>
                    <span className="department-badge">{req.dept}</span>
                  </div>
                  <div className="mobile-card-info" style={{background: 'rgba(16,137,211,0.03)', padding: '10px', borderRadius: '8px'}}>
                    <div className="mobile-card-info-item">
                       <span className="mobile-card-info-label">Qualification</span>
                       <span className="mobile-card-info-value" style={{fontSize: '13px'}}>{req.qualification}</span>
                    </div>
                  </div>
                  <div className="modal-mobile-card-actions">
                    <button className="btn-approve" onClick={() => handleApproveClick(req.id, req.name)}>Approve</button>
                    <button className="btn-reject" onClick={() => handleRejectClick(req.id, req.name)}>Reject</button>
                  </div>
                </div>
              ))}
            </div>

            {teacherRequests.length === 0 && (
              <div className="empty-modal-state">
                <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                <p>No pending requests! All clear 🎉</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Banned Teachers Modal */}
      <div className={`modal-overlay ${modals.bannedTeacherModal ? 'active' : ''}`} onClick={(e) => e.target === e.currentTarget && closeModal('bannedTeacherModal')}>
        <div className="modal">
          <div className="modal-header">
            <div className="modal-header-left">
              <h3>Banned Teachers</h3>
              <span className="modal-header-badge">
                <svg viewBox="0 0 24 24" style={{ width: 12, height: 12, fill: 'var(--primary-blue)' }}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/></svg>
                <span>{bannedTeachersCount} Banned</span>
              </span>
            </div>
            <button className="modal-close" onClick={() => closeModal('bannedTeacherModal')}>
              <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
            </button>
          </div>
          <div className="modal-body">
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Full Name</th><th>Department</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {bannedTeachers.map(teacher => (
                    <tr key={teacher.id}>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar">{teacher.initials}</div>
                          <div>
                            <div className="user-name">{teacher.name}</div>
                            <div className="user-email">{teacher.email}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className="department-badge">{teacher.dept}</span></td>
                      <td>
                        <span className="status-banned">
                          <svg viewBox="0 0 24 24" style={{ width: 12, height: 12, fill: 'var(--primary-blue)' }}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/></svg>Banned
                        </span>
                      </td>
                      <td><button className="btn-unban" onClick={() => handleUnban(teacher.id, teacher.name)}>Unban</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards (Banned Teachers) */}
            <div className="modal-mobile-cards">
              {bannedTeachers.map(teacher => (
                <div key={teacher.id} className="modal-mobile-card">
                  <div className="mobile-card-header">
                    <div className="user-cell">
                       <div className="user-avatar">{teacher.initials}</div>
                       <div>
                         <div className="user-name">{teacher.name}</div>
                         <div className="user-email">{teacher.email}</div>
                       </div>
                    </div>
                    <span className="department-badge">{teacher.dept}</span>
                  </div>
                  <div className="modal-mobile-card-actions">
                     <button className="btn-unban" style={{width: '100%'}} onClick={() => handleUnban(teacher.id, teacher.name)}>Unban Teacher</button>
                  </div>
                </div>
              ))}
            </div>

            {bannedTeachers.length === 0 && (
              <div className="empty-modal-state">
                <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                <p>No banned teachers! All clear 🎉</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Banned Students Modal */}
      <div className={`modal-overlay ${modals.bannedStudentModal ? 'active' : ''}`} onClick={(e) => e.target === e.currentTarget && closeModal('bannedStudentModal')}>
        <div className="modal">
          <div className="modal-header">
            <div className="modal-header-left">
              <h3>Banned Students</h3>
              <span className="modal-header-badge">
                <svg viewBox="0 0 24 24" style={{ width: 12, height: 12, fill: 'var(--primary-blue)' }}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/></svg>
                <span>{studentStats.bannedStudents} Banned</span>
              </span>
            </div>
            <button className="modal-close" onClick={() => closeModal('bannedStudentModal')}>
              <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
            </button>
          </div>
          <div className="modal-body">
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Student Info</th><th>Department</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {bannedStudents.map(student => (
                    <tr key={student.id}>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar">{student.initials}</div>
                          <div>
                            <div className="user-name">{student.name}</div>
                            <div className="user-email">{student.email}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className="department-badge">{student.courseDepartment}</span></td>
                      <td>
                        <span className="status-banned">
                          <svg viewBox="0 0 24 24" style={{ width: 12, height: 12, fill: 'var(--primary-blue)' }}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/></svg>Banned
                        </span>
                      </td>
                      <td><button className="btn-unban" onClick={() => handleStudentUnban(student.id, student.name)}>Unban</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

             {/* Mobile Cards (Banned Students) */}
             <div className="modal-mobile-cards">
              {bannedStudents.map(student => (
                <div key={student.id} className="modal-mobile-card">
                  <div className="mobile-card-header">
                    <div className="user-cell">
                       <div className="user-avatar">{student.initials}</div>
                       <div>
                         <div className="user-name">{student.name}</div>
                         <div className="user-email">{student.email}</div>
                       </div>
                    </div>
                    <span className="department-badge">{student.courseDepartment}</span>
                  </div>
                  <div className="modal-mobile-card-actions">
                     <button className="btn-unban" style={{width: '100%'}} onClick={() => handleStudentUnban(student.id, student.name)}>Unban Student</button>
                  </div>
                </div>
              ))}
            </div>

            {bannedStudents.length === 0 && (
              <div className="empty-modal-state">
                <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                <p>No banned students! all clear 🎉</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Teacher Profile Modal */}
      {selectedTeacher && (
        <div className={`modal-overlay ${modals.teacherProfileModal ? 'active' : ''}`} onClick={(e) => e.target === e.currentTarget && closeModal('teacherProfileModal')}>
          <div className="modal">
            <div className="modal-header">
              <h3>Teacher Profile</h3>
              <button className="modal-close" onClick={() => closeModal('teacherProfileModal')}>
                <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
              </button>
            </div>
            <div className="modal-body" style={{padding: '24px'}}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'linear-gradient(135deg, #1089D3, #12B1D1)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 'bold' }}>
                  {selectedTeacher.teacher.name?.charAt(0)}
                </div>
                <div>
                  <h4 style={{fontSize: '22px', margin: '0'}}>{selectedTeacher.teacher.name}</h4>
                  <span className={`status-badge ${selectedTeacher.teacher.status === 'approved' ? 'active' : selectedTeacher.teacher.status === 'banned' ? 'banned' : ''}`} style={{ marginTop: '5px', display: 'inline-block' }}>
                    {selectedTeacher.teacher.status.toUpperCase()}
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', background: 'rgba(16, 137, 211, 0.05)', padding: '20px', borderRadius: '12px' }}>
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--muted-text)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 'bold' }}>Basic Info</p>
                  <p style={{ margin: '0 0 10px 0' }}><strong>Email:</strong><br/>{selectedTeacher.teacher.email}</p>
                  <p style={{ margin: '0 0 10px 0' }}><strong>Mobile Number:</strong><br/>{selectedTeacher.teacher.mobileNumber || 'N/A'}</p>
                </div>
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--muted-text)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 'bold' }}>Professional Info</p>
                  <p style={{ margin: '0 0 10px 0' }}><strong>Institution:</strong><br/>{selectedTeacher.teacher.institutionName || 'N/A'}</p>
                  <p style={{ margin: '0 0 10px 0' }}><strong>Designation:</strong><br/>{selectedTeacher.teacher.designation || 'N/A'}</p>
                  <p style={{ margin: '0 0 10px 0' }}><strong>Department:</strong><br/>{selectedTeacher.teacher.department}</p>
                  <p style={{ margin: '0 0 10px 0' }}><strong>Subject:</strong><br/>{selectedTeacher.teacher.subject}</p>
                </div>
              </div>

              <h4 style={{marginTop: '24px', marginBottom: '12px', borderBottom: '1px solid #eaeaea', paddingBottom: '8px'}}>Classrooms Managed ({selectedTeacher.totalClassrooms})</h4>
               {selectedTeacher.classrooms.map((c, idx) => (
                <div key={idx} style={{padding: '12px', background: 'rgba(16, 137, 211, 0.05)', borderRadius: '8px', marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: '0 0 4px 0' }}><strong>{c.classroomName}</strong></p>
                    <p style={{fontSize: '13px', color: 'var(--muted-text)', margin: 0}}>Code: {c.classroomCode} | Students: {c.studentsCount}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      className="action-btn" 
                      onClick={() => viewClassroomStudents(c)}
                      style={{ 
                        background: 'rgba(16, 137, 211, 0.1)', 
                        color: 'var(--primary-blue)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '6px', 
                        padding: '0 16px', 
                        height: '38px',
                        borderRadius: '10px', 
                        border: '1px solid rgba(16,137,211,0.25)', 
                        fontSize: '13px', 
                        fontWeight: '700', 
                        cursor: 'pointer',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        boxShadow: '0 2px 8px rgba(16, 137, 211, 0.05)'
                      }}
                      title="View Students enrolled in this classroom"
                    >
                      <svg viewBox="0 0 24 24" style={{width: '15px', height: '15px', fill: 'currentColor'}}><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
                      Students
                    </button>
                    <button 
                      className="action-btn" 
                      onClick={() => openClassroomContent(c)}
                      style={{ background: 'rgba(16, 137, 211, 0.1)', color: 'var(--primary-blue)' }}
                    >
                      <span className="tooltip">View Posts</span>
                      <svg viewBox="0 0 24 24"><path d="M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 10H3V8h18v8zM5 10h2v4H5v-4zm8 0h6v4h-6v-4z"/></svg>
                    </button>
                    <button 
                      className="action-btn" 
                      onClick={() => handleAdminDeleteClassroom(c._id, c.classroomName)}
                      style={{ background: 'rgba(255, 77, 77, 0.1)', color: '#FF4D4D' }}
                    >
                      <span className="tooltip">Delete Classroom</span>
                      <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                    </button>
                  </div>
                </div>
              ))}
              {selectedTeacher.classrooms.length === 0 && <p style={{color: 'var(--muted-text)'}}>No classrooms created yet.</p>}
            </div>
          </div>
        </div>
      )}

      {/* Classroom Students Modal */}
      {classroomStudentsData && (
        <div
          className="modal-overlay active"
          onClick={(e) => e.target === e.currentTarget && setClassroomStudentsData(null)}
          style={{ zIndex: 1100 }}
        >
          <div className="modal" style={{ maxWidth: '800px', width: '95vw' }}>
            <div className="modal-header">
              <div className="modal-header-left">
                <h3>
                  {classroomStudentsData.classroom?.classroomName || `${classroomStudentsData.classroom?.subject} - ${classroomStudentsData.classroom?.classGrade}${classroomStudentsData.classroom?.division}`}
                </h3>
                <span className="modal-header-badge">
                  <svg viewBox="0 0 24 24" style={{ width: 12, height: 12, fill: 'var(--primary-blue)' }}><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
                  <span>{classroomStudentsData.totalStudents || classroomStudentsData.students?.length || 0} Students</span>
                </span>
              </div>
              <button className="modal-close" onClick={() => setClassroomStudentsData(null)}>
                <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
              </button>
            </div>
            <div className="modal-body">
              {classroomStudentsLoading ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--muted-text)' }}>
                  <div style={{ width: '40px', height: '40px', border: '3px solid rgba(16,137,211,0.15)', borderTopColor: 'var(--primary-blue)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
                  Loading students...
                </div>
              ) : classroomStudentsData.students?.length > 0 ? (
                <>
                  {/* Desktop Table */}
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Enrollment No.</th>
                          <th>Department</th>
                          <th>Semester</th>
                          <th>Status</th>
                          <th>Joined</th>
                        </tr>
                      </thead>
                      <tbody>
                        {classroomStudentsData.students.map((s, idx) => (
                          <tr key={idx}>
                            <td>
                              <div className="user-cell">
                                <div className="user-avatar" style={{ background: 'linear-gradient(135deg, #1089D3, #12B1D1)' }}>{s.name?.charAt(0)?.toUpperCase() || 'S'}</div>
                                <div>
                                  <div className="user-name">{s.name}</div>
                                  <div className="user-email">{s.email}</div>
                                </div>
                              </div>
                            </td>
                            <td style={{ fontSize: '13px' }}>{s.studentId || 'N/A'}</td>
                            <td><span className="department-badge">{s.courseDepartment || 'N/A'}</span></td>
                            <td style={{ fontSize: '13px' }}>{s.year || 'N/A'}</td>
                            <td>
                              <span className={`status-badge ${s.status === 'banned' ? 'banned' : 'active'}`}>
                                {s.status === 'banned' ? 'Banned' : 'Active'}
                              </span>
                            </td>
                            <td style={{ fontSize: '12px', color: 'var(--muted-text)' }}>
                              {s.joinedAt ? new Date(s.joinedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Cards */}
                  <div className="modal-mobile-cards">
                    {classroomStudentsData.students.map((s, idx) => (
                      <div key={idx} className="modal-mobile-card">
                        <div className="mobile-card-header">
                          <div className="user-cell">
                            <div className="user-avatar student" style={{ background: 'linear-gradient(135deg, #1089D3, #12B1D1)' }}>{s.name?.charAt(0)?.toUpperCase() || 'S'}</div>
                            <div>
                              <div className="user-name">{s.name}</div>
                              <div className="user-email">{s.email}</div>
                            </div>
                          </div>
                          <span className={`status-badge ${s.status === 'banned' ? 'banned' : 'active'}`}>
                            {s.status === 'banned' ? 'Banned' : 'Active'}
                          </span>
                        </div>
                        <div className="mobile-card-info">
                          <div className="mobile-card-info-item">
                            <span className="mobile-card-info-label">Enrollment No.</span>
                            <span className="mobile-card-info-value">{s.studentId || 'N/A'}</span>
                          </div>
                          <div className="mobile-card-info-item">
                            <span className="mobile-card-info-label">Department</span>
                            <span className="mobile-card-info-value">{s.courseDepartment || 'N/A'}</span>
                          </div>
                          <div className="mobile-card-info-item">
                            <span className="mobile-card-info-label">Semester</span>
                            <span className="mobile-card-info-value">{s.year || 'N/A'}</span>
                          </div>
                          <div className="mobile-card-info-item">
                            <span className="mobile-card-info-label">Joined</span>
                            <span className="mobile-card-info-value">{s.joinedAt ? new Date(s.joinedAt).toLocaleDateString() : 'N/A'}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="empty-modal-state">
                  <svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0-6c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm0 7c-2.67 0-8 1.34-8 4v3h16v-3c0-2.66-5.33-4-8-4zm6 5H6v-.99c.2-.72 3.3-2.01 6-2.01s5.8 1.29 6 2v1z"/></svg>
                  <p>No students enrolled in this classroom yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Student Requests Modal */}
      <div className={`modal-overlay ${modals.studentRequestModal ? 'active' : ''}`} onClick={(e) => e.target === e.currentTarget && closeModal('studentRequestModal')}>
        <div className="modal">
          <div className="modal-header">
            <div className="modal-header-left">
              <h3>Student Requests</h3>
              <span className="modal-header-badge">
                <span className="status-dot"></span>
                <span>{pendingStudents} Pending</span>
              </span>
            </div>
            <button className="modal-close" onClick={() => closeModal('studentRequestModal')}>
              <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
            </button>
         </div>
          <div className="modal-body">
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Student Info</th><th>Department</th><th>Year</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {studentRequests.map(req => (
                    <tr key={req.id}>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar">{req.initials}</div>
                          <div>
                            <div className="user-name">{req.name}</div>
                            <div className="user-email">{req.email}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className="department-badge">{req.courseDepartment}</span></td>
                      <td>{req.year}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="btn-approve" onClick={() => handleStudentApproveClick(req.id, req.name)}>Approve</button>
                          <button className="btn-reject" onClick={() => handleStudentRejectClick(req.id, req.name)}>Reject</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards (Student Requests) */}
            <div className="modal-mobile-cards">
              {studentRequests.map(req => (
                <div key={req.id} className="modal-mobile-card">
                  <div className="mobile-card-header">
                    <div className="user-cell">
                      <div className="user-avatar">{req.initials}</div>
                      <div>
                        <div className="user-name">{req.name}</div>
                        <div className="user-email">{req.email}</div>
                      </div>
                    </div>
                  </div>
                  <div className="mobile-card-info">
                      <div className="mobile-card-info-item">
                        <span className="mobile-card-info-label">Dept</span>
                        <span className="mobile-card-info-value">{req.courseDepartment}</span>
                      </div>
                      <div className="mobile-card-info-item">
                        <span className="mobile-card-info-label">Year</span>
                        <span className="mobile-card-info-value">{req.year}</span>
                      </div>
                  </div>
                  <div className="modal-mobile-card-actions">
                    <button className="btn-approve" onClick={() => handleStudentApproveClick(req.id, req.name)}>Approve</button>
                    <button className="btn-reject" onClick={() => handleStudentRejectClick(req.id, req.name)}>Reject</button>
                  </div>
                </div>
              ))}
            </div>

            {studentRequests.length === 0 && (
              <div className="empty-modal-state">
                <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                <p>No pending student requests! All clear 🎉</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Student Profile Modal */}
      {selectedStudent && (
        <div className={`modal-overlay ${modals.studentProfileModal ? 'active' : ''}`} onClick={(e) => e.target === e.currentTarget && closeModal('studentProfileModal')}>
          <div className="modal">
            <div className="modal-header">
              <h3>Student Profile</h3>
              <button className="modal-close" onClick={() => closeModal('studentProfileModal')}>
                <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
              </button>
            </div>
            <div className="modal-body" style={{padding: '24px'}}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'linear-gradient(135deg, #1089D3, #12B1D1)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 'bold' }}>
                  {selectedStudent.student.name?.charAt(0)}
                </div>
                <div>
                  <h4 style={{fontSize: '22px', margin: '0'}}>{selectedStudent.student.name}</h4>
                  <span className={`status-badge ${selectedStudent.student.status === 'approved' ? 'active' : selectedStudent.student.status === 'banned' ? 'banned' : ''}`} style={{ marginTop: '5px', display: 'inline-block' }}>
                    {selectedStudent.student.status.toUpperCase()}
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', background: 'rgba(16, 137, 211, 0.05)', padding: '20px', borderRadius: '12px' }}>
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--muted-text)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 'bold' }}>Basic Info</p>
                  <p style={{ margin: '0 0 10px 0' }}><strong>Email:</strong><br/>{selectedStudent.student.email}</p>
                  <p style={{ margin: '0 0 10px 0' }}><strong>Mobile Number:</strong><br/>{selectedStudent.student.mobileNumber || 'N/A'}</p>
                </div>
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--muted-text)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 'bold' }}>Academic Info</p>
                  <p style={{ margin: '0 0 10px 0' }}><strong>Institution:</strong><br/>{selectedStudent.student.institutionName || 'N/A'}</p>
                  <p style={{ margin: '0 0 10px 0' }}><strong>Enrollment No:</strong><br/>{selectedStudent.student.studentId || 'N/A'}</p>
                  <p style={{ margin: '0 0 10px 0' }}><strong>Program:</strong><br/>{selectedStudent.student.programName || 'N/A'}</p>
                  <p style={{ margin: '0 0 10px 0' }}><strong>Department:</strong><br/>{selectedStudent.student.courseDepartment}</p>
                  <p style={{ margin: '0 0 10px 0' }}><strong>Semester:</strong><br/>{selectedStudent.student.year}</p>
                </div>
              </div>

              <h4 style={{marginTop: '24px', marginBottom: '12px', borderBottom: '1px solid #eaeaea', paddingBottom: '8px'}}>Enrolled Classrooms ({selectedStudent.totalJoinedClassrooms})</h4>
              {selectedStudent.joinedClassrooms.map((c, idx) => (
                <div key={idx} style={{padding: '12px', background: 'rgba(16, 137, 211, 0.05)', borderRadius: '8px', marginBottom: '8px'}}>
                  <p><strong>{c.subject}</strong> (Grade {c.classGrade})</p>
                  <p style={{fontSize: '13px', color: 'var(--muted-text)'}}>Code: {c.code} | Teacher: {c.teacherName}</p>
                </div>
              ))}
              {selectedStudent.joinedClassrooms.length === 0 && <p style={{color: 'var(--muted-text)'}}>Not enrolled in any classrooms yet.</p>}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirm.visible}
        onClose={hideConfirm}
        onConfirm={() => {
          if (confirm.onConfirm) confirm.onConfirm();
          hideConfirm();
        }}
        title={confirm.title}
        message={confirm.message}
        confirmText={confirm.options?.confirmText}
        isDanger={confirm.options?.isDanger}
      />

      {/* Approval Input Modal */}
      <InputModal
        isOpen={modals.approvalInputModal}
        onClose={() => closeModal('approvalInputModal')}
        onConfirm={currentStudent ? handleStudentApproveSubmit : handleApproveSubmit}
        title={`Approve ${currentTeacher?.name || currentStudent?.name || 'User'}`}
        message="Enter a welcome message (optional):"
        placeholder="e.g., Welcome to NextEd AI! We're excited to have you."
        required={false}
        isDanger={false}
      />

      {/* Rejection Input Modal */}
      <InputModal
        isOpen={modals.rejectionInputModal}
        onClose={() => closeModal('rejectionInputModal')}
        onConfirm={currentStudent ? handleStudentRejectSubmit : handleRejectSubmit}
        title={`Reject ${currentTeacher?.name || currentStudent?.name || 'User'}`}
        message="Enter the reason for rejection:"
        placeholder="e.g., Insufficient qualifications or incomplete application"
        required={true}
        isDanger={true}
      />

      {/* Classroom Content Modal */}
      <div className={`modal-overlay ${modals.classroomContentModal ? 'active' : ''}`} onClick={(e) => e.target === e.currentTarget && closeModal('classroomContentModal')}>
        <div className="modal" style={{ maxWidth: '800px' }}>
          <div className="modal-header">
            <div className="modal-header-left">
              <h3>{currentClassroom?.classroomName}</h3>
              <span className="modal-header-badge">Posts & Announcements</span>
            </div>
            <button className="modal-close" onClick={() => closeModal('classroomContentModal')}>
              <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
            </button>
          </div>
          <div className="modal-body" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h4 style={{ margin: 0 }}>All Announcements</h4>
              <button className="btn-approve" onClick={() => openPostModal()}>
                + New Announcement
              </button>
            </div>

            {postLoading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <div className="status-dot"></div>
                <p style={{ marginTop: '10px', color: 'var(--muted-text)' }}>Loading posts...</p>
              </div>
            ) : classroomPosts.length > 0 ? (
              <div className="posts-container" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {classroomPosts.map((post) => (
                  <div key={post._id} className="admin-post-card" style={{ background: 'white', padding: '20px', borderRadius: '16px', border: '1px solid rgba(16, 137, 211, 0.1)', boxShadow: '0 2px 12px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <h5 style={{ margin: 0, fontSize: '16px', fontWeight: '700' }}>{post.title}</h5>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="action-btn" onClick={() => openPostModal(post)}>
                          <svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                        </button>
                        <button className="action-btn" onClick={() => handleAdminDeletePost(post._id)} style={{ color: '#FF4D4D' }}>
                          <svg viewBox="0 0 24 24" style={{ fill: '#FF4D4D' }}><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                        </button>
                      </div>
                    </div>
                    <p style={{ fontSize: '14px', color: '#444', lineHeight: '1.6', margin: '0 0 12px 0' }}>{post.description}</p>
                    
                    {/* Attachments Display */}
                    {post.files && post.files.length > 0 && (
                      <div style={{ marginBottom: '12px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {post.files.map((file, fIdx) => (
                          <div key={fIdx} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', background: 'rgba(16, 137, 211, 0.05)', borderRadius: '8px', fontSize: '12px', border: '1px solid rgba(16, 137, 211, 0.1)' }}>
                            <span>📄</span>
                            <span style={{ maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
                            <a href={file.data} download={file.name} style={{ color: 'var(--primary-blue)', fontWeight: '600', textDecoration: 'none' }}>Download</a>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Video Link Display */}
                    {post.videoLink && (
                      <div style={{ marginBottom: '12px' }}>
                        <a href={post.videoLink} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--primary-blue)', textDecoration: 'none', background: 'rgba(16, 137, 211, 0.08)', padding: '6px 12px', borderRadius: '8px' }}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>
                          Watch Video
                        </a>
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: 'var(--muted-text)', borderTop: '1px solid rgba(0,0,0,0.03)', paddingTop: '10px' }}>
                      <span>Posted by: <strong>{(post.teacherName || '').replace(/ undefined$/, '').trim()}</strong></span>
                      <span>{new Date(post.createdAt).toLocaleDateString()} at {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px', background: 'rgba(16, 137, 211, 0.03)', borderRadius: '16px' }}>
                <p style={{ margin: 0, color: 'var(--muted-text)' }}>No announcements found in this classroom.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Admin Post Create/Edit Modal */}
      <div className={`modal-overlay ${modals.postModal ? 'active' : ''}`} onClick={(e) => e.target === e.currentTarget && closeModal('postModal')}>
        <div className="modal" style={{ maxWidth: '500px' }}>
          <div className="modal-header">
            <h3>{currentPost ? 'Update' : 'Create'} Announcement</h3>
            <button className="modal-close" onClick={() => closeModal('postModal')}>
              <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
            </button>
          </div>
          <div className="modal-body" style={{ padding: '24px' }}>
            <form onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const fileInput = e.target.elements.files;
              const files = [];
              
              if (fileInput.files.length > 0) {
                for (let i = 0; i < fileInput.files.length; i++) {
                  const file = fileInput.files[i];
                  const base64 = await new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onload = (e) => resolve(e.target.result);
                    reader.readAsDataURL(file);
                  });
                  files.push({
                    name: file.name,
                    type: file.type,
                    size: (file.size / 1024).toFixed(1) + ' KB',
                    data: base64
                  });
                }
              }

              handleAdminSavePost({
                title: formData.get('title'),
                description: formData.get('description'),
                videoLink: formData.get('videoLink'),
                files: files.length > 0 ? files : (currentPost?.files || [])
              });
            }}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--muted-text)', marginBottom: '6px', textTransform: 'uppercase' }}>Announcement Title</label>
                <input 
                  name="title" 
                  defaultValue={currentPost?.title} 
                  required 
                  placeholder="Enter title..."
                  style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(16, 137, 211, 0.2)', background: 'var(--white)', outline: 'none' }} 
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--muted-text)', marginBottom: '6px', textTransform: 'uppercase' }}>Description</label>
                <textarea 
                  name="description" 
                  defaultValue={currentPost?.description} 
                  required 
                  placeholder="Enter details..."
                  style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(16, 137, 211, 0.2)', background: 'var(--white)', outline: 'none', minHeight: '120px', resize: 'vertical' }} 
                ></textarea>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--muted-text)', marginBottom: '6px', textTransform: 'uppercase' }}>Video Link (Optional)</label>
                <input 
                  name="videoLink" 
                  defaultValue={currentPost?.videoLink} 
                  placeholder="https://youtube.com/..."
                  style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(16, 137, 211, 0.2)', background: 'var(--white)', outline: 'none' }} 
                />
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--muted-text)', marginBottom: '6px', textTransform: 'uppercase' }}>Attachments (PDF, Images, etc.)</label>
                <input 
                  type="file"
                  name="files" 
                  multiple
                  style={{ width: '100%', fontSize: '13px' }} 
                />
                {currentPost?.files?.length > 0 && (
                  <p style={{ fontSize: '11px', color: 'var(--primary-blue)', marginTop: '4px' }}>
                    Existing files: {currentPost.files.length} (uploading new ones will replace them)
                  </p>
                )}
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="submit" className="btn-approve" style={{ flex: 1, padding: '14px' }}>
                  {currentPost ? 'Save Changes' : 'Post Announcement'}
                </button>
                <button type="button" className="btn-reject" onClick={() => closeModal('postModal')} style={{ flex: 1, padding: '14px' }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className="toast">
            {toast.message}
          </div>
        ))}
      </div>
    </>
  );
};

export default AdminPage;