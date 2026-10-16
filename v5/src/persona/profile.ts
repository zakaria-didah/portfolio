/**
 * What the clone knows about me. The simulator's voice lives in chat/simulator.ts,
 * the system prompt for a real model is composed from this file in system-prompt.ts.
 * Source of truth: the résumé (public/zakaria-didah-resume.pdf) plus the v5 brief.
 */

const GITHUB = 'https://github.com/zakaria-didah';

export const links = {
  email: 'zakariadidah@gmail.com',
  github: GITHUB,
  githubHandle: 'zakaria-didah',
  linkedin: 'https://www.linkedin.com/in/zakaria-didah/',
  resume: '/zakaria-didah-resume.pdf',
  site: 'https://zakaria-didah.dev',
} as const;

export const profile = {
  name: 'Zakaria Didah',
  role: 'Software engineer',
  school: '1337 Coding School (UM6P, 42 Network)',
  campus: 'Ben Guerir, Morocco',
  home: 'Safi, Morocco',
  since: 2024,
  certification: 'Google Cybersecurity Professional Certificate (V2, Coursera)',
} as const;

export const stack = {
  systems: ['C', 'C++ (C++98 in the core, C++20 on my own)', 'POSIX system calls', 'Linux / Ubuntu', 'Docker', 'Caddy', 'x86-64 assembly inspection'],
  product: ['TypeScript monorepos', 'NestJS', 'React 18', 'React Query', 'Prisma ORM', 'Go', 'Svelte', 'Socket.io', 'WebSockets', 'PostgreSQL', 'MySQL'],
  ai: ['Python', 'PyTorch', 'speech-to-text streaming pipelines', 'LangGraph agents', 'quantized GGUF models', 'Ollama', 'llama.cpp (including RPC across machines)'],
  ops: ['Docker multi-stage builds', 'Caddy', 'Cloudflare Tunnels', 'AWS EC2', 'Oracle Cloud', 'CI/CD', 'Git'],
} as const;

export type CardId = 'regwatch' | 'mediflow' | 'exatorrent' | 'taalime' | 'core' | 'github' | 'resume' | 'contact';

export interface CardLink {
  label: string;
  href: string;
  download?: boolean;
}

export interface Card {
  kicker: string;
  title: string;
  line: string;
  chips?: string[];
  links: CardLink[];
  note?: string;
}

export interface Project {
  card: CardId;
  name: string;
  facts: string[];
}

export const projects: Project[] = [
  {
    card: 'regwatch',
    name: 'RegWatch',
    facts: [
      'Autonomous regulatory-intelligence pipeline built for OCP; private code.',
      'Scrapes and normalises policy changes across government portals and legal gazettes.',
      'Delta extraction plus LLM agents detect statutory amendments and cross-reference product taxonomies.',
      'Structured compliance alerts with 100% direct citation traceability.',
      'Human-in-the-loop review with uncertainty scoring and deduplication to avoid alert fatigue.',
      'Python, FastAPI, LLM agents, PostgreSQL, Docker.',
    ],
  },
  {
    card: 'mediflow',
    name: 'MediFlow',
    facts: [
      'Clinical documentation platform, live at mediflow.zakaria-didah.dev.',
      'Doctor-patient audio goes through a speech-to-text pipeline and comes out as structured medical notes.',
      'NestJS backend with Prisma ORM, strict role-based access control and JWT authentication.',
      'Bi-directional real-time updates over Socket.io; React Query caching on a React 18 client.',
      'API and client in one TypeScript monorepo; MySQL.',
    ],
  },
  {
    card: 'exatorrent',
    name: 'Exatorrent',
    facts: [
      'A fork and extension of the open-source Go torrent client varbhat/exatorrent, live at exatorrent.zakaria-didah.dev.',
      'Patched the Go engine for sequential piece prioritisation so video plays in the browser while it downloads.',
      'Custom byte-range request handlers feed incomplete files to HTML5 media players with minimal buffering.',
      'Go backend and Svelte client in multi-stage Docker images, deployed to AWS EC2 and Oracle Cloud VMs.',
    ],
  },
  {
    card: 'taalime',
    name: 'Taalime',
    facts: ['AI-powered educational and learning platform leveraging PyTorch models; private and in progress.'],
  },
  {
    card: 'core',
    name: '1337 core curriculum',
    facts: [
      'C and C++ systems projects built from scratch with most of the standard library off-limits.',
      'minishell (Bash-like shell: parsing, pipes, redirections, signals), philo (dining philosophers on pthreads and mutexes), push_swap (sorting with two stacks under a move budget), so_long (2D game on MiniLibX), cpp09 (STL: RPN evaluator, Ford-Johnson sort).',
      'ft_transcendence, the final core project: full-stack real-time platform with live chat, presence, OAuth 2.0 and 2FA, built as a team.',
      'Every project is peer-evaluated: no teachers, no lectures.',
    ],
  },
];

