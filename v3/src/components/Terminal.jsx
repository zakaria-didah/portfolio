import React, { useState, useRef, useEffect } from 'react';
import { processCommand } from '../data/terminalCommands';
import './Terminal.css';

const Terminal = ({ isMinimized = false }) => {
  const [history, setHistory] = useState([
    { type: 'output', content: 'Welcome to zakaria-portfolio v3.0.0\nType \'help\' for a list of commands.\n', outputType: 'info' }
  ]);
  const [input, setInput] = useState('');
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [currentDir, setCurrentDir] = useState('~');
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [history]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    
    // Add command to history display
    setHistory(prev => [...prev, { type: 'command', content: trimmed, dir: currentDir }]);
    
    if (trimmed) {
      setCommandHistory(prev => [trimmed, ...prev]);
      setHistoryIndex(-1);
    }

    const result = processCommand(trimmed, setCurrentDir);
    
    if (result.type === 'clear') {
      setHistory([]);
    } else if (result.output) {
      setHistory(prev => [...prev, { type: 'output', content: result.output, outputType: result.type }]);
    }

    if (result.scrollTo === 'contact') {
      setTimeout(() => {
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      }, 1500);
    }

    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex < commandHistory.length - 1) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        setInput(commandHistory[newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(commandHistory[newIndex]);
      } else {
        setHistoryIndex(-1);
        setInput('');
      }
    } else if (e.ctrlKey && e.key === 'l') {
      e.preventDefault();
      setHistory([]);
    }
  };

  const focusInput = () => {
    inputRef.current?.focus();
  };

  return (
    <div className={`terminal-container ${isMinimized ? 'minimized' : ''}`} onClick={focusInput}>
      <div className="terminal-window">
        <div className="terminal-header">
          <div className="terminal-dots">
            <div className="dot red"></div>
            <div className="dot yellow"></div>
            <div className="dot green"></div>
          </div>
          <span className="terminal-title mono-text">zakaria@1337:~</span>
        </div>
        <div className="terminal-body terminal-interactive" ref={containerRef}>
          {history.map((item, i) => (
            <div key={i} className="terminal-line">
              {item.type === 'command' ? (
                <div className="command-line">
                  <span className="prompt-user">┌──(zakaria㉿1337)-[{item.dir}]</span>
                  <br/>
                  <span className="prompt-arrow">└─$ </span>
                  <span className="command-text">{item.content}</span>
                </div>
              ) : (
                <pre className={`output-text output-${item.outputType}`}>{item.content}</pre>
              )}
            </div>
          ))}
          <form onSubmit={handleSubmit} className="terminal-input-form">
            <div className="command-line">
              <span className="prompt-user">┌──(zakaria㉿1337)-[{currentDir}]</span>
              <br/>
              <span className="prompt-arrow">└─$ </span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="terminal-input mono-text"
                autoFocus
                spellCheck={false}
                autoComplete="off"
              />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Terminal;
