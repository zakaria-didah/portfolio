import React from 'react';
import { portfolioData } from '../data/portfolioData';
import MatrixRain from './MatrixRain';
import './ContactCTA.css';

const ContactCTA = () => {
  return (
    <section id="contact" className="contact-section">
      <MatrixRain opacity={0.04} />
      <div className="container contact-container">
        <div className="contact-terminal">
          <div className="terminal-window">
            <div className="terminal-header">
              <div className="terminal-dots">
                <div className="dot red"></div>
                <div className="dot yellow"></div>
                <div className="dot green"></div>
              </div>
              <span className="terminal-title mono-text">contact.sh</span>
            </div>
            <div className="terminal-body">
              <p className="mono-text"><span style={{color: 'var(--accent-purple)'}}>#!/bin/bash</span></p>
              <br />
              <p className="mono-text"><span style={{color: 'var(--text-secondary)'}}># 06. What's Next?</span></p>
              <br />
              <p className="mono-text">
                <span style={{color: 'var(--accent-blue)'}}>echo</span> <span style={{color: 'var(--accent-color)'}}>"Get In Touch"</span>
              </p>
              <br />
              <p className="contact-echo-output">
                Currently seeking a Junior Developer or Internship role.
                Whether you have a question, a project proposal, or just 
                want to say hi, my inbox is always open!
              </p>
              <br />
              <p className="mono-text">
                <span style={{color: 'var(--accent-blue)'}}>RESPONSE_TIME</span>=<span style={{color: 'var(--accent-color)'}}>"24h"</span>
              </p>
              <p className="mono-text">
                <span style={{color: 'var(--accent-blue)'}}>AVAILABILITY</span>=<span style={{color: 'var(--accent-color)'}}>"open"</span>
              </p>
              <p className="mono-text">
                <span style={{color: 'var(--accent-blue)'}}>LOOKING_FOR</span>=<span style={{color: 'var(--accent-color)'}}>"internship | junior-dev | freelance"</span>
              </p>
              <br />
              <div className="contact-cta-buttons">
                <a href={`mailto:${portfolioData.hero.socials.email}`} className="btn btn-primary">
                  <span className="mono-text">$ sudo hire-me</span>
                </a>
                <a href={portfolioData.hero.socials.github} target="_blank" rel="noreferrer" className="btn btn-secondary">
                  <span className="mono-text">$ git clone portfolio</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactCTA;
