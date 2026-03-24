import React from 'react';
import Navbar from '../../Components/Navbar/Navbar';
import HeroBanner from '../../Components/HeroBanner/HeroBanner';
import TableBanner from '../../Components/TableBanner/TableBanner';
import FeaturesBanner from '../../Components/FeaturesBanner/FeaturesBanner';
import RoleIntroBanner from '../../Components/RoleIntroBanner/RoleIntroBanner';
import Footer from '../../Components/Footer/Footer';
import SloganBanner from '../../Components/SloganBanner/SloganBanner';

const HomePage = () => {
 

  return (
    <>
    <Navbar />
    <HeroBanner />
    <TableBanner />
    <FeaturesBanner />
    <RoleIntroBanner />
    <SloganBanner />
    <Footer />
    </>
  );
};

export default HomePage;