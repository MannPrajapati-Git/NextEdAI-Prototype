import React from 'react';
import Navbar from '../../Components/Navbar/Navbar';
import Footer from '../../Components/Footer/Footer';
import ContactUs from '../../Components/ContactUs/ContactUs';
import AboutProjectBanner from '../../Components/AboutProjectBanner/AboutProjectBanner';
import ProfileCard from '../../Components/TeamProfile/TeamProfile';
// import MentorsSection from '../../Components/MentorsSection/MentorsSection';
import Reviews from '../../Components/ReviewSection/Reviews';

const AboutPage = () => {
 
  React.useEffect(() => {
    if (window.location.hash === '#contact') {
      const element = document.getElementById('contact');
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100); // Small delay to ensure render
      }
    }
  }, []);

  return (
    <>
    <Navbar />
    <AboutProjectBanner />
    <ProfileCard />
    <Reviews />
    {/* <MentorsSection /> */}
    <div id="contact">
      <ContactUs />
    </div>
    <Footer/>
    </>
  );
};

export default AboutPage;