import React from 'react';
import Hero from '../components/Hero';
import About from '../components/About';
import SkillsCloud from '../components/SkillsCloud';
import ProjectGrid from '../components/ProjectGrid';
import ExperienceTimeline from '../components/ExperienceTimeline';
import ContactCTA from '../components/ContactCTA';

const Home = () => {
  return (
    <div>
      <Hero />
      <About />
      <SkillsCloud />
      <ProjectGrid />
      <ExperienceTimeline />
      <ContactCTA />
    </div>
  );
};

export default Home;
