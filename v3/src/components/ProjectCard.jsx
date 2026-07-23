import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Code2, ExternalLink, ArrowRight } from 'lucide-react';
import './ProjectCard.css';

const ProjectCard = ({ project, index }) => {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / 15;
    const rotateY = (centerX - x) / 15;
    
    cardRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
  };

  return (
    <div 
      ref={cardRef}
      className="project-card-3d"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="project-card card">
        <div className="project-image-container">
          <div className="project-image-mockup">
            <div className="mockup-grid">
              <div className="mockup-line"></div>
              <div className="mockup-line short"></div>
              <div className="mockup-line"></div>
              <div className="mockup-line medium"></div>
              <div className="mockup-line short"></div>
            </div>
            <span className="mono-text mockup-label">./{project.id}</span>
          </div>
          <div className="project-number mono-text">0{index + 1}</div>
        </div>
        
        <div className="project-content">
          <div className="project-header">
            <h3>{project.title}</h3>
            <div className="project-links">
              <a href={project.githubLink} target="_blank" rel="noreferrer" aria-label="Source code"><Code2 size={18} /></a>
              <a href={project.liveLink} target="_blank" rel="noreferrer" aria-label="Live demo"><ExternalLink size={18} /></a>
            </div>
          </div>
          
          <p className="project-description">{project.description}</p>
          
          <div className="project-outcome mono-text">
            <span className="accent">→</span> {project.outcome}
          </div>
          
          <div className="project-tags">
            {project.tags.map((tag, idx) => (
              <span key={idx} className="skill-tag mono-text">{tag}</span>
            ))}
          </div>
          
          <Link to={`/project/${project.id}`} className="case-study-link mono-text">
            cat case_study.md <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
