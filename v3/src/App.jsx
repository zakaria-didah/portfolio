import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import CaseStudy from './pages/CaseStudy';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BootSequence from './components/BootSequence';
import CommandPalette from './components/CommandPalette';

function App() {
  const [booted, setBooted] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Check if boot sequence already played this session
  useEffect(() => {
    const hasBooted = sessionStorage.getItem('portfolio-booted');
    if (hasBooted) {
      setBooted(true);
    }
  }, []);

  const handleBootComplete = () => {
    setBooted(true);
    sessionStorage.setItem('portfolio-booted', 'true');
  };

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl+K — Command Palette
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setPaletteOpen(prev => !prev);
      }

      // Escape — Close palette
      if (e.key === 'Escape') {
        setPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="app">
      {!booted && <BootSequence onComplete={handleBootComplete} />}
      
      <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
      
      {booted && (
        <>
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/project/:id" element={<CaseStudy />} />
            </Routes>
          </main>
          <Footer />
        </>
      )}
    </div>
  );
}

export default App;
