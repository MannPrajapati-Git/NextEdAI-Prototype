import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import HomePage from "./Pages/HomePage/HomePage";
import AboutPage from "./Pages/AboutPage/AboutPage";
import ChatBotPage from "./Pages/ChatBotPage/ChatBotPage";
import TutorPage from "./Pages/TutorPage/TutorPage";
import ScrollToTop from "./Components/ScrollToTop";

// New Pages
import SignupPage from "./Pages/SignupPage/SignupPage";
import StudentSignup from "./Pages/SignupPage/StudentSignup";
import TeacherSignup from "./Pages/SignupPage/TeacherSignup";

import LoginPage from "./Pages/LoginPage/LoginPage";
import StudentLogin from "./Pages/LoginPage/StudentLogin";
import TeacherLogin from "./Pages/LoginPage/TeacherLogin";

import StudentClassroom from "./Pages/StudentClassroom/StudentClassroom";
import TeacherClassroom from "./Pages/TeacherClassroom/TeacherClassroom";
import ProtectedRoute from "./Components/ProtectedRoute";
import AdminPage from "./Pages/AdminPage/AdminPage";
import AdminSignup from "./Pages/AdminPage/AdminSignup";
import AdminLogin from "./Pages/AdminPage/AdminLogin";
import AdminProtectedRoute from "./Components/AdminProtectedRoute";
import GlobalAuthHandler from "./Components/GlobalAuthHandler/GlobalAuthHandler";

function App() {
  return (
    <BrowserRouter>
    <GlobalAuthHandler />
    <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/homepage" element={<HomePage />} />
        <Route path="/aboutpage" element={<AboutPage />} />
        <Route path="/chatbotpage" element={<ChatBotPage />} />
        <Route path="/tutorpage" element={<TutorPage />} />
        
        {/* Admin Routes */}
        <Route 
          path="/adminpage" 
          element={
            <AdminProtectedRoute>
              <AdminPage />
            </AdminProtectedRoute>
          } 
        />
        <Route path="/adminpage/adminsignup" element={<AdminSignup />} />
        <Route path="/adminpage/adminlogin" element={<AdminLogin />} />
        
        
        {/* Auth Routes */}
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/signup/student" element={<StudentSignup />} />
        <Route path="/signup/teacher" element={<TeacherSignup />} />
        
        <Route path="/login" element={<LoginPage />} />
        <Route path="/login/student" element={<StudentLogin />} />
        <Route path="/login/teacher" element={<TeacherLogin />} />
        
        {/* Dashboards (Protected) */}
        <Route 
          path="/student" 
          element={
            <ProtectedRoute allowedRole="student">
              <StudentClassroom />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/teacher" 
          element={
            <ProtectedRoute allowedRole="teacher">
              <TeacherClassroom />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
