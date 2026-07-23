import React from 'react';
import { portfolioData } from '../data/portfolioData';
import WireframeGlobe from './WireframeGlobe';
import GlitchText from './GlitchText';
import './About.css';

const About = () => {
  const { about } = portfolioData;
  const yearsExp = new Date().getFullYear() - 2022;

  return (
    <section id="about" className="about-section">
      <div className="container">
        <h2 className="section-title">
          <span className="mono-text accent">02.</span>{' '}
          <GlitchText>About Me</GlitchText>
        </h2>
        
        <div className="about-content">
          <div className="about-text">
            <div className="about-code-block">
              <div className="code-header mono-text">
                <span className="code-file">about.rs</span>
              </div>
              <pre className="code-content mono-text">
<span className="code-keyword">struct</span> <span className="code-type">Developer</span> {'{'}{'\n'}
  <span className="code-field">name</span>: <span className="code-string">"Zakaria Didah"</span>,{'\n'}
  <span className="code-field">role</span>: <span className="code-string">"Full-Stack Developer"</span>,{'\n'}
  <span className="code-field">school</span>: <span className="code-string">"1337 / UM6P"</span>,{'\n'}
  <span className="code-field">focus</span>: <span className="code-type">vec!</span>[{'\n'}
    <span className="code-string">"Low-Level Systems"</span>,{'\n'}
    <span className="code-string">"DevOps"</span>,{'\n'}
    <span className="code-string">"AI Solutions"</span>,{'\n'}
  ],{'\n'}
  <span className="code-field">coffee</span>: <span className="code-number">u32::MAX</span>,{'\n'}
{'}'}
              </pre>
            </div>

            <p className="about-summary">{about.summary}</p>

            <div className="stats-container">
              <div className="stat-item">
                <div className="stat-value mono-text">{yearsExp}+</div>
                <div className="stat-label">YEARS_LEARNING</div>
              </div>
              <div className="stat-item">
                <div className="stat-value mono-text">{portfolioData.projects.length}</div>
                <div className="stat-label">MAJOR_PROJECTS</div>
              </div>
              <div className="stat-item">
                <div className="stat-value mono-text">∞</div>
                <div className="stat-label">LINES_OF_CODE</div>
              </div>
            </div>
          </div>
          
          <div className="about-visual">
            <WireframeGlobe />
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
