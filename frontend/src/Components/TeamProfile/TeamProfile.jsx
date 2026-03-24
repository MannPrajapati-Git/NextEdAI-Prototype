// // import React from "react";
// // import "./TeamProfile.css";

// // const ProfileCard = () => {
// //   const teamMembers = [
// //     {
// //       name: "Mann Prajapati",
// //       role: "Team Leader",
// //       description: "Hi, I’m MERNStack Developer | AI & ML Enthusiast, Pursuing B.Tech in IT, I build real-world web applications.",
// //       socialLinks: [
// //         { icon: "linkedin", href: "https://www.linkedin.com/in/prajapatimann2502/" },
// //         { icon: "instagram", href: "https://www.instagram.com/mannprajapati.ai/" },
// //         { icon: "github", href: "https://github.com/MannPrajapati-Git" }
// //       ]
// //     },
// //     {
// //       name: "Heli Gandhi",
// //       role: "Frontend Developer",
// //       description: "Hi, I’m Frontend Developer | MERNSTACK, AI & ML Enthusiast, Pursuing B.Tech in IT, I build real-world web applications.",
// //       socialLinks: [
// //         { icon: "linkedin", href: "https://www.linkedin.com/in/heli-gandhi-a42198369/" },
// //         { icon: "instagram", href: "https://www.instagram.com/_4114heli/" },
// //         { icon: "github", href: "https://github.com/HeliGandhi-Git" }
// //       ]
// //     },
// //     {
// //       name: "Divyang Solanki",
// //       role: "Backend Developer",
// //       description: "Building robust AI infrastructure and scalable systems that power intelligent learning experiences.",
// //       socialLinks: [
// //         { icon: "linkedin", href: "https://www.linkedin.com/in/divyang-solanki-b5037a2a3/" },
// //         { icon: "instagram", href: "https://www.instagram.com/divyang__solanki__04/" },
// //         { icon: "github", href: "https://github.com/Divyang20040709" }
// //       ]
// //     }
// //   ];

// //   const SocialIcon = ({ icon, href }) => {
// //     const icons = {
// //       linkedin: (
// //         <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
// //           <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
// //         </svg>
// //       ),
// //       instagram: (
// //         <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
// //           <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
// //         </svg>
// //       ),
// //       github: (
// //         <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
// //           <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
// //         </svg>
// //       )
// //     };

// //     return (
// //       <a href={href} className="social-icon" target="_blank" rel="noopener noreferrer" aria-label={icon}>
// //         {icons[icon]}
// //       </a>
// //     );
// //   };

// //   return (
// //     <div className="team-wrapper">
// //       <div className="team-container">
// //         {/* Header */}
// //         <div className="section-header">
// //           <h1 className="section-title">Meet Our Team</h1>
// //           <p className="section-subtitle">The minds behind NextEd AI</p>
// //         </div>

// //         {/* Team Grid */}
// //         <div className="team-grid">
// //           {teamMembers.map((member, index) => (
// //             <div key={index} className="team-card">
// //               {/* Photo Placeholder */}
// //               <div className="photo-placeholder">
// //                 <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
// //                   <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
// //                 </svg>
// //               </div>

// //               {/* Member Info */}
// //               <h2 className="member-name">{member.name}</h2>
// //               <p className="member-role">{member.role}</p>
// //               <p className="member-desc">{member.description}</p>

// //               {/* Social Icons */}
// //               <div className="social-icons">
// //                 {member.socialLinks.map((social, socialIndex) => (
// //                   <SocialIcon 
// //                     key={socialIndex} 
// //                     icon={social.icon} 
// //                     href={social.href} 
// //                   />
// //                 ))}
// //               </div>
// //             </div>
// //           ))}
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // export default ProfileCard;


// import React from "react";
// import "./TeamProfile.css";

// // ✅ Import images
// import mannImg from "../../assets/team/mann.jpeg";
// import heliImg from "../../assets/team/heli.jpeg";
// import divyangImg from "../../assets/team/divyang.jpeg";

