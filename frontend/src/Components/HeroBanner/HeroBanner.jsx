import React, { useEffect, useState } from "react";
import SignupModal from "../SignupModal/SignupModal";
import NotificationModal from "../NotificationModal/NotificationModal";
import "./HeroBanner.css";

const slidesData = [
  {
    id: 0,
    title: "AI-Powered Tutoring",
    description:
      "Get personalized learning assistance 24/7 with intelligent AI tutors that adapt to your pace.",
    image: "https://placehold.co/800x450/1089D3/FFFFFF?text=AI+Tutoring",
  },
  {
    id: 1,
    title: "Smart Classrooms",
    description:
      "Immersive digital learning environments with real-time collaboration and AI insights.",
    image: "https://placehold.co/800x450/12B1D1/FFFFFF?text=Smart+Classroom",
  },
  {
    id: 2,
    title: "Voice-Enabled Learning",
    description:
      "Learn naturally with voice commands and conversational AI for hands-free education.",
    image: "https://placehold.co/800x450/1089D3/FFFFFF?text=Voice+Learning",
  },
  {
    id: 3,
    title: "Adaptive Assessments",
    description:
      "Smart exams that adjust to your skill level and provide instant, detailed feedback.",
    image: "https://placehold.co/800x450/12B1D1/FFFFFF?text=Adaptive+Exams",
  },
];

const HeroBanner = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Auto-advance slides every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slidesData.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleDotClick = (index) => {
    setCurrentSlide(index);
  };



  const handleLoginClick = () => {
    // Logic: If user exists -> Login Page. If not -> Modal.
    // NOTE: This logic needs to access localStorage similarly to Navbar.
    // Ideally this state should be global or passed down, but for now we read LS directly.
    const storedData = localStorage.getItem('user_data');
    if (storedData) {
       const userData = JSON.parse(storedData);
       if (userData.isLoggedIn) {
         // User is already logged in -> Show popup
         setIsNotificationOpen(true);
       } else {
         // User exists but not logged in -> Login Page
         window.location.href = '/login'; 
       }
    } else {
       // User does not exist -> Show Signup First Modal
       setIsModalOpen(true);
    }
  };

  const handleExploreClick = () => {
    const featuresSection = document.getElementById("features");
    if (featuresSection) {
      featuresSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="hero-section">
      <div className="hero-container">
        {/* Left Content */}
        <div className="hero-left">
          <h1 className="hero-heading">
            <span>An Advanced AI-Powered</span>{" "}
            <span className="brand-highlight">NextEd AI</span>{" "}
            <span>Digital Learning Ecosystem</span>
          </h1>
          <p className="hero-subtext">
            Experience intelligent classrooms powered by cutting-edge AI
            technology. From personalized AI tutoring and adaptive assessments to
            voice-enabled learning and smart exam systems—transform your
            educational journey with NextEd AI.
          </p>
          <div className="cta-buttons">
            <button className="cta-button" onClick={handleLoginClick}>
              Login
            </button>
            <button className="cta-button" onClick={handleExploreClick}>
              Explore Features
            </button>
          </div>
        </div>

        {/* Right Visual Area */}
        <div className="hero-right">
          <div className="visual-container">
            <div className="slider-content">
              {slidesData.map((slide, index) => (
                <div
                  key={slide.id}
                  className={
                    "slide" + (index === currentSlide ? " active" : "")
                  }
                >
                  <div className="slide-icon">
                    <img 
                      src={slide.image} 
                      alt={slide.title}
                      className="slide-image-placeholder"
                      style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover', 
                        borderRadius: '16px' 
                      }} 
                    />
                  </div>
                  <div className="slide-title">{slide.title}</div>
                  <div className="slide-description">{slide.description}</div>
                </div>
              ))}
            </div>
            <div className="slider-dots">
              {slidesData.map((slide, index) => (
                <span
                  key={slide.id}
                  className={
                    "dot" + (index === currentSlide ? " active" : "")
                  }
                  onClick={() => handleDotClick(index)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <SignupModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <NotificationModal 
        isOpen={isNotificationOpen} 
        onClose={() => setIsNotificationOpen(false)}
        title="Already Logged In"
        message="You are currently logged in to your account."
        subtext="You can access all features from your dashboard."
        buttonText="Got it"
      />
    </section>
  );
};

export default HeroBanner;
