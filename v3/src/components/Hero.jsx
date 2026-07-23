import React, { useState, useEffect } from 'react';
import { portfolioData } from '../data/portfolioData';
import { Code2, Briefcase, Mail, Download } from 'lucide-react';
import ParticleField from './ParticleField';
import Terminal from './Terminal';
import GlitchText from './GlitchText';
import cvPdf from '../assets/zakaria-didah-cv.pdf';
import './Hero.css';

const Hero = () => {
  const { hero } = portfolioData;
  const [roleIndex, setRoleIndex] = useState(0);
  const [text, setText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState(150);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    setTimeout(() => setShowContent(true), 200);
  }, []);

  useEffect(() => {
    const handleTyping = () => {
      const currentRole = hero.roles[roleIndex];

      if (isDeleting) {
        setText(currentRole.substring(0, text.length - 1));
        setTypingSpeed(50);
      } else {
        setText(currentRole.substring(0, text.length + 1));
        setTypingSpeed(150);
      }

      if (!isDeleting && text === currentRole) {
        setTimeout(() => setIsDeleting(true), 1500);
      } else if (isDeleting && text === '') {
        setIsDeleting(false);
        setRoleIndex((prev) => (prev + 1) % hero.roles.length);
      }
    };

    const timer = setTimeout(handleTyping, typingSpeed);
    return () => clearTimeout(timer);
  }, [text, isDeleting, roleIndex, hero.roles, typingSpeed]);

  return (
    <section id="hero" className="hero-section">
      <ParticleField />

      <div className={`container hero-container ${showContent ? 'hero-visible' : ''}`}>
        <div className="hero-content">
          <p className="mono-text accent reveal reveal-delay-1">
            <span className="line-number">01</span> // Hi, my name is
          </p>
          <h1 className="hero-name reveal reveal-delay-2">
            <GlitchText tag="span">{hero.name}</GlitchText>
          </h1>
          <h2 className="hero-role reveal reveal-delay-3">
            <span className="mono-text comment">/* </span>
            <span className="accent typed-text">{text}</span>
            <span className="cursor"></span>
            <span className="mono-text comment"> */</span>
          </h2>
          <p className="hero-intro reveal reveal-delay-4">{hero.intro}</p>

          <div className="hero-ctas reveal reveal-delay-5">
            <a href="#projects" className="btn btn-primary">
              <span className="mono-text">./view_projects.sh</span>
            </a>
            <a href={cvPdf} download="zakaria-didah-cv.pdf" className="btn btn-secondary">
              <Download size={16} />
              <span className="mono-text">resume.pdf</span>
            </a>
          </div>

          <div className="hero-socials reveal reveal-delay-5">
            <a href={hero.socials.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Code2 size={22} /></a>
            <a href={hero.socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Briefcase size={22} /></a>
            <a href={`mailto:${hero.socials.email}`} aria-label="Email"><Mail size={22} /></a>
          </div>
        </div>

        <div className="hero-terminal reveal reveal-delay-3">
          <Terminal />
        </div>
      </div>

      <div className="hero-scroll-hint mono-text">
        <span className="accent">↓</span> scroll or type <kbd>Ctrl+K</kbd> to navigate
      </div>
    </section>
  );
};

export default Hero;
