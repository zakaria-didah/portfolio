/**
 * The local stand-in for a model: matches the question to a topic and streams an answer
 * written in my voice. Works offline, needs no key, and never invents facts.
 * Wrap a project name in *asterisks* to have it rendered as a highlight.
 */
import type { CardId } from '../persona/profile';
import { links } from '../persona/profile';
import type { ChatEvent, ChatMessage, ChatTransport } from './types';

interface Topic {
  id: string;
  match: RegExp[];
  say: string[];
  more?: string[];
  card?: CardId;
  /** Show the card even when nobody asked to "see" anything. */
  always?: boolean;
}

const EMAIL = links.email;

/** Ordered most specific first: ties go to the earlier topic. */
const topics: Topic[] = [
  {
    id: 'exatorrent',
    card: 'exatorrent',
    match: [/exa ?torrent/, /torrent/, /stream(s|ing)? (video|while)/, /piece/],
    say: [
      "*Exatorrent* started as an open-source Go torrent client, and I forked it to make one thing work: press play before the download finishes. I patched the engine to fetch pieces in playback order, then wrote byte-range handlers so an HTML5 player can stream a file that's still arriving. The Go backend and Svelte client ship as multi-stage Docker images on AWS EC2 and Oracle Cloud.",
    ],
    more: [
      'Torrent clients usually grab the rarest pieces first. Great for the swarm, useless for a video player. Sequential prioritisation flips that around the playhead, and the range handlers serve the player whatever bytes exist so far, so buffering stays short. It runs live at exatorrent.zakaria-didah.dev.',
      "The fork is public at github.com/zakaria-didah/exatorrent. Ask me to show it and I'll put the links next to the orb.",
    ],
  },
  {
    id: 'mediflow',
    card: 'mediflow',
    match: [/medi ?flow/, /medical|doctor|clinic|patient|health/, /speech to text|\bstt\b|transcri/],
    say: [
      '*MediFlow* turns a doctor-patient consultation into structured medical notes. Audio streams through a speech-to-text pipeline, a NestJS and Prisma backend guards the records with JWT auth and strict role-based access, and Socket.io keeps every screen in sync. React 18 on the front, all of it in one TypeScript monorepo.',
    ],
    more: [
      "With patient data, access control is the actual feature, so the RBAC and JWT checks live in the backend, never just in the UI. On the client, React Query caching cut most of the redundant fetching. It's live at mediflow.zakaria-didah.dev if you want to poke at it.",
    ],
  },
  {
    id: 'regwatch',
    card: 'regwatch',
    match: [/reg ?watch/, /regulat|compliance|gazette|legal|statut/, /\bocp\b/],
    say: [
      '*RegWatch* is a regulatory-intelligence pipeline I built for OCP. It scrapes government portals and legal gazettes, isolates what actually changed, and has LLM agents flag statutory amendments against product taxonomies. Every alert cites its source text, and the uncertain ones go to a human first.',
    ],
    more: [
      "Two rules shaped it: no alert without a citation, and no expert reads the same change twice. So delta extraction runs before any model sees the text, uncertainty scoring routes edge cases to people, and deduplication cleans up the output. The code is private, but I'm happy to walk through the architecture.",
    ],
  },
  {
    id: 'taalime',
    card: 'taalime',
    match: [/taa?lim/, /(education(al)?|learning) (platform|app)/],
    say: [
      "*Taalime* is an AI-powered learning platform I'm building, with PyTorch models on the learning side. It's private and still taking shape, so it's the one I'd rather demo than describe.",
    ],
    more: ["Honestly, it's early. If you want depth today, ask me about *MediFlow*, *Exatorrent* or *RegWatch*: those have shipped."],
  },
  {
    id: 'transcendence',
    card: 'core',
    match: [/transcendence/, /\bpong\b/, /oauth|2fa|two factor/],
    say: [
      "*ft_transcendence* is the final project of the 1337 core: a full-stack real-time platform with a live chat engine, presence tracking, OAuth 2.0 sign-in and two-factor auth. It's also the first big one you build as a team, which teaches you more about merge conflicts than any lecture could.",
    ],
  },
  {
    id: 'core',
    card: 'core',
    match: [/minishell|philo|push ?swap|so ?long|cpp ?0\d|libft/, /\bcore\b|curriculum|from scratch/, /projects? at 1337|1337 projects?/],
    say: [
      'The 1337 core is C and C++ with most of the standard library off the table. I wrote *minishell*, a Bash-like shell with pipes, redirections and signals; *philo*, the dining philosophers on pthreads without a single data race; *push_swap*, sorting under a strict move budget; and *so_long*, a small game on MiniLibX. Then the C++ modules, up to an RPN evaluator and Ford-Johnson sort in *cpp09*.',
    ],
    more: [
      'Minishell taught me the most. Fork, execve, pipe and dup2 look simple until a heredoc sits inside a pipeline and someone hits Ctrl-C. The code is public on github.com/zakaria-didah.',
    ],
  },
  {
    id: 'resume',
    card: 'resume',
    always: true,
    match: [/resume|\bcv\b|curriculum vitae/],
    say: ["Here it is: one page, projects first. RegWatch, MediFlow and Exatorrent are on it, plus the stack and 1337."],
  },
  {
    id: 'github',
    card: 'github',
    always: true,
    match: [/github|\brepos?\b|repositor|source code|open source/],
    say: [
      "I'm zakaria-didah on GitHub. The 1337 work is public: minishell, philo, push_swap, so_long and the C++ modules, plus my Exatorrent fork. RegWatch and Taalime stay private.",
    ],
  },
  {
    id: 'contact',
    card: 'contact',
    always: true,
    match: [/contact|e ?mail|reach|linkedin|get in touch/, /hire|hiring|recruit|job|intern|opportunit|work with|work together|available/],
    say: [
      `The real me reads ${EMAIL}, and I'm on LinkedIn as zakaria-didah. If you're hiring, or building something that needs someone comfortable from the syscall to the deploy, write to me.`,
    ],
  },
  {
    id: 'identity',
    match: [/are you (real|human|an? ai|a bot|a robot|actually)|is this (real|an? ai|a bot)/, /\bclone\b|chat ?bot/],
    say: [`Half of me. The words are mine, the orb is a shader, and the answers come from my own notes. For anything that matters, the real Zakaria reads ${EMAIL}.`],
  },
  {
    id: 'site',
    match: [/this (site|page|website|portfolio|orb)|the orb/, /shader|three ?js|webgl/, /how (is|was) (this|it) (built|made)/],
    say: [
      'No pages, no menu, just this. The orb is a Three.js sphere displaced by simplex noise in a vertex shader, lit with a fresnel rim and pushed through bloom and a chromatic-aberration pass. It breathes when idle, leans in when you type, swirls while I think and pulses with every word I say.',
    ],
  },
  {
    id: 'ai',
    match: [/\bai\b|\bml\b|machine learning|deep learning/, /llm|ollama|llama|gguf|quantiz|inference/, /langgraph|agents?\b|pytorch|\bmodels?\b/],
    say: [
      "I like models I can run myself. I serve quantized GGUF models through Ollama and llama.cpp, including splitting inference across machines with llama.cpp's RPC backend. On top of that: LangGraph for agent workflows, PyTorch when something needs training, and streaming speech-to-text when the input is a person talking.",
    ],
    more: [
      "In shipped work it shows up in *RegWatch*, where agents flag legal amendments but every alert has to cite its source, and in *MediFlow*'s speech-to-text pipeline. The pattern I trust: models propose, citations and people verify.",
    ],
  },
  {
    id: 'systems',
    match: [/\bc\b|cpp|\bc\d\d\b/, /low level|systems?|posix|syscall|kernel|assembly|x86|pointer|memory|thread|mutex/],
    say: [
      "That's home turf. At 1337 I wrote a shell, a dining-philosophers simulation on pthreads and a small game in C, mostly without the standard library. In C++ I went from C++98 in the curriculum to C++20 on my own, and I like reading the x86-64 the compiler emits to see what my abstractions actually cost.",
    ],
    more: [
      'POSIX is where it clicks for me: fork, execve, pipes, signals, mutexes. Once you have chased a race in philo with nothing but timestamps and patience, high-level concurrency bugs feel polite.',
    ],
  },
  {
    id: 'go',
    match: [/\bgo\b|golang|goroutine|concurren/],
    say: [
      "Go is what I reach for when the problem is lots of connections at once. My deepest Go work is *Exatorrent*: patching a torrent engine's piece picker and writing HTTP byte-range handlers so video plays while it downloads.",
    ],
  },
  {
    id: 'fullstack',
    match: [/full ?stack|back ?end|front ?end/, /nest ?js|react|svelte|prisma|typescript|\bts\b|monorepo|\bapis?\b|database|sql|postgres/],
    say: [
      'For product work I live in TypeScript monorepos: NestJS and Prisma on the server, React 18 with React Query on the client, Socket.io when things need to be live. *MediFlow* is the full example. Svelte when the frontend should stay tiny, Go when the backend needs concurrency.',
    ],
  },
  {
    id: 'devops',
    match: [/docker|deploy|devops|caddy|cloudflare|\baws\b|oracle|cloud|ci ?cd|infra|server|linux|ubuntu/],
    say: [
      "Docker for everything, multi-stage builds to keep images lean, Caddy in front for TLS, and Cloudflare Tunnels when I'd rather not open a port. I've deployed to AWS EC2 and Oracle Cloud VMs, and Linux is where I'm most at home.",
    ],
  },
  {
    id: 'security',
    match: [/secur|cyber|certif|\bjwt\b|\bauth|rbac|permission/],
    say: [
      "I hold the Google Cybersecurity Professional Certificate, and it shows up in the work: JWT and role-based access in *MediFlow*, OAuth 2.0 and 2FA in *ft_transcendence*. I'd rather design the permission model first than bolt it on after the demo.",
    ],
  },
  {
    id: 'school',
    match: [/1337|\b42\b|school|stud(y|ying|ent)|educat|universit|um6p|ben ?guerir|peer/],
    say: [
      '*1337* is the Moroccan campus of the 42 Network, backed by UM6P. There are no teachers and no lectures: you get a spec, you build it, and other students grade it line by line. It taught me to unblock myself with man pages and source code, and to defend every design decision out loud.',
    ],
  },
  {
    id: 'projects',
    match: [/projects?|portfolio|what (have|did) you (built|build|made|make|ship)|your work/],
    say: [
      "The ones I'd show first: *RegWatch*, a regulatory-intelligence pipeline for OCP; *MediFlow*, consultation audio to medical notes; *Exatorrent*, a torrent client that streams while it downloads; and *Taalime*, an AI learning platform in progress. Underneath them, the 1337 core in C and C++. Pick one.",
    ],
  },
  {
    id: 'stack',
    match: [/stack|tech|tools?\b|languages?|skills?|what do you (use|know|work with)|toolbox/],
    say: [
      'Three layers, roughly. Systems: C, C++, POSIX, Linux, Docker and Caddy. Product: TypeScript monorepos with NestJS, React and Prisma, Go when concurrency matters, Svelte when the frontend should stay light. AI: Python and PyTorch, speech-to-text pipelines, LangGraph agents and quantized models running locally on Ollama and llama.cpp.',
    ],
    more: [
      "If I had to name one strength, it's moving between those layers without losing the thread: debug the API, then the container it runs in, then the syscall it's stuck on.",
    ],
  },
  {
    id: 'strengths',
    match: [/why (should|would) (we|i|anyone) hire|strength|good at|best at|stand out|what makes you|superpower/],
    say: [
      "I own things end to end: schema, service, interface, and the deploy that puts them online. 1337 trained me to learn without being taught and to explain my choices to peers who are trying to break them. And I'm comfortable a few layers below where most web developers stop.",
    ],
  },
  {
    id: 'weakness',
    match: [/weakness|bad at|worst|struggle/],
    say: ["I'll rewrite a function three times to shave a syscall nobody asked me to shave. I'm learning to ship first and tune second, and the commit history says I'm improving."],
  },
  {
    id: 'location',
    match: [/where (are you|do you live|are you based|are you from)|location|morocco|safi|time ?zone/],
    say: ["I'm based in Safi, Morocco, and 1337's campus is in Ben Guerir. Same timezone as Casablanca."],
  },
  {
    id: 'fun',
    match: [/hobb|for fun|free time|outside (of )?(work|code|coding)|weekend/],
    say: [
      "Honestly? More code, just with fewer rules: running local models, poking at Linux internals, reading other people's source to see how they solved it. The orb you're looking at started as one of those evenings.",
    ],
  },
  {
    id: 'intro',
    match: [/who (are|r) (you|u)|who is zakaria|about (you|yourself)|introduce|what do you do|tell me about/],
    say: [
      "I'm Zakaria Didah, a software engineer in training at *1337*, the 42 Network school in Morocco. I like working the whole way down: from C and syscalls, through Go and TypeScript services, up to local LLM pipelines. Ask me about a project, my stack, or what I'd build for you.",
    ],
  },
  {
    id: 'greeting',
    match: [/^(hi|hey|hello|yo|hola|salam|salut|bonjour|sup|good (morning|afternoon|evening))\b/],
    say: [
      "Hey. Ask me what I build, what I'm learning, or what I'd break first in your codebase.",
      'Salam. Projects, stack, 1337, or how this orb works: your call.',
    ],
  },
  {
    id: 'thanks',
    match: [/thank|thx|cheers|appreciate/],
    say: [`Anytime. If you want to keep talking to the real me: ${EMAIL}.`],
  },
  {
    id: 'bye',
    match: [/^(bye|goodbye|see (you|ya)|later|ciao)\b/],
    say: ["Take care. The orb will keep breathing while you're gone."],
  },
];

