import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav-container">
        <Link to="/" className="nav-logo mono-text">
          <span className="accent">&gt;_</span> zakaria<span className="cursor" style={{height: '1em', width: '6px'}}></span>
        </Link>
        
        <div className={`nav-links ${isOpen ? 'active' : ''}`}>
          <a href="#about" onClick={toggleMenu} className="mono-text nav-link">
            <span className="nav-number">01.</span>about
          </a>
          <a href="#skills" onClick={toggleMenu} className="mono-text nav-link">
            <span className="nav-number">02.</span>skills
          </a>
          <a href="#projects" onClick={toggleMenu} className="mono-text nav-link">
            <span className="nav-number">03.</span>projects
          </a>
          <a href="#experience" onClick={toggleMenu} className="mono-text nav-link">
            <span className="nav-number">04.</span>experience
          </a>
          <a href="#contact" onClick={toggleMenu} className="btn btn-primary nav-btn mono-text">
            ./contact.sh
          </a>
        </div>

        <div className="nav-shortcut mono-text">
          <kbd>Ctrl</kbd>+<kbd>K</kbd>
        </div>

        <button className="mobile-menu-btn" onClick={toggleMenu} aria-label="Toggle menu">
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
