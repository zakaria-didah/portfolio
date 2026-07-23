import React from 'react';
import { portfolioData } from '../data/portfolioData';
import { Code2, Briefcase, Mail } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-content">
          <div className="footer-ascii mono-text">
{`    ________
   / ______ \\
  | |  ZD  | |
  | |______| |
  |__________|
  /          \\
 /____________\\`}
          </div>
          
          <div className="footer-socials">
            <a href={portfolioData.hero.socials.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Code2 size={18} /></a>
            <a href={portfolioData.hero.socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Briefcase size={18} /></a>
            <a href={`mailto:${portfolioData.hero.socials.email}`} aria-label="Email"><Mail size={18} /></a>
          </div>
          
          <div className="footer-text mono-text">
            <p>
              <span className="accent">$</span> echo "Built with React + Three.js + ☕"
            </p>
            <p className="footer-copy">
              &copy; {new Date().getFullYear()} Zakaria Didah | <span className="accent">PID 0</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