const fallbacks = [
  `That's outside what this version of me knows. Try my stack, a project like *MediFlow* or *Exatorrent*, or how 1337 works. Or ask the real me: ${EMAIL}.`,
  "I don't have a good answer to that one, and I'd rather not make one up. Ask me about my projects, my stack or my time at 1337.",
  `Good question for the real me, at ${EMAIL}. This version knows my projects, my stack and 1337 inside out.`,
];

const SHOW = /\b(show|see|open|links?|demo|live|url|visit|look|preview|try it|where can i)\b/;
const FOLLOW_UP = /^(more|tell me more|go on|continue|elaborate|and|details?|go deeper|keep going|why|how|how so|like what|for example|example|really)$/;
const REFERS = /\b(it|that|this one|that one|this project|that project)\b/;

export const GREETING =
  "I'm Zakaria, or the version of me that lives in this orb. I build from the syscall up: C and C++ at *1337*, Go and TypeScript services, local LLM pipelines. Ask me anything.";

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/c\+\+/g, 'cpp')
    .replace(/[^a-z0-9\s']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function bestTopic(q: string): Topic | null {
  let best: Topic | null = null;
  let bestScore = 0;
  for (const topic of topics) {
    const score = topic.match.reduce((n, re) => n + (re.test(q) ? 1 : 0), 0);
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }
  return best;
}

/** Which card a question asks for, if any. Also used to add cards to a real model's replies. */
export function cardFor(question: string): CardId | null {
  const q = normalize(question);
  const topic = bestTopic(q);
  if (!topic?.card) return null;
  return topic.always || SHOW.test(q) ? topic.card : null;
}

interface Reply {
  text: string;
  card: CardId | null;
}

function createBrain() {
  const said = new Map<string, number>();
  let last: Topic | null = null;
  let fallback = 0;

  /** Rotate through a topic's answers so asking twice doesn't repeat word for word. */
  const pick = (key: string, options: string[]) => {
    const n = said.get(key) ?? 0;
    said.set(key, n + 1);
    return options[n % options.length];
  };

  return (question: string): Reply => {
    const q = normalize(question);
    const asksToSee = SHOW.test(q);
    const found = bestTopic(q);

    // "show me" or "tell me more" about whatever we were just talking about
    if (!found && last && (FOLLOW_UP.test(q) || REFERS.test(q) || asksToSee)) {
      if (asksToSee && last.card) return { text: 'Here you go.', card: last.card };
      if (last.more) return { text: pick(`${last.id}:more`, last.more), card: null };
    }

    if (!found) {
      return { text: fallbacks[fallback++ % fallbacks.length], card: null };
    }

    const again = found === last && found.more;
    last = found;
    const text = again ? pick(`${found.id}:more`, found.more!) : pick(found.id, found.say);
    const card = found.card && (found.always || asksToSee) ? found.card : null;
    return { text, card };
  };
}

export function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}

