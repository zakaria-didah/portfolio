import React, { useState, useEffect, useRef, useCallback } from 'react';
import './CommandPalette.css';

const commands = [
  { id: 'about', label: 'Go to About', section: '#about', shortcut: 'g a', icon: '👤' },
  { id: 'skills', label: 'Go to Skills', section: '#skills', shortcut: 'g s', icon: '⚡' },
  { id: 'projects', label: 'Go to Projects', section: '#projects', shortcut: 'g p', icon: '📦' },
  { id: 'experience', label: 'Go to Experience', section: '#experience', shortcut: 'g e', icon: '💼' },
  { id: 'contact', label: 'Go to Contact', section: '#contact', shortcut: 'g c', icon: '✉️' },
  { id: 'top', label: 'Scroll to Top', section: '#hero', shortcut: 'g g', icon: '⬆️' },
  { id: 'github', label: 'Open GitHub', url: 'https://github.com/zakariadidah', shortcut: '', icon: '🐙' },
  { id: 'resume', label: 'Download Resume', shortcut: '', icon: '📄' },
  { id: 'theme', label: 'Toggle Scanlines', shortcut: 'Ctrl+Shift+S', icon: '📺' },
];

const CommandPalette = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  const filtered = commands.filter(cmd => 
    cmd.label.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const executeCommand = useCallback((cmd) => {
    if (cmd.section) {
      document.querySelector(cmd.section)?.scrollIntoView({ behavior: 'smooth' });
    } else if (cmd.url) {
      window.open(cmd.url, '_blank');
    } else if (cmd.id === 'theme') {
      document.body.classList.toggle('no-scanlines');
    }
    onClose();
  }, [onClose]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        executeCommand(filtered[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="palette-overlay" onClick={onClose}>
      <div className="palette-container" onClick={e => e.stopPropagation()}>
        <div className="palette-header">
          <span className="mono-text palette-label">&gt;_</span>
          <input
            ref={inputRef}
            type="text"
            className="palette-input mono-text"
            placeholder="Type a command..."
            value={query}
            onChange={e => { setQuery(e.target.value); setSelectedIndex(0); }}
            onKeyDown={handleKeyDown}
          />
          <kbd className="palette-esc">ESC</kbd>
        </div>
        <div className="palette-results">
          {filtered.map((cmd, i) => (
            <button
              key={cmd.id}
              className={`palette-item ${i === selectedIndex ? 'selected' : ''}`}
              onClick={() => executeCommand(cmd)}
              onMouseEnter={() => setSelectedIndex(i)}
            >
              <span className="palette-icon">{cmd.icon}</span>
              <span className="palette-item-label">{cmd.label}</span>
              {cmd.shortcut && <kbd className="palette-shortcut mono-text">{cmd.shortcut}</kbd>}
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="palette-empty mono-text">No commands found</div>
          )}
        </div>
        <div className="palette-footer mono-text">
          <span>↑↓ navigate</span>
          <span>↵ select</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
