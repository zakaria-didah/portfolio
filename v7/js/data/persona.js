// MOCK knowledge for the AI persona.
// Every fact here comes from the résumé in latex_cv/. When the real RAG
// backend is ready, set config.chatUrl in api/client.js and this file is
// only used as a fallback during development.
//
// Media items point at placeholder SVGs in media/. Drop real photos in,
// update src, w and h, and they show up in the chat and the photo viewer.

const photo = (name, w, h, alt, caption) => ({ src: `media/${name}`, w, h, alt, caption });

export const media = {
  me: [photo('me.svg', 1000, 1250, 'Portrait of Zakaria Didah', 'Me')],
  campus: [
    photo('campus-1.svg', 1600, 1000, 'The 1337 campus in Ben Guerir', '1337, Ben Guerir'),
    photo('campus-2.svg', 1200, 900, 'Working on a project at 1337', 'Peer review at 1337'),
  ],
  nullhat: [
    photo('nullhat-1.svg', 1600, 1000, 'The room at NullHat, a HackerOne event', 'NullHat, November 2025'),
    photo('nullhat-2.svg', 1200, 900, 'Hunting web vulnerabilities at NullHat', 'Hunting on in-scope targets'),
    photo('nullhat-3.svg', 900, 1200, 'Zakaria at NullHat', 'NullHat, hosted by HackerOne'),
  ],
  htb: [
    photo('htb-1.svg', 1600, 1000, 'The 42 Germany and 1337 Morocco cybersecurity hackathon', '42 Germany × 1337 Morocco, January 2025'),
    photo('htb-2.svg', 1200, 900, 'The cross-campus team at work', 'Our cross-campus team'),
    photo('htb-3.svg', 1200, 900, 'Hack The Box challenges on screen', 'Hack The Box challenges'),
    photo('htb-4.svg', 900, 1200, 'Zakaria at the hackathon', 'Sponsored by Hack The Box'),
  ],
};

const covers = {
  regwatch: photo('regwatch.svg', 1600, 1000, 'RegWatch alert review screen', 'RegWatch'),
  mediflow: photo('mediflow.svg', 1600, 1000, 'MediFlow generating structured notes', 'MediFlow'),
  exatorrent: photo('exatorrent.svg', 1600, 1000, 'Exatorrent streaming a video mid-download', 'Exatorrent'),
  transcendence: photo('transcendence.svg', 1600, 1000, 'ft_transcendence live chat', 'ft_transcendence'),
};

// Cards are the unit for projects and events.
const cards = {
  regwatch: {
    kind: 'project',
    title: 'RegWatch',
    line: 'Regulatory intelligence for OCP Nutricrops: watches legal gazettes and flags amendments with cited sources.',
    cover: covers.regwatch,
    facts: [
      ['Client', 'OCP Nutricrops, freelance'],
      ['When', 'October to November 2026'],
      ['Stack', 'Python, FastAPI, LLM agents, PostgreSQL, Docker'],
    ],
    links: [],
    note: 'Private client work',
  },
  mediflow: {
    kind: 'project',
    title: 'MediFlow',
    line: 'Turns doctor–patient audio into structured medical notes.',
    cover: covers.mediflow,
    facts: [
      ['Stack', 'NestJS, React 18, Prisma, MySQL, Socket.io, TypeScript'],
      ['Security', 'Role-based access control, JWT authentication'],
    ],
    links: [{ label: 'Open MediFlow', href: 'https://mediflow.zakaria-didah.dev' }],
  },
  exatorrent: {
    kind: 'project',
    title: 'Exatorrent',
    line: 'A Go torrent client I extended to stream video in the browser while it downloads.',
    cover: covers.exatorrent,
    facts: [
      ['Stack', 'Go, Svelte, WebSockets, Docker'],
      ['Runs on', 'AWS EC2 and Oracle Cloud'],
    ],
    links: [{ label: 'Open Exatorrent', href: 'https://exatorrent.zakaria-didah.dev' }],
  },
  transcendence: {
    kind: 'project',
    title: 'ft_transcendence',
    line: 'A full-stack real-time platform from the 1337 core curriculum.',
    cover: covers.transcendence,
    facts: [
      ['Features', 'Live chat, user presence, OAuth 2.0, two-factor auth'],
    ],
    links: [],
  },
  nullhat: {
    kind: 'event',
    title: 'NullHat',
    line: 'A hacking event hosted by HackerOne.',
    facts: [
      ['When', 'November 2025'],
      ['Hosted by', 'HackerOne'],
      ['What I did', 'Hunted and reported web vulnerabilities on live, in-scope targets'],
    ],
    links: [],
  },
  htb: {
    kind: 'event',
    title: 'International Cybersecurity Hackathon',
    line: '42 Germany and 1337 Morocco, sponsored by Hack The Box.',
    facts: [
      ['When', 'January 2025'],
      ['Team', 'Cross-campus, 42 Network students'],
      ['What I did', 'Solved offensive security challenges on Hack The Box'],
    ],
    links: [],
  },
};

