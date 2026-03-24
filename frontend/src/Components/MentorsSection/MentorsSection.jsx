import React from "react";
import "./MentorsSection.css";

const MentorsSection = () => {
  const mentors = [
    {
      name: "Akash Padhiyar",
      role: "FullStack Developer",
      description: "Expert in FullStack Development with over 15 years of academic and industry experience.",
      
    },
    {
      name: "Shivam Prajapati",
      role: "Educational Psychologist",
      description: "Specializing in adaptive learning methodologies and student engagement strategies.",
   
    },
    {
      name: "Mark Anderson",
      role: "Tech Entrepreneur",
      description: "Guiding the strategic vision and product development with a focus on scalable EdTech solutions.",
     
    }
  ];

  return (
    <div className="mentors-wrapper">
      <div className="mentors-container">
        {/* Header */}
        <div className="section-header">
          <h1 className="section-title">Meet Our Mentors</h1>
          <p className="section-subtitle">Guiding us towards excellence</p>
        </div>

        {/* Mentors Grid */}
        <div className="mentors-grid">
          {mentors.map((mentor, index) => (
            <div key={index} className="mentor-card">
              {/* Photo */}
             

              {/* Info */}
              <h2 className="mentor-name">{mentor.name}</h2>
              <p className="mentor-role">{mentor.role}</p>
              <p className="mentor-desc">{mentor.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MentorsSection;