// const ProfileCard = () => {
//   const teamMembers = [
//     {
//       name: "Mann Prajapati",
//       role: "Team Leader",
//       description:
//         "Hi, I’m MERNStack Developer | AI & ML Enthusiast, Pursuing B.Tech in IT, I build real-world web applications.",
//       image: mannImg,
//       socialLinks: [
//         { icon: "linkedin", href: "https://www.linkedin.com/in/prajapatimann2502/" },
//         { icon: "instagram", href: "https://www.instagram.com/mannprajapati.ai/" },
//         { icon: "github", href: "https://github.com/MannPrajapati-Git" }
//       ]
//     },
//     {
//       name: "Heli Gandhi",
//       role: "Frontend Developer",
//       description:
//         "Hi, I’m Frontend Developer | MERNSTACK, AI & ML Enthusiast, Pursuing B.Tech in IT, I build real-world web applications.",
//       image: heliImg,
//       socialLinks: [
//         { icon: "linkedin", href: "https://www.linkedin.com/in/heli-gandhi-a42198369/" },
//         { icon: "instagram", href: "https://www.instagram.com/_4114heli/" },
//         { icon: "github", href: "https://github.com/HeliGandhi-Git" }
//       ]
//     },
//     {
//       name: "Divyang Solanki",
//       role: "Backend Developer",
//       description:
//         "Building robust AI infrastructure and scalable systems that power intelligent learning experiences.",
//       image: divyangImg,
//       socialLinks: [
//         { icon: "linkedin", href: "https://www.linkedin.com/in/divyang-solanki-b5037a2a3/" },
//         { icon: "instagram", href: "https://www.instagram.com/divyang__solanki__04/" },
//         { icon: "github", href: "https://github.com/Divyang20040709" }
//       ]
//     }
//   ];

//   const SocialIcon = ({ icon, href }) => {
//     const icons = {
//       linkedin: (
//         <svg viewBox="0 0 24 24">
//           <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14z" />
//         </svg>
//       ),
//       instagram: (
//         <svg viewBox="0 0 24 24">
//           <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2z" />
//         </svg>
//       ),
//       github: (
//         <svg viewBox="0 0 24 24">
//           <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5z" />
//         </svg>
//       )
//     };

//     return (
//       <a
//         href={href}
//         className="social-icon"
//         target="_blank"
//         rel="noopener noreferrer"
//         aria-label={icon}
//       >
//         {icons[icon]}
//       </a>
//     );
//   };

//   return (
//     <div className="team-wrapper">
//       <div className="team-container">
//         {/* Header */}
//         <div className="section-header">
//           <h1 className="section-title">Meet Our Team</h1>
//           <p className="section-subtitle">The minds behind NextEd AI</p>
//         </div>

//         {/* Team Grid */}
//         <div className="team-grid">
//           {teamMembers.map((member, index) => (
//             <div key={index} className="team-card">
//               {/* ✅ Real Image */}
//               <div className="photo-placeholder">
//                 <img src={member.image} alt={member.name} />
//               </div>

//               <h2 className="member-name">{member.name}</h2>
//               <p className="member-role">{member.role}</p>
//               <p className="member-desc">{member.description}</p>

//               <div className="social-icons">
//                 {member.socialLinks.map((social, i) => (
//                   <SocialIcon key={i} {...social} />
//                 ))}
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ProfileCard;



import React from "react";
import "./TeamProfile.css";

// Images
import mannImg from "../../assets/team/mann.jpeg";
import heliImg from "../../assets/team/heli.jpeg";
import divyangImg from "../../assets/team/divyang.jpeg";

