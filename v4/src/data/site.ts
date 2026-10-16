/**
 * Every word on the site lives here. Components only decide how it looks.
 * Sources: the résumé (zakaria_didah.pdf) and public repos on github.com/zakaria-didah.
 */

const GITHUB = 'https://github.com/zakaria-didah';

export const links = {
  email: 'zakariadidah@gmail.com',
  github: GITHUB,
  githubHandle: 'zakaria-didah',
  linkedin: 'https://www.linkedin.com/in/zakaria-didah/',
  linkedinHandle: 'in/zakaria-didah',
  resume: '/zakaria-didah-resume.pdf',
  site: 'https://zakaria-didah.dev',
} as const;

export const profile = {
  name: 'Zakaria Didah',
  first: 'Zakaria',
  last: 'Didah',
  role: 'Software Engineer',
  discipline: 'Software Engineering',
  school: '1337 · UM6P · 42 Network',
  location: 'Safi, Morocco',
  coords: '32.30° N  9.24° W',
  timeZone: 'Africa/Casablanca',
  focus: 'Systems · Backend · AI tooling',
  status: 'Open to opportunities',
  revision: '4.0',
} as const;

export const meta = {
  title: 'Zakaria Didah — Software Engineer · Systems, Backend & Full-stack',
  description:
    'Software engineering student at 1337 (42 Network) building the whole way down: C/C++ and POSIX systems, Go network services, Python AI pipelines and TypeScript platforms.',
} as const;

export const sheets = [
  { id: 'cover', no: '01', title: 'Cover', layer: 'General arrangement' },
  { id: 'stack', no: '02', title: 'Stack', layer: 'Bill of materials' },
  { id: 'work', no: '03', title: 'Work', layer: 'Details' },
  { id: 'core', no: '04', title: 'Core', layer: '1337 core' },
  { id: 'notes', no: '05', title: 'Notes', layer: 'General notes' },
  { id: 'contact', no: '06', title: 'Contact', layer: 'Connection' },
] as const;

export type SheetId = (typeof sheets)[number]['id'];