export const cards: Record<CardId, Card> = {
  regwatch: {
    kicker: 'Private build · for OCP',
    title: 'RegWatch',
    line: 'Regulatory changes in, cited compliance alerts out.',
    chips: ['Python', 'FastAPI', 'LLM agents', 'PostgreSQL', 'Docker'],
    links: [],
    note: 'Code is private. Architecture walkthrough on request.',
  },
  mediflow: {
    kicker: 'Clinical documentation',
    title: 'MediFlow',
    line: 'A consultation goes in, structured medical notes come out.',
    chips: ['NestJS', 'React 18', 'Prisma', 'MySQL', 'Socket.io'],
    links: [{ label: 'mediflow.zakaria-didah.dev', href: 'https://mediflow.zakaria-didah.dev' }],
  },
  exatorrent: {
    kicker: 'Fork & extension',
    title: 'Exatorrent',
    line: 'Press play before the download finishes.',
    chips: ['Go', 'Svelte', 'WebSockets', 'Docker', 'AWS EC2'],
    links: [
      { label: 'exatorrent.zakaria-didah.dev', href: 'https://exatorrent.zakaria-didah.dev' },
      { label: 'Source', href: `${GITHUB}/exatorrent` },
    ],
  },
  taalime: {
    kicker: 'In progress',
    title: 'Taalime',
    line: 'An AI-powered learning platform.',
    chips: ['Python', 'PyTorch'],
    links: [],
    note: 'Private while it takes shape.',
  },
  core: {
    kicker: '1337 · 42 Network',
    title: 'The core curriculum',
    line: 'C and C++ from scratch: a shell, threads, sorting, a game.',
    chips: ['minishell', 'philo', 'push_swap', 'so_long', 'cpp09', 'ft_transcendence'],
    links: [
      { label: 'minishell', href: `${GITHUB}/minishell` },
      { label: 'philo', href: `${GITHUB}/philo` },
      { label: 'cpp09', href: `${GITHUB}/cpp09` },
    ],
  },
  github: {
    kicker: 'GitHub',
    title: '@zakaria-didah',
    line: 'The 1337 work is public, plus my Exatorrent fork.',
    chips: ['minishell', 'philo', 'push_swap', 'so_long', 'cpp09', 'exatorrent'],
    links: [{ label: 'github.com/zakaria-didah', href: GITHUB }],
  },
  resume: {
    kicker: 'Résumé',
    title: 'zakaria-didah-resume.pdf',
    line: 'One page: projects, stack, education.',
    links: [{ label: 'Download PDF', href: links.resume, download: true }],
  },
  contact: {
    kicker: 'The real me',
    title: links.email,
    line: 'I read everything. Replies are human.',
    links: [
      { label: 'Email', href: `mailto:${links.email}` },
      { label: 'LinkedIn', href: links.linkedin },
      { label: 'GitHub', href: GITHUB },
    ],
  },
};
