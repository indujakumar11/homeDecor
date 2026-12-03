import React from 'react';
import EntranceIntro from '../components/EntranceIntro/EntranceIntro';
import Marquee from '../components/common/Marquee/Marquee';
import Showcase from '../components/Showcase/Showcase';
import WhyChooseUs from '../components/WhyChooseUs/WhyChooseUs';
import CTA from '../components/CTA/CTA';

const Home = ({ onOpenConsultation }) => {
  return (
    <main id="main-content" tabIndex={-1}>
      {/* Scroll-driven walk-through into the home, ending on the Hero text */}
      <EntranceIntro />
      <Marquee />
      <Showcase onOpenConsultation={onOpenConsultation} />
      <WhyChooseUs onOpenConsultation={onOpenConsultation} />
      <CTA onOpenConsultation={onOpenConsultation} />
    </main>
  );
};

export default Home;
