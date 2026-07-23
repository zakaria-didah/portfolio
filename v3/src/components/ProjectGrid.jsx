import React from 'react';
import { portfolioData } from '../data/portfolioData';
import ProjectCard from './ProjectCard';
import GlitchText from './GlitchText';
import './ProjectGrid.css';

const ProjectGrid = () => {
  return (
    <section id="projects" className="projects-section">
      <div className="container">
        <h2 className="section-title">
          <span className="mono-text accent">04.</span>{' '}
          <GlitchText>Featured Projects</GlitchText>
        </h2>
        
        <div className="projects-grid">
          {portfolioData.projects.map((project, i) => (
            <ProjectCard key={project.id} project={project} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectGrid;
