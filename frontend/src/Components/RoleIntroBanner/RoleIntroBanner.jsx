import React from "react";
import "./RoleIntroBanner.css";

const RoleIntroBanner = () => {



  return (
    <section className="roles-section">
      <div className="section-container">
        {/* Section Header */}
        <header className="section-header">
          <h2 className="section-heading">
            <span>Choose Your Role in</span>{" "}
            <span className="brand-highlight">NextEd AI</span>
          </h2>
          <p className="section-subtext">
            Experience personalized learning and teaching with AI-powered tools
            designed specifically for your role. Whether you're an educator or a
            learner, NextEd AI adapts to your needs.
          </p>
        </header>

        {/* Roles Grid */}
        <div className="roles-grid">
          {/* Teacher Role Card */}
          <article className="role-card">
            <div className="role-icon-wrapper">
              <div className="role-icon">
                <img 
                  src="https://placehold.co/400x300/1089D3/FFFFFF?text=Teacher+Role" 
                  alt="Teacher Role"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '16px' }}
                />
              </div>
            </div>
            <div className="role-content">
              <h3 className="role-title">Teacher</h3>
              <p className="role-description">
                Empower your teaching with intelligent tools that streamline
                classroom management, content delivery, and student assessment.
              </p>
              <div className="role-points">
                <div className="role-point">
                  <div className="point-icon">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="#1089D3"
                        strokeWidth="2.5"
                      />
                      <path
                        d="M8 12L11 15L16 9"
                        stroke="#1089D3"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <p className="point-text">Create and manage classes</p>
                </div>
                <div className="role-point">
                  <div className="point-icon">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="#1089D3"
                        strokeWidth="2.5"
                      />
                      <path
                        d="M8 12L11 15L16 9"
                        stroke="#1089D3"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <p className="point-text">Upload notes and assignments</p>
                </div>
                <div className="role-point">
                  <div className="point-icon">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="#1089D3"
                        strokeWidth="2.5"
                      />
                      <path
                        d="M8 12L11 15L16 9"
                        stroke="#1089D3"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <p className="point-text">Generate AI-powered exams</p>
                </div>
                <div className="role-point">
                  <div className="point-icon">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="#1089D3"
                        strokeWidth="2.5"
                      />
                      <path
                        d="M8 12L11 15L16 9"
                        stroke="#1089D3"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <p className="point-text">Monitor student performance</p>
                </div>
              </div>
              {/* Button Removed */}
            </div>
          </article>

          {/* Student Role Card */}
          <article className="role-card">
            <div className="role-icon-wrapper">
              <div className="role-icon">
                <img 
                  src="https://placehold.co/400x300/12B1D1/FFFFFF?text=Student+Role" 
                  alt="Student Role"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '16px' }}
                />
              </div>
            </div>
            <div className="role-content">
              <h3 className="role-title">Student</h3>
              <p className="role-description">
                Accelerate your learning journey with AI-powered assistance,
                personalized tutoring, and interactive study tools tailored to
                your pace.
              </p>
              <div className="role-points">
                <div className="role-point">
                  <div className="point-icon">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="#1089D3"
                        strokeWidth="2.5"
                      />
                      <path
                        d="M8 12L11 15L16 9"
                        stroke="#1089D3"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <p className="point-text">Join classes and access notes</p>
                </div>
                <div className="role-point">
                  <div className="point-icon">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="#1089D3"
                        strokeWidth="2.5"
                      />
                      <path
                        d="M8 12L11 15L16 9"
                        stroke="#1089D3"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <p className="point-text">Ask doubts using AI chatbot</p>
                </div>
                <div className="role-point">
                  <div className="point-icon">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="#1089D3"
                        strokeWidth="2.5"
                      />
                      <path
                        d="M8 12L11 15L16 9"
                        stroke="#1089D3"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <p className="point-text">Learn using voice-based AI tutor</p>
                </div>
                <div className="role-point">
                  <div className="point-icon">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="#1089D3"
                        strokeWidth="2.5"
                      />
                      <path
                        d="M8 12L11 15L16 9"
                        stroke="#1089D3"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <p className="point-text">
                    Attempt online exams and view results
                  </p>
                </div>
              </div>
              {/* Button Removed */}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};

export default RoleIntroBanner;
