import { portfolioData } from './portfolioData';

const projectList = portfolioData.projects.map(p => `  ${p.id}/`).join('\n');
const projectDetails = {};
portfolioData.projects.forEach(p => {
  projectDetails[p.id] = `
╔══════════════════════════════════════════════╗
║  ${p.title.padEnd(44)}║
╚══════════════════════════════════════════════╝

${p.description}

Tech Stack: ${p.tags.join(', ')}

Outcome: ${p.outcome}

Links:
  GitHub → ${p.githubLink}
  Live   → ${p.liveLink}
`;
});

const skillsOutput = `
╔══════════════════════════════════════════════╗
║  TECHNICAL ARSENAL                           ║
╚══════════════════════════════════════════════╝

[Languages]
  ${portfolioData.skills.languages.join('  ')}

[Frontend]
  ${portfolioData.skills.frontend.join('  ')}

[Backend]
  ${portfolioData.skills.backend.join('  ')}

[DevOps & Infra]
  ${portfolioData.skills.devops.join('  ')}
`;

const neofetchOutput = `
  ██╗███████╗██████╗ ██████╗ ███████╗
 ████║╚════██║╚════██╗╚════██╗╚════██║
██╔██║    ██╔╝ █████╔╝ █████╔╝    ██╔╝
╚═╝██║   ██╔╝  ╚═══██╗ ╚═══██╗   ██╔╝
███████╗ ██║  ██████╔╝██████╔╝   ██╔╝
╚══════╝ ╚═╝  ╚═════╝ ╚═════╝    ╚═╝
                                
  zakaria@1337-school
  ─────────────────
  OS:      Kali Linux / 42 Network
  Shell:   bash 5.2.15
  Role:    Full-Stack Developer
  Focus:   Low-Level Systems / DevOps
  Coffee:  ████████████████ 100%
  Skills:  C/C++ Go Python TypeScript
  Uptime:  ${new Date().getFullYear() - 2022}+ years in tech
  Email:   ${portfolioData.hero.socials.email}
`;

const helpOutput = `
Available commands:
  whoami          Display user identity
  neofetch        System information
  ls [dir]        List directory contents
  cat <file>      Display file contents
  cd <dir>        Change directory
  pwd             Print working directory
  clear           Clear the terminal
  help            Show this help message
  man <topic>     Manual pages
  history         Command history
  sudo hire-me    ⚡ Unlock secret action
  echo <text>     Print text
  date            Show current date
  uname -a        System information
  tree            Directory structure
  exit            Close terminal

Keyboard shortcuts:
  Ctrl+K          Open command palette
  Ctrl+L          Clear terminal
  ↑/↓             Navigate command history
  Tab             Autocomplete (coming soon)
`;

const treeOutput = `
~/zakaria-portfolio
├── about/
│   ├── summary.txt
│   └── funfact.txt
├── projects/
│   ├── mediflow/
│   ├── exatorrent/
│   ├── taalime/
│   └── 1337-core/
├── skills/
│   ├── languages.conf
│   ├── frontend.conf
│   ├── backend.conf
│   └── devops.conf
├── experience/
│   ├── 1337-school.log
│   └── cadi-ayyad.log
├── certifications/
│   └── google-cybersecurity.cert
└── contact.sh
`;

const aboutSummary = `
${portfolioData.about.summary}

Fun Fact: ${portfolioData.about.funFact}
`;

const expOutput = portfolioData.experience.map(e => `
[${e.dates}] ${e.company}
  Role: ${e.role}
  ${e.description}
  ${e.technologies.length ? 'Tech: ' + e.technologies.join(', ') : ''}
`).join('\n');

let currentDir = '~';