export function sheet(id: SheetId) {
  const s = sheets.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown sheet ${id}`);
  return { ...s, of: String(sheets.length).padStart(2, '0') };
}

/* ---------- cross references: every part traces back to one of these ---------- */

export type Ref = 'A' | 'B' | 'C' | 'D' | 'E' | 'N';

export const refs: Record<Ref, { name: string; href: string; what: string }> = {
  A: { name: 'RegWatch', href: '#regwatch', what: 'Regulatory intelligence pipeline' },
  B: { name: 'MediFlow', href: '#mediflow', what: 'Clinical documentation platform' },
  C: { name: 'Exatorrent', href: '#exatorrent', what: 'Streaming torrent client (fork)' },
  D: { name: 'ft_transcendence', href: '#transcendence', what: 'Real-time platform, 1337 core' },
  E: { name: '1337 core', href: '#systems', what: 'C / C++ systems projects' },
  N: { name: 'Certification', href: '#notes', what: 'Google Cybersecurity certificate' },
};

/* ---------- 02 · bill of materials ---------- */

export interface Language {
  name: string;
  role: string;
  note: string;
  refs: Ref[];
}

export const languages: Language[] = [
  { name: 'C', role: 'Systems', note: 'Shells, threads and algorithms: the bulk of the 1337 core.', refs: ['E'] },
  { name: 'C++', role: 'C++98', note: 'OOP and STL containers, held to the 98 standard.', refs: ['E'] },
  { name: 'Go', role: 'Networking', note: 'Torrent-engine patches and byte-range streaming handlers.', refs: ['C'] },
  { name: 'Python', role: 'AI pipelines', note: 'Scrapers, FastAPI services and LLM agents.', refs: ['A'] },
  { name: 'TypeScript', role: 'Full-stack', note: 'NestJS APIs and React clients in one monorepo.', refs: ['B'] },
  { name: 'Java', role: 'Spring Boot', note: 'Backend services built in the 1337 curriculum.', refs: ['E'] },
  { name: 'Bash', role: 'Automation', note: 'Scripting and glue across Linux machines.', refs: [] },
  { name: 'SQL', role: 'Data', note: 'Relational models in PostgreSQL and MySQL.', refs: ['A', 'B'] },
];

export interface Part {
  name: string;
  refs: Ref[];
}

export interface Layer {
  code: string;
  name: string;
  blurb: string;
  /** Short line shown on the cover drawing. */
  headline?: string;
  parts: Part[];
}

/** Ordered top (closest to people) to bottom (closest to the metal). */
export const layers: Layer[] = [
  {
    code: 'L5',
    name: 'Interface',
    blurb: 'What people touch',
    headline: 'TypeScript · React · Svelte',
    parts: [
      { name: 'TypeScript', refs: ['B'] },
      { name: 'React 18', refs: ['B'] },
      { name: 'React Query', refs: ['B'] },
      { name: 'Svelte', refs: ['C'] },
      { name: 'HTML5 media', refs: ['C'] },
    ],
  },
  {
    code: 'L4',
    name: 'Data & AI',
    blurb: 'What the system knows',
    headline: 'Python · LLM agents · SQL',
    parts: [
      { name: 'Python', refs: ['A'] },
      { name: 'LLM agents', refs: ['A'] },
      { name: 'Speech-to-text', refs: ['B'] },
      { name: 'PostgreSQL', refs: ['A'] },
      { name: 'MySQL', refs: ['B'] },
      { name: 'Prisma ORM', refs: ['B'] },
      { name: 'SQL', refs: ['A', 'B'] },
    ],
  },
  {
    code: 'L3',
    name: 'Services',
    blurb: 'Where the logic lives',
    headline: 'NestJS · FastAPI · REST',
    parts: [
      { name: 'REST APIs', refs: ['A', 'B'] },
      { name: 'NestJS', refs: ['B'] },
      { name: 'FastAPI', refs: ['A'] },
      { name: 'Spring Boot', refs: ['E'] },
      { name: 'Microservices', refs: [] },
    ],
  },
  {
    code: 'L2',
    name: 'Network',
    blurb: 'How the bytes move',
    headline: 'Go · WebSockets · Socket.io',
    parts: [
      { name: 'Go', refs: ['C'] },
      { name: 'WebSockets', refs: ['C'] },
      { name: 'Socket.io', refs: ['B'] },
      { name: 'HTTP range requests', refs: ['C'] },
      { name: 'Caddy', refs: [] },
      { name: 'Cloudflare Tunnels', refs: [] },
    ],
  },
  {
    code: 'L1',
    name: 'Systems',
    blurb: 'Closest to the metal',
    headline: 'C · C++98 · Linux / POSIX',
    parts: [
      { name: 'C', refs: ['E'] },
      { name: 'C++98', refs: ['E'] },
      { name: 'Linux / POSIX', refs: ['E'] },
      { name: 'POSIX threads', refs: ['E'] },
      { name: 'Bash', refs: [] },
    ],
  },
];

/** Cross-cutting concerns that run through every layer. */
export const frames: Layer[] = [
  {
    code: 'OPS',
    name: 'Ops',
    blurb: 'How it ships',
    parts: [
      { name: 'Docker', refs: ['A', 'C'] },
      { name: 'Multi-stage builds', refs: ['C'] },
      { name: 'AWS EC2', refs: ['C'] },
      { name: 'Oracle Cloud', refs: ['C'] },
      { name: 'CI/CD', refs: [] },
      { name: 'Git', refs: [] },
    ],
  },
  {
    code: 'SEC',
    name: 'Security',
    blurb: 'Who gets in',
    parts: [
      { name: 'JWT', refs: ['B'] },
      { name: 'RBAC', refs: ['B'] },
      { name: 'OAuth 2.0', refs: ['D'] },
      { name: '2FA', refs: ['D'] },
      { name: 'Network security', refs: ['N'] },
    ],
  },
];

/* ---------- 03 · details ---------- */

export interface Note {
  key: string;
  title: string;
  text: string;
}

export interface Project {
  ref: Ref;
  id: string;
  name: string;
  kind: string;
  summary: string;
  stack: string[];
  notes: Note[];
  live?: string;
  source?: string;
  upstream?: { name: string; href: string };
  badge?: string;
}

export const projects: Record<'A' | 'B' | 'C' | 'D', Project> = {
  A: {
    ref: 'A',
    id: 'regwatch',
    name: 'RegWatch',
    kind: 'Regulatory intelligence · built for OCP',
    summary:
      'An autonomous pipeline that watches government portals and legal gazettes, detects statutory amendments, and turns them into compliance alerts that cite their sources.',
    stack: ['Python', 'FastAPI', 'LLM agents', 'PostgreSQL', 'Docker'],
    badge: 'Private build',
    notes: [
      {
        key: 'ingest',
        title: 'Ingest',
        text: 'Scrapes and normalises policy shifts across heterogeneous government portals and legal gazettes into a single schema.',
      },
      {
        key: 'detect',
        title: 'Detect',
        text: 'A delta-extraction engine isolates what changed; LLM agents flag statutory amendments and cross-reference them against target product taxonomies.',
      },
      {
        key: 'review',
        title: 'Review',
        text: 'Human-in-the-loop review with uncertainty scoring and deduplication heuristics, so experts validate edge cases instead of drowning in alerts.',
      },
      {
        key: 'trace',
        title: 'Trace',
        text: 'Every alert is structured and points back to the exact source text: 100% direct citation traceability.',
      },
    ],
  },
  B: {
    ref: 'B',
    id: 'mediflow',
    name: 'MediFlow',
    kind: 'Clinical documentation platform',
    summary:
      'Doctor–patient conversations in, structured medical notes out: a real-time platform that turns consultation audio into documentation automatically.',
    stack: ['NestJS', 'React 18', 'Prisma ORM', 'MySQL', 'Socket.io', 'TypeScript'],
    live: 'https://mediflow.zakaria-didah.dev',
    notes: [
      {
        key: 'transcribe',
        title: 'Transcribe',
        text: 'Consultation audio runs through a speech-to-text pipeline that generates structured medical notes automatically.',
      },
      {
        key: 'guard',
        title: 'Guard',
        text: 'A NestJS and Prisma backend enforcing strict role-based access control and JWT authentication around confidential patient records.',
      },
      {
        key: 'sync',
        title: 'Sync',
        text: 'Bi-directional real-time updates over Socket.io, with React Query caching to cut redundant client fetches.',
      },
      {
        key: 'monorepo',
        title: 'Monorepo',
        text: 'API and client live in a single TypeScript monorepo.',
      },
    ],
  },
  C: {
    ref: 'C',
    id: 'exatorrent',
    name: 'Exatorrent',
    kind: 'Open-source fork · streaming extension',
    summary:
      'Press play before the download finishes. I extended an open-source Go torrent client so video streams straight into the browser while it is still downloading.',
    stack: ['Go', 'Svelte', 'WebSockets', 'Docker', 'AWS'],
    live: 'https://exatorrent.zakaria-didah.dev',
    source: `${GITHUB}/exatorrent`,
    upstream: { name: 'varbhat/exatorrent', href: 'https://github.com/varbhat/exatorrent' },
    notes: [
      {
        key: 'picker',
        title: 'Prioritise',
        text: 'Patched the Go engine for sequential piece prioritisation: pieces at the playhead are fetched first, so playback starts while the rest downloads.',
      },
      {
        key: 'range',
        title: 'Serve',
        text: 'Custom byte-range request handlers feed incomplete files to HTML5 media players with minimal initial buffering.',
      },
      {
        key: 'ship',
        title: 'Ship',
        text: 'Multi-stage Dockerfiles for the Go backend and Svelte client, deployed across AWS EC2 and Oracle Cloud VMs.',
      },
    ],
  },
  D: {
    ref: 'D',
    id: 'transcendence',
    name: 'ft_transcendence',
    kind: 'Final project of the 1337 core',
    summary:
      'A full-stack real-time platform with a live chat engine, user presence monitoring, OAuth 2.0 sign-in and two-factor authentication.',
    stack: ['Real-time chat', 'Presence', 'OAuth 2.0', '2FA'],
    notes: [
      {
        key: 'auth',
        title: 'Authenticate',
        text: 'OAuth 2.0 sign-in, then a second factor before a session is issued.',
      },
      {
        key: 'live',
        title: 'Stay live',
        text: 'A live chat engine and presence monitoring over a persistent connection.',
      },
    ],
  },
};

/* ---------- 04 · the core ---------- */

export interface SystemsProject {
  name: string;
  lang: string;
  href: string;
  spec: string;
  tags: string[];
  viz: 'shell' | 'philo' | 'pushswap' | 'tiles' | 'rpn';
}

export const systems: SystemsProject[] = [
  {
    name: 'minishell',
    lang: 'C',
    href: `${GITHUB}/minishell`,
    spec: 'A Bash-like shell: lexer, parser, pipes, redirections, heredocs, variable expansion and signal handling.',
    tags: ['fork · execve', 'pipe · dup2', 'signals'],
    viz: 'shell',
  },
  {
    name: 'philo',
    lang: 'C',
    href: `${GITHUB}/philo`,
    spec: 'The dining philosophers on POSIX threads and mutexes: no deadlocks, no data races, deaths reported on time.',
    tags: ['pthreads', 'mutexes', 'timing'],
    viz: 'philo',
  },
  {
    name: 'push_swap',
    lang: 'C',
    href: `${GITHUB}/push_swap`,
    spec: 'Sort a stack of integers using two stacks and eleven instructions, in as few moves as possible.',
    tags: ['algorithms', 'complexity'],
    viz: 'pushswap',
  },
  {
    name: 'so_long',
    lang: 'C',
    href: `${GITHUB}/so_long`,
    spec: 'A 2D tile game on MiniLibX: map parsing and validation, flood-fill path checks and an event-driven render loop.',
    tags: ['MiniLibX', 'flood fill', 'events'],
    viz: 'tiles',
  },
  {
    name: 'cpp09',
    lang: 'C++98',
    href: `${GITHUB}/cpp09`,
    spec: 'The STL module: a price-history lookup, an RPN evaluator and Ford–Johnson merge-insertion sort.',
    tags: ['STL', 'std::map', 'std::deque'],
    viz: 'rpn',
  },
];

/* ---------- 05 · general notes ---------- */

export const education = {
  school: '1337 Coding School',
  org: 'UM6P · 42 Network',
  place: 'Ben Guerir, Morocco',
  program: 'Software Engineering student · Core Curriculum',
  from: '2024',
  to: 'Present',
} as const;

export const certification = {
  name: 'Google Cybersecurity Professional Certificate',
  version: 'V2',
  issuer: 'Coursera',
} as const;

export const principles = [
  {
    title: 'Technical ownership',
    text: 'I take systems end to end: schema, service, interface, and the deploy that puts them online.',
  },
  {
    title: 'Autonomous problem-solving',
    text: 'There are no lectures at 1337. You learn to unblock yourself with man pages, specs and source code.',
  },
  {
    title: 'Team collaboration',
    text: 'Every project is peer-evaluated, and the big ones, like ft_transcendence, ship as a team.',
  },
] as const;

/* ---------- 06 · contact ---------- */

export const ports = [
  {
    port: '25',
    proto: 'smtp',
    service: 'Email',
    label: links.email,
    href: `mailto:${links.email}`,
    copy: links.email,
  },
  { port: '443', proto: 'https', service: 'GitHub', label: `github.com/${links.githubHandle}`, href: links.github },
  {
    port: '443',
    proto: 'https',
    service: 'LinkedIn',
    label: `linkedin.com/${links.linkedinHandle}`,
    href: links.linkedin,
  },
  {
    port: '443',
    proto: 'https',
    service: 'Résumé',
    label: 'zakaria-didah-resume.pdf',
    href: links.resume,
    download: true,
  },
] as const;