const links = {
  email: { label: 'Email', value: 'zakariadidah@gmail.com', href: 'mailto:zakariadidah@gmail.com', icon: 'mail' },
  github: { label: 'GitHub', value: 'github.com/zakaria-didah', href: 'https://github.com/zakaria-didah', icon: 'code' },
  linkedin: { label: 'LinkedIn', value: 'linkedin.com/in/zakaria-didah', href: 'https://www.linkedin.com/in/zakaria-didah/', icon: 'person' },
  resume: { label: 'Résumé', value: 'PDF, 118 KB', href: 'zakaria-didah.pdf', icon: 'doc', download: true },
};

// The ways to start, shown as cards under the greeting. Each carries a
// photo that peeks out of its corner.
export const starterCards = [
  { text: 'What do you build?', photo: covers.exatorrent },
  { text: 'Show me a hackathon you went to', photo: media.nullhat[0] },
  { text: 'What do you do in security?', photo: media.htb[2] },
  { text: 'What’s your stack?', photo: covers.transcendence },
];

export const starters = starterCards.map((s) => s.text);

// Intent routing for the mock. `names` are strong signals (weight 3),
// `words` weaker ones (weight 1). Multi-word entries match as phrases.
export const intents = [
  { id: 'nullhat', names: ['nullhat', 'null hat', 'hackerone'], words: ['h1'] },
  { id: 'htb', names: ['hack the box', 'hackthebox', 'htb', '42 germany'], words: ['germany', 'international', 'cross campus'] },
  { id: 'regwatch', names: ['regwatch', 'ocp', 'nutricrops'], words: ['regulatory', 'compliance', 'gazette', 'gazettes', 'legal', 'llm', 'agents'] },
  { id: 'mediflow', names: ['mediflow'], words: ['medical', 'clinical', 'doctor', 'patient', 'patients', 'health', 'speech to text'] },
  { id: 'exatorrent', names: ['exatorrent'], words: ['torrent', 'bittorrent', 'streaming', 'stream', 'video'] },
  { id: 'transcendence', names: ['transcendence', 'ft_transcendence', 'ft transcendence'], words: ['pong', 'game', 'oauth', '2fa'] },
  { id: 'events', names: ['hackathon', 'hackathons'], words: ['event', 'events', 'competition', 'competitions', 'ctf', 'attended', 'went', 'conference', 'photos', 'photo', 'pics', 'pictures'] },
  { id: 'projects', names: ['projects'], words: ['project', 'build', 'built', 'building', 'made', 'shipped', 'work', 'portfolio'] },
  { id: 'security', names: ['security', 'appsec', 'cybersecurity'], words: ['hacking', 'hacker', 'pentest', 'owasp', 'vulnerability', 'vulnerabilities', 'bounty', 'offensive', 'certificate', 'certification', 'certified', 'coursera', 'cyber', 'secure'] },
  { id: 'skills', names: ['stack', 'skills'], words: ['skill', 'languages', 'language', 'tech', 'technologies', 'tools', 'golang', 'python', 'typescript', 'c++', 'docker', 'react', 'nestjs', 'svelte', 'know'] },
  { id: 'school', names: ['1337', 'um6p', 'ben guerir'], words: ['42', 'school', 'study', 'studying', 'education', 'student', 'university', 'campus', 'curriculum', 'learn'] },
  { id: 'experience', names: ['experience'], words: ['job', 'jobs', 'freelance', 'client', 'career', 'internship', 'employed'] },
  { id: 'contact', names: ['contact', 'email', 'hire'], words: ['mail', 'reach', 'hiring', 'available', 'linkedin', 'github', 'connect', 'touch'] },
  { id: 'resume', names: ['resume', 'cv'], words: ['pdf', 'download'] },
  { id: 'location', names: ['safi', 'morocco'], words: ['where', 'based', 'live', 'city', 'country', 'from'] },
  { id: 'meta', names: ['are you real', 'are you ai', 'are you a bot', 'how does this work'], words: ['real', 'bot', 'human', 'ai', 'chatbot', 'model'] },
  { id: 'about', names: ['who are you', 'about you', 'yourself', 'introduce'], words: ['who', 'about', 'background', 'zakaria'] },
  { id: 'greeting', names: [], words: ['hi', 'hello', 'hey', 'salam', 'salut', 'bonjour', 'morning', 'evening', 'yo'] },
];

