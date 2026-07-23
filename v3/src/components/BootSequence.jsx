import React, { useState, useEffect, useCallback } from 'react';
import './BootSequence.css';

const bootMessages = [
  { text: 'BIOS POST... OK', delay: 100 },
  { text: 'Detecting hardware...', delay: 200 },
  { text: '  CPU: AMD Ryzen 9 7950X @ 4.5GHz', delay: 100 },
  { text: '  RAM: 64GB DDR5-5600', delay: 80 },
  { text: '  GPU: NVIDIA RTX 4090', delay: 80 },
  { text: '  SSD: 2TB NVMe Gen4', delay: 80 },
  { text: '', delay: 50 },
  { text: 'Loading GRUB 2.06...', delay: 300 },
  { text: '', delay: 100 },
  { text: '                    GNU GRUB  version 2.06', delay: 200 },
  { text: '  ┌────────────────────────────────────────────┐', delay: 50 },
  { text: '  │  *Kali GNU/Linux (zakaria-portfolio)       │', delay: 50 },
  { text: '  │   Advanced options for Kali                │', delay: 50 },
  { text: '  │   Memory test (memtest86+)                 │', delay: 50 },
  { text: '  └────────────────────────────────────────────┘', delay: 300 },
  { text: '', delay: 100 },
  { text: 'Booting \'Kali GNU/Linux (zakaria-portfolio)\'...', delay: 400 },
  { text: '', delay: 100 },
  { text: '[    0.000000] Linux version 6.1.0-kali9-amd64', delay: 50 },
  { text: '[    0.000000] Command line: BOOT_IMAGE=/vmlinuz-6.1.0-kali9', delay: 30 },
  { text: '[    0.004523] BIOS-provided physical RAM map:', delay: 30 },
  { text: '[    0.004523]  BIOS-e820: [mem 0x0000000000000000] usable', delay: 30 },
  { text: '[    0.081572] Initializing cgroup subsys cpuset', delay: 30 },
  { text: '[    0.081572] Initializing cgroup subsys cpu', delay: 30 },
  { text: '[    0.120841] CPU: AMD Ryzen 9 7950X', delay: 30 },
  { text: '[    0.241682] Calibrating delay loop (skipped)... 9000.00 BogoMIPS', delay: 30 },
  { text: '[    0.362523] Memory: 65536MB available', delay: 30 },
  { text: '[    0.483364] NET: Registered protocol family 2', delay: 30 },
  { text: '[    0.604205] Loading portfolio modules...', delay: 200 },
  { text: '[    0.725046] [portfolio] Hero module loaded', delay: 100 },
  { text: '[    0.845887] [portfolio] Projects module loaded', delay: 100 },
  { text: '[    0.966728] [portfolio] Skills module loaded', delay: 100 },
  { text: '[    1.087569] [portfolio] Experience module loaded', delay: 100 },
  { text: '[    1.208410] [portfolio] Contact module loaded', delay: 100 },
  { text: '[    1.329251] [portfolio] 3D Engine initialized (Three.js)', delay: 200 },
  { text: '[    1.450092] [portfolio] All systems operational', delay: 200 },
  { text: '', delay: 100 },
  { text: '         ██╗  ██╗ █████╗ ██╗     ██╗', delay: 30 },
  { text: '         ██║ ██╔╝██╔══██╗██║     ██║', delay: 30 },
  { text: '         █████╔╝ ███████║██║     ██║', delay: 30 },
  { text: '         ██╔═██╗ ██╔══██║██║     ██║', delay: 30 },
  { text: '         ██║  ██╗██║  ██║███████╗██║', delay: 30 },
  { text: '         ╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝╚═╝', delay: 200 },
  { text: '', delay: 100 },
  { text: 'kali-portfolio login: zakaria', delay: 500 },
  { text: 'Password: ********', delay: 400 },
  { text: '', delay: 200 },
  { text: 'Welcome to Kali GNU/Linux (zakaria-portfolio)', delay: 200 },
  { text: 'Last login: ' + new Date().toUTCString(), delay: 200 },
  { text: '', delay: 100 },
  { text: '┌──(zakaria㉿1337)-[~]', delay: 100 },
  { text: '└─$ ./portfolio --init', delay: 400 },
  { text: '', delay: 200 },
  { text: '[OK] Loading portfolio...', delay: 500 },
];

const BootSequence = ({ onComplete }) => {
  const [lines, setLines] = useState([]);
  const [isComplete, setIsComplete] = useState(false);
  const [isFading, setIsFading] = useState(false);
  const [skipped, setSkipped] = useState(false);

  const finish = useCallback(() => {
    if (skipped) return;
    setIsFading(true);
    setTimeout(() => {
      setIsComplete(true);
      onComplete();
    }, 800);
  }, [onComplete, skipped]);

  const skip = useCallback(() => {
    if (skipped) return;
    setSkipped(true);
    setIsFading(true);
    setTimeout(() => {
      setIsComplete(true);
      onComplete();
    }, 400);
  }, [onComplete, skipped]);

  useEffect(() => {
    let timeouts = [];
    let totalDelay = 0;

    bootMessages.forEach((msg, index) => {
      totalDelay += msg.delay;
      const t = setTimeout(() => {
        if (!skipped) {
          setLines(prev => [...prev, msg.text]);
        }
      }, totalDelay);
      timeouts.push(t);
    });

    const finishTimeout = setTimeout(() => {
      if (!skipped) finish();
    }, totalDelay + 500);
    timeouts.push(finishTimeout);

    return () => timeouts.forEach(t => clearTimeout(t));
  }, [finish, skipped]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
        skip();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [skip]);

  if (isComplete) return null;

  return (
    <div className={`boot-screen ${isFading ? 'fade-out' : ''}`} onClick={skip}>
      <div className="boot-content">
        {lines.map((line, i) => (
          <div key={i} className="boot-line">
            {line.includes('[portfolio]') ? (
              <span className="boot-module">{line}</span>
            ) : line.includes('██') || line.includes('╔') || line.includes('╚') || line.includes('│') || line.includes('┌') || line.includes('└') || line.includes('┐') || line.includes('┘') ? (
              <span className="boot-ascii">{line}</span>
            ) : line.includes('[OK]') ? (
              <span className="boot-ok">{line}</span>
            ) : (
              <span>{line}</span>
            )}
          </div>
        ))}
        <span className="cursor"></span>
      </div>
      <div className="boot-skip">Press any key to skip...</div>
    </div>
  );
};

export default BootSequence;
