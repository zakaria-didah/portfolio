import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { portfolioData } from '../data/portfolioData';
import { ArrowLeft, Code2, ExternalLink } from 'lucide-react';
import './CaseStudy.css';

const CaseStudy = () => {
  const { id } = useParams();
  const project = portfolioData.projects.find(p => p.id === id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (!project) {
    return (
      <div className="container" style={{ paddingTop: '120px', textAlign: 'center', minHeight: '60vh' }}>
        <h2>Project Not Found</h2>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '2rem' }}>Return Home</Link>
      </div>
    );
  }

  return (
    <div className="case-study-page">
      <div className="container">
        <Link to="/" className="back-link mono-text">
          <ArrowLeft size={20} /> Back to Home
        </Link>
        
        <header className="case-study-header">
          <h1 className="case-study-title">{project.title}</h1>
          <p className="case-study-desc">{project.description}</p>
          
          <div className="case-study-tags">
            {project.tags.map((tag, idx) => (
              <span key={idx} className="skill-tag mono-text">{tag}</span>
            ))}
          </div>

          <div className="case-study-links">
            <a href={project.githubLink} target="_blank" rel="noreferrer" className="btn btn-secondary">
              <Code2 size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }}/> 
              Source Code
            </a>
            <a href={project.liveLink} target="_blank" rel="noreferrer" className="btn btn-primary">
              <ExternalLink size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }}/> 
              Live Demo
            </a>
          </div>
        </header>

        <div className="case-study-mockup">
          <div className="terminal-window" style={{ height: '400px' }}>
            <div className="terminal-header">
              <div className="terminal-dots">
                <div className="dot red"></div><div className="dot yellow"></div><div className="dot green"></div>
              </div>
            </div>
            <div className="terminal-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
              <span className="mono-text" style={{color: 'var(--text-secondary)'}}>Main Architecture Diagram / Mockup Here</span>
            </div>
          </div>
        </div>

        <div className="case-study-content">
          <section className="cs-section">
            <h2 className="cs-heading">The Problem</h2>
            <p>{project.details.problem}</p>
          </section>

          <section className="cs-section">
            <h2 className="cs-heading">The Solution</h2>
            <p>{project.details.solution}</p>
          </section>

          <section className="cs-section">
            <h2 className="cs-heading">Architecture & Technologies</h2>
            <p>{project.details.architecture}</p>
          </section>

          <section className="cs-section">
            <h2 className="cs-heading">Key Outcome</h2>
            <div className="outcome-box">
              <p className="mono-text">{project.outcome}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default CaseStudy;