export const answers = {
  greeting: {
    text: 'Hey, good to meet you. I’m Zakaria, or rather the AI version of me. I can tell you about what I build, the hackathons I’ve joined, or how I approach security. Where do you want to start?',
    suggestions: starters.slice(0, 3),
  },

  about: {
    status: 'Looking through my notes',
    text: 'I’m Zakaria Didah, a software engineering student at 1337 Coding School, part of the 42 Network, and I’m based in Safi, Morocco. I lean toward application security: I ship services with security built in, and I’ve spent time on the offensive side at HackerOne and Hack The Box events.\n\nFor the work itself, I write C and C++ for low-level systems, Go for networking, Python for AI pipelines and TypeScript for full-stack apps.',
    blocks: [{ type: 'gallery', title: 'Me', items: media.me }],
    suggestions: ['What do you build?', 'What do you do in security?', 'Tell me about 1337'],
  },

  projects: {
    status: 'Pulling up my projects',
    text: 'Here are the ones I’d show first. RegWatch is private client work, so I can describe it but not share the code. MediFlow and Exatorrent are live, so you can open them.',
    blocks: [{ type: 'cards', items: [cards.regwatch, cards.mediflow, cards.exatorrent, cards.transcendence] }],
    suggestions: ['Tell me about MediFlow', 'How does Exatorrent stream video?', 'What was RegWatch?'],
  },

  regwatch: {
    status: 'Opening RegWatch',
    text: 'RegWatch was freelance work for OCP Nutricrops, from October to November 2026. It’s an autonomous pipeline that monitors government portals and legal gazettes. When a law is amended, an LLM engine detects the change, checks which products it touches and raises an alert, with every claim traced back to its source.\n\nThe part I’m proudest of is the review loop. Each alert carries an uncertainty score and duplicates are merged, so the experts checking them aren’t buried in noise.',
    blocks: [{ type: 'cards', items: [cards.regwatch] }],
    suggestions: ['What else have you built?', 'What’s your stack?', 'How can I contact you?'],
  },

  mediflow: {
    status: 'Opening MediFlow',
    text: 'MediFlow turns a doctor–patient conversation into structured medical notes. The audio runs through a speech-to-text pipeline, and the platform drafts the notes from it.\n\nPatient records are confidential, so the NestJS backend enforces strict role-based access control and JWT authentication. Updates arrive in real time over Socket.io, and React Query caching keeps the client from refetching what it already has.',
    blocks: [{ type: 'cards', items: [cards.mediflow] }],
    suggestions: ['How does Exatorrent stream video?', 'What do you do in security?', 'Show me all your projects'],
  },

  exatorrent: {
    status: 'Opening Exatorrent',
    text: 'Exatorrent is an open-source torrent client written in Go. I forked it and added sequential piece prioritization, so a video can play in the browser while it’s still downloading.\n\nTo make that work I wrote byte-range request handlers that feed the incomplete file to an HTML5 player with very little initial buffering. The Go backend and the Svelte client ship as multi-stage Docker images, and I’ve deployed them on AWS EC2 and Oracle Cloud.',
    blocks: [{ type: 'cards', items: [cards.exatorrent] }],
    suggestions: ['Tell me about MediFlow', 'What’s your stack?', 'Show me a hackathon you went to'],
  },

  transcendence: {
    status: 'Opening ft_transcendence',
    text: 'ft_transcendence is one of the 1337 core curriculum projects: a full-stack, real-time platform. It has a live chat engine, user presence, OAuth 2.0 sign-in and two-factor authentication.',
    blocks: [{ type: 'cards', items: [cards.transcendence] }],
    suggestions: ['Tell me about 1337', 'What else have you built?'],
  },

  events: {
    status: 'Finding photos from my hackathons',
    text: 'I’ve been to two security events so far. NullHat, hosted by HackerOne in November 2025, and an international cybersecurity hackathon between 42 Germany and 1337 Morocco in January 2025, sponsored by Hack The Box. Here are a few photos from both.',
    blocks: [
      { type: 'gallery', title: 'NullHat and the 42 Germany × 1337 hackathon', items: [media.nullhat[0], media.htb[0], media.htb[1], media.nullhat[1], media.htb[2]] },
    ],
    suggestions: ['Tell me about NullHat', 'What happened at the Hack The Box hackathon?'],
  },

  nullhat: {
    status: 'Finding photos from NullHat',
    text: 'NullHat was a hacking event hosted by HackerOne in November 2025. We hunted for web vulnerabilities on live targets that were in scope, and reported what we found under HackerOne’s disclosure rules.',
    blocks: [
      { type: 'gallery', title: 'NullHat, November 2025', items: media.nullhat },
      { type: 'cards', items: [cards.nullhat] },
    ],
    suggestions: ['What happened at the Hack The Box hackathon?', 'What do you do in security?'],
  },

  htb: {
    status: 'Finding photos from the hackathon',
    text: 'In January 2025, 42 Germany and 1337 Morocco ran an international cybersecurity hackathon, sponsored by Hack The Box. I was on a cross-campus team of 42 Network students, and we worked through offensive security challenges on Hack The Box.',
    blocks: [
      { type: 'gallery', title: '42 Germany × 1337 Morocco, January 2025', items: media.htb },
      { type: 'cards', items: [cards.htb] },
    ],
    suggestions: ['Tell me about NullHat', 'Tell me about 1337'],
  },

  security: {
    status: 'Looking through my notes',
    text: 'Security is where I’m heading. I hold the Google Cybersecurity Professional Certificate, and I practise on the offensive side at events like HackerOne’s NullHat and the Hack The Box hackathon between 42 Germany and 1337.\n\nWhen I build, security goes in from the start: access control with RBAC, JWT and OAuth 2.0 with two-factor auth, hardened Linux and Docker setups, and CI/CD I can trust. I work from the OWASP Top 10, and I keep sharp with bug bounty and CTF practice.',
    blocks: [{
      type: 'facts',
      title: 'Security toolkit',
      rows: [
        ['Certified', 'Google Cybersecurity Professional Certificate, Coursera'],
        ['Practice', 'OWASP Top 10, bug bounty, CTF'],
        ['Building', 'OAuth 2.0, JWT, 2FA, RBAC, network security'],
      ],
    }],
    suggestions: ['Show me a hackathon you went to', 'How did you secure MediFlow?'],
  },

  skills: {
    status: 'Looking through my notes',
    text: 'I’m most at home in C and C++ for low-level systems, Go for networking, Python for AI pipelines and TypeScript for full-stack work. Here’s the whole list.',
    blocks: [{
      type: 'facts',
      title: 'Stack',
      rows: [
        ['Languages', 'C/C++, Go, Python, TypeScript, Java, Bash, SQL'],
        ['Security', 'OWASP Top 10, bug bounty, CTF, OAuth 2.0, JWT, 2FA, RBAC, network security'],
        ['Building', 'REST APIs, microservices, FastAPI, NestJS, React 18, Prisma, Svelte, WebSockets'],
        ['Running it', 'Linux/POSIX, Docker, CI/CD, Git, AWS EC2, Oracle Cloud, Caddy, Cloudflare Tunnels'],
      ],
    }],
    suggestions: ['What do you build?', 'What do you do in security?'],
  },

  school: {
    status: 'Finding photos from 1337',
    text: 'I’m a software engineering student at 1337 Coding School, run with UM6P in Ben Guerir and part of the 42 Network. I started the core curriculum in 2024. There are no lectures: you learn through projects and peer review, which is how I went deep on C, C++98 and Unix systems.',
    blocks: [{ type: 'gallery', title: '1337, Ben Guerir', items: media.campus }],
    suggestions: ['What do you build?', 'Show me a hackathon you went to'],
  },

  experience: {
    status: 'Looking through my notes',
    text: 'My most recent work is freelance: RegWatch, a regulatory intelligence pipeline I built for OCP Nutricrops between October and November 2026, working hybrid. The rest of what I’ve shipped comes from my own projects, like MediFlow and Exatorrent, and the 1337 curriculum.',
    blocks: [{ type: 'cards', items: [cards.regwatch] }],
    suggestions: ['What was RegWatch?', 'What else have you built?', 'Can I get your résumé?'],
  },

  contact: {
    text: 'Email is the best way to reach me: zakariadidah@gmail.com. I’m also on GitHub and LinkedIn, and my résumé is a one-page PDF.',
    blocks: [{ type: 'links', items: [links.email, links.github, links.linkedin, links.resume] }],
    suggestions: ['What do you build?', 'What’s your stack?'],
  },

  resume: {
    text: 'Here it is, one page. If you’d rather skim, the Classic view has the same facts laid out.',
    blocks: [{ type: 'links', items: [links.resume, { label: 'Classic view', value: 'Read it on the page', href: '#/classic', icon: 'page' }] }],
    suggestions: ['How can I contact you?', 'What do you build?'],
  },

  location: {
    text: 'I’m based in Safi, on Morocco’s Atlantic coast, and I study at 1337’s campus in Ben Guerir.',
    suggestions: ['Tell me about 1337', 'What do you build?'],
  },

  meta: {
    text: 'I’m an AI speaking as Zakaria, so think of me as a well-briefed stand-in. What I know comes from his résumé and notes. For now my answers are scripted while the real model is being wired up, so if I miss something, email the real me and you’ll get a proper answer.',
    blocks: [{ type: 'links', items: [links.email] }],
    suggestions: starters.slice(0, 3),
  },
};

export const fallback = {
  status: 'Looking through my notes',
  text: 'I don’t have notes on that yet. I can tell you about my projects, the hackathons I’ve joined, my stack, or how to reach me.',
  suggestions: starters,
};