export const processCommand = (input, setCurrentDir) => {
  const parts = input.trim().split(/\s+/);
  const cmd = parts[0]?.toLowerCase();
  const args = parts.slice(1);

  switch (cmd) {
    case 'whoami':
      return { output: `${portfolioData.hero.name}\n${portfolioData.hero.intro}`, type: 'success' };

    case 'neofetch':
      return { output: neofetchOutput, type: 'neofetch' };

    case 'help':
    case '--help':
      return { output: helpOutput, type: 'info' };

    case 'ls':
      if (!args.length || args[0] === '.' || args[0] === '~') {
        return { output: 'about/  projects/  skills/  experience/  certifications/  contact.sh', type: 'success' };
      }
      if (args[0] === 'projects' || args[0] === 'projects/') {
        return { output: projectList, type: 'success' };
      }
      if (args[0] === 'skills' || args[0] === 'skills/') {
        return { output: 'languages.conf  frontend.conf  backend.conf  devops.conf', type: 'success' };
      }
      if (args[0] === 'experience' || args[0] === 'experience/') {
        return { output: '1337-school.log  cadi-ayyad.log', type: 'success' };
      }
      return { output: `ls: cannot access '${args[0]}': No such file or directory`, type: 'error' };

    case 'cat':
      if (!args.length) return { output: 'cat: missing operand', type: 'error' };
      if (args[0] === 'skills.txt' || args[0] === 'skills') return { output: skillsOutput, type: 'success' };
      if (args[0] === 'about.txt' || args[0] === 'about/summary.txt') return { output: aboutSummary, type: 'success' };
      if (args[0] === 'contact.sh') return { output: `#!/bin/bash\necho "Email: ${portfolioData.hero.socials.email}"\necho "GitHub: ${portfolioData.hero.socials.github}"\necho "LinkedIn: ${portfolioData.hero.socials.linkedin}"`, type: 'success' };
      if (projectDetails[args[0]]) return { output: projectDetails[args[0]], type: 'success' };
      return { output: `cat: ${args[0]}: No such file or directory`, type: 'error' };

    case 'cd':
      if (!args.length || args[0] === '~') {
        if (setCurrentDir) setCurrentDir('~');
        return { output: '', type: 'success' };
      }
      const validDirs = ['about', 'projects', 'skills', 'experience', 'certifications'];
      if (validDirs.includes(args[0].replace('/', ''))) {
        if (setCurrentDir) setCurrentDir(`~/${args[0].replace('/', '')}`);
        return { output: '', type: 'success' };
      }
      if (args[0] === '..') {
        if (setCurrentDir) setCurrentDir('~');
        return { output: '', type: 'success' };
      }
      return { output: `bash: cd: ${args[0]}: No such file or directory`, type: 'error' };

    case 'pwd':
      return { output: `/home/zakaria${currentDir === '~' ? '' : currentDir.replace('~', '')}`, type: 'success' };

    case 'echo':
      return { output: args.join(' '), type: 'success' };

    case 'date':
      return { output: new Date().toString(), type: 'success' };

    case 'uname':
      return { output: 'Linux zakaria-portfolio 6.1.0-kali9 #1 SMP x86_64 GNU/Linux', type: 'success' };

    case 'tree':
      return { output: treeOutput, type: 'success' };

    case 'man':
      if (!args.length) return { output: 'What manual page do you want?', type: 'error' };
      if (args[0] === 'skills') return { output: skillsOutput, type: 'success' };
      if (args[0] === 'projects') return { output: `PROJECTS(7)\n\nNAME\n  projects - Zakaria's featured projects\n\nDESCRIPTION\n${projectList}\n\nUse 'cat <project-id>' for details.`, type: 'success' };
      return { output: `No manual entry for ${args[0]}`, type: 'error' };

    case 'history':
      return { output: '  1  whoami\n  2  neofetch\n  3  ls projects/\n  4  cat mediflow\n  5  sudo hire-me', type: 'success' };

    case 'sudo':
      if (args.join(' ') === 'hire-me') {
        return { output: '🚀 Launching contact sequence...\n\n[sudo] password for recruiter: ********\nAccess granted.\n\nRedirecting to contact section...', type: 'hire', scrollTo: 'contact' };
      }
      if (args.join(' ') === 'rm -rf /') {
        return { output: '🔥 Nice try. This portfolio is immutable.', type: 'error' };
      }
      return { output: `sudo: ${args.join(' ')}: command not found`, type: 'error' };

    case 'clear':
      return { output: '', type: 'clear' };

    case 'exit':
      return { output: 'logout\nConnection to zakaria-portfolio closed.', type: 'exit' };

    case '':
      return { output: '', type: 'success' };

    default:
      return { output: `bash: ${cmd}: command not found. Type 'help' for available commands.`, type: 'error' };
  }
};

export const commandList = [
  'whoami', 'neofetch', 'help', 'ls', 'cat', 'cd', 'pwd', 'echo',
  'date', 'uname', 'tree', 'man', 'history', 'sudo', 'clear', 'exit'
];