const between = (min: number, max: number) => min + Math.random() * (max - min);

/** Emit text the way a model's stream arrives: a few words per chunk, slightly irregular. */
export async function* chunked(text: string, signal: AbortSignal, card: CardId | null = null): AsyncGenerator<ChatEvent> {
  const words = text.split(' ');
  let i = 0;
  let cardSent = !card;
  while (i < words.length) {
    const size = 1 + Math.floor(Math.random() * 3);
    const chunk = words.slice(i, i + size);
    i += size;
    yield { type: 'token', text: chunk.join(' ') + (i < words.length ? ' ' : '') };
    // the card materialises once the first sentence has landed
    if (!cardSent && /[.!?:]$/.test(chunk[chunk.length - 1])) {
      cardSent = true;
      yield { type: 'card', card: card! };
    }
    await sleep(between(20, 70), signal);
  }
  if (!cardSent) yield { type: 'card', card: card! };
}

export function createSimulator(): ChatTransport {
  const think = createBrain();
  return {
    async *stream(messages: ChatMessage[], signal: AbortSignal) {
      const question = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';
      const reply = think(question);
      // a beat to think, a little longer for longer questions
      await sleep(between(550, 950) + Math.min(question.length * 6, 500), signal);
      yield* chunked(reply.text, signal, reply.card);
    },
  };
}
