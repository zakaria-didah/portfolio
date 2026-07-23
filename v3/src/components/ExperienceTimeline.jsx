import React from 'react';
import { portfolioData } from '../data/portfolioData';
import GlitchText from './GlitchText';
import './ExperienceTimeline.css';

const ExperienceTimeline = () => {
  return (
    <section id="experience" className="experience-section">
      <div className="container">
        <h2 className="section-title">
          <span className="mono-text accent">05.</span>{' '}
          <GlitchText>Experience & Education</GlitchText>
        </h2>
        
        <div className="timeline">
          {portfolioData.experience.map((item, index) => (
            <div key={index} className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-connector"></div>
              <div className="timeline-content card">
                <div className="timeline-badge mono-text">
                  <span className="accent">PID {1337 + index}</span>
                </div>
                <div className="timeline-header">
                  <h3>{item.role}</h3>
                  <span className="timeline-dates mono-text">{item.dates}</span>
                </div>
                <h4 className="company-name">
                  <span className="accent">@</span> {item.company}
                </h4>
                <p>{item.description}</p>
                {item.technologies && item.technologies.length > 0 && (
                  <div className="timeline-tech">
                    {item.technologies.map((tech, idx) => (
                      <span key={idx} className="skill-tag mono-text">{tech}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Certifications */}
          {portfolioData.certifications.map((cert, index) => (
            <div key={`cert-${index}`} className="timeline-item">
              <div className="timeline-dot cert-dot"></div>
              <div className="timeline-content card">
                <div className="timeline-badge mono-text">
                  <span style={{ color: 'var(--accent-yellow)' }}>CERT</span>
                </div>
                <h3 className="cert-title">{cert.title}</h3>
                <p className="cert-issuer mono-text">
                  Issued by: <span className="accent">{cert.issuer}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ExperienceTimeline;