const ProfileCard = () => {
  const teamMembers = [
    {
      name: "Mann Prajapati",
      role: "Team Leader",
      description:
        "Hi, I’m MERNStack Developer | AI & ML Enthusiast, Pursuing B.Tech in IT, I build real-world web applications.",
      image: mannImg,
      socialLinks: [
        { icon: "linkedin", href: "https://www.linkedin.com/in/prajapatimann2502/" },
        { icon: "instagram", href: "https://www.instagram.com/mannprajapati.ai/" },
        { icon: "github", href: "https://github.com/MannPrajapati-Git" }
      ]
    },
    {
      name: "Heli Gandhi",
      role: "Frontend Developer",
      description:
        "Hi, I’m Frontend Developer | MERNSTACK, AI & ML Enthusiast, Pursuing B.Tech in IT, I build real-world web applications.",
      image: heliImg,
      socialLinks: [
        { icon: "linkedin", href: "https://www.linkedin.com/in/heli-gandhi-a42198369/" },
        { icon: "instagram", href: "https://www.instagram.com/_4114heli/" },
        { icon: "github", href: "https://github.com/HeliGandhi-Git" }
      ]
    },
    {
      name: "Divyang Solanki",
      role: "Backend Developer",
      description:
        "Building robust AI infrastructure and scalable systems that power intelligent learning experiences.",
      image: divyangImg,
      socialLinks: [
        { icon: "linkedin", href: "https://www.linkedin.com/in/divyang-solanki-b5037a2a3/" },
        { icon: "instagram", href: "https://www.instagram.com/divyang__solanki__04/" },
        { icon: "github", href: "https://github.com/Divyang20040709" }
      ]
    }
  ];

  const SocialIcon = ({ icon, href }) => {
    const icons = {
      linkedin: (
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19ZM8.34 17V10.67H6.17V17H8.34ZM7.25 9.68C7.94 9.68 8.5 9.11 8.5 8.43C8.5 7.74 7.94 7.18 7.25 7.18C6.56 7.18 6 7.74 6 8.43C6 9.11 6.56 9.68 7.25 9.68ZM18 17V13.5C18 11.57 16.93 10.67 15.42 10.67C14.36 10.67 13.89 11.25 13.63 11.66V10.67H11.46V17H13.63V13.91C13.63 13.74 13.64 13.56 13.69 13.44C13.82 13.11 14.13 12.77 14.65 12.77C15.32 12.77 15.58 13.27 15.58 14.01V17H18Z" />
        </svg>
      ),
      instagram: (
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M7 2H17C20.31 2 22 3.69 22 7V17C22 20.31 20.31 22 17 22H7C3.69 22 2 20.31 2 17V7C2 3.69 3.69 2 7 2ZM12 7C9.24 7 7 9.24 7 12C7 14.76 9.24 17 12 17C14.76 17 17 14.76 17 12C17 9.24 14.76 7 12 7ZM12 15C10.35 15 9 13.65 9 12C9 10.35 10.35 9 12 9C13.65 9 15 10.35 15 12C15 13.65 13.65 15 12 15ZM17.5 6.5C16.95 6.5 16.5 6.95 16.5 7.5C16.5 8.05 16.95 8.5 17.5 8.5C18.05 8.5 18.5 8.05 18.5 7.5C18.5 6.95 18.05 6.5 17.5 6.5Z" />
        </svg>
      ),
      github: (
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C6.48 2 2 6.58 2 12.26C2 16.78 4.87 20.6 8.84 21.96C9.34 22.05 9.5 21.73 9.5 21.45V19.68C6.73 20.3 6.14 18.32 6.14 18.32C5.68 17.14 5.03 16.83 5.03 16.83C4.14 16.2 5.1 16.22 5.1 16.22C6.09 16.29 6.63 17.28 6.63 17.28C7.5 18.8 8.97 18.36 9.54 18.1C9.63 17.43 9.88 16.97 10.16 16.71C7.94 16.45 5.6 15.57 5.6 11.71C5.6 10.6 5.98 9.69 6.62 8.98C6.52 8.72 6.18 7.67 6.72 6.25C6.72 6.25 7.57 5.97 9.5 7.29C10.3 7.06 11.15 6.95 12 6.95C12.85 6.95 13.7 7.06 14.5 7.29C16.43 5.97 17.28 6.25 17.28 6.25C17.82 7.67 17.48 8.72 17.38 8.98C18.02 9.69 18.4 10.6 18.4 11.71C18.4 15.58 16.06 16.45 13.83 16.71C14.19 17.02 14.5 17.65 14.5 18.6V21.45C14.5 21.73 14.66 22.05 15.16 21.96C19.13 20.6 22 16.78 22 12.26C22 6.58 17.52 2 12 2Z" />
        </svg>
      )
    };

    return (
      <a href={href} className="social-icon" target="_blank" rel="noopener noreferrer">
        {icons[icon]}
      </a>
    );
  };

  return (
    <div className="team-wrapper">
      <div className="team-container">
        <div className="section-header">
          <h1 className="section-title">Meet Our Team</h1>
          <p className="section-subtitle">The minds behind NextEd AI</p>
        </div>

        <div className="team-grid">
          {teamMembers.map((member, index) => (
            <div key={index} className="team-card">
              <div className="photo-placeholder">
                <img src={member.image} alt={member.name} />
              </div>

              <h2 className="member-name">{member.name}</h2>
              <p className="member-role">{member.role}</p>
              <p className="member-desc">{member.description}</p>

              <div className="social-icons">
                {member.socialLinks.map((social, i) => (
                  <SocialIcon key={i} {...social} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;
