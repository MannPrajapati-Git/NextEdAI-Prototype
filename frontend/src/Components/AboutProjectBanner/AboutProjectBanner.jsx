import React from "react";
import "./AboutProjectBanner.css";
import { useNavigate } from "react-router-dom";

const defaultConfig = {
  title: "NextEd AI",
  tagline: "An Advanced AI-Powered Digital Learning Ecosystem",
  description:
    "NextEd AI is a comprehensive, AI-driven educational platform that seamlessly integrates classroom management, AI-powered doubt solving, voice-based tutoring, automated exam generation, and personalized learning insights into one centralized system. Designed for both teachers and students, NextEd AI transforms traditional education into an intelligent, adaptive, and engaging digital experience.",
  feature1: "Unified learning platform for teachers and students",
  feature2: "AI-powered chatbot for instant doubt resolution",
  feature3: "Voice-based AI tutor for natural conversations",
  feature4: "Automated online exams with smart grading",
  feature5: "Personalized study tips and learning insights",
  feature6: "Role-based dashboards for teachers and students",
  feature7: "Real-time classroom management and collaboration",
  cta_button_text: "Explore NextEd AI",
};

const AboutProjectBanner = ({ config = {}, onCtaClick }) => {
  const merged = { ...defaultConfig, ...config };
  const navigate = useNavigate();

  const handleClick = () => {
    if (onCtaClick) {
      onCtaClick();
      return;
    }
    navigate("/");
  };

  return (
    <section className="about-banner-section">
      <div className="about-container">
        {/* LEFT - Content */}
        <div className="about-content">
          <h1 className="about-title">{merged.title}</h1>
          <h2 className="about-tagline">{merged.tagline}</h2>
          <p className="about-description">{merged.description}</p>

          <div className="about-features">
            <div className="feature-item">
              <div className="feature-icon">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 28 28"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient
                      id="feat1Grad"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop
                        offset="0%"
                        style={{ stopColor: "#1089D3", stopOpacity: 1 }}
                      />
                      <stop
                        offset="100%"
                        style={{ stopColor: "#12B1D1", stopOpacity: 1 }}
                      />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="14"
                    cy="14"
                    r="11"
                    stroke="url(#feat1Grad)"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M9 14L12 17L19 10"
                    stroke="url(#feat1Grad)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <p className="feature-text">{merged.feature1}</p>
            </div>

            <div className="feature-item">
              <div className="feature-icon">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 28 28"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient
                      id="feat2Grad"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop
                        offset="0%"
                        style={{ stopColor: "#1089D3", stopOpacity: 1 }}
                      />
                      <stop
                        offset="100%"
                        style={{ stopColor: "#12B1D1", stopOpacity: 1 }}
                      />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="14"
                    cy="14"
                    r="11"
                    stroke="url(#feat2Grad)"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M9 14L12 17L19 10"
                    stroke="url(#feat2Grad)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <p className="feature-text">{merged.feature2}</p>
            </div>

            <div className="feature-item">
              <div className="feature-icon">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 28 28"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient
                      id="feat3Grad"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop
                        offset="0%"
                        style={{ stopColor: "#1089D3", stopOpacity: 1 }}
                      />
                      <stop
                        offset="100%"
                        style={{ stopColor: "#12B1D1", stopOpacity: 1 }}
                      />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="14"
                    cy="14"
                    r="11"
                    stroke="url(#feat3Grad)"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M9 14L12 17L19 10"
                    stroke="url(#feat3Grad)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <p className="feature-text">{merged.feature3}</p>
            </div>

            <div className="feature-item">
              <div className="feature-icon">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 28 28"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient
                      id="feat4Grad"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop
                        offset="0%"
                        style={{ stopColor: "#1089D3", stopOpacity: 1 }}
                      />
                      <stop
                        offset="100%"
                        style={{ stopColor: "#12B1D1", stopOpacity: 1 }}
                      />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="14"
                    cy="14"
                    r="11"
                    stroke="url(#feat4Grad)"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M9 14L12 17L19 10"
                    stroke="url(#feat4Grad)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <p className="feature-text">{merged.feature4}</p>
            </div>
          </div>

          <button className="about-cta-button" onClick={handleClick}>
            {merged.cta_button_text}
          </button>
        </div>

<div className="about-visual">
  <div className="image-placeholder">
    <div className="image-placeholder-content">
      <img 
        src="/Logo.png" 
        alt="NextEd AI Logo" 
        style={{ width: '100%', height: 'auto', maxHeight: '400px', objectFit: 'contain' }}
      />
    </div>
  </div>
</div>

      </div>
    </section>
  );
};

export default AboutProjectBanner;
