# Portfolio v5: the orb

No pages, no menu, no footer, no scrollbars. A living orb, a stream of words below it and one glass input at the bottom.
Visitors ask questions and an AI version of me answers in the first person.

Built for `https://zakaria-didah.dev`.

## What's on screen

| Piece        | What it does                                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| The orb      | Three.js icosphere, displaced by simplex noise in a vertex shader, iridescent fresnel surface, aura shell, halo, bloom, RGB split |
| The stage    | The answer streams word by word (fade, unblur, rise); the question docks above it in mono; the previous turn dissolves upward |
| The composer | Floating glass input with rotating prompts that vanish as soon as you type; type anywhere on the page to focus it             |
| Cards        | Ask to _see_ a project, the GitHub, the résumé or contact details and a translucent card floats beside the orb                 |

The orb has four moods, eased into each other:

- **idle**: slow breathing, hue drifting through indigo, cyan, violet and magenta
- **listening** (the field has text): tighter, brighter rim, swells toward the input on every keystroke
- **thinking** (waiting for a reply): fast churn, twisting, chromatic aberration
- **speaking** (streaming): pulses on every word that lands

## Where answers come from

By default a local simulator answers (`src/chat/simulator.ts`): no key, no network, handwritten answers in my voice,
with follow-ups ("tell me more", "show me"). It only says what's in the résumé and the brief.

To use a real model, set the endpoint and rebuild:

```sh
VITE_CHAT_ENDPOINT=/api/chat npm run build
```

`src/chat/transport.ts` then posts the conversation and reads the reply as server-sent events:

```http
POST /api/chat
{ "messages": [{ "role": "user", "content": "How did you build Exatorrent?" }] }

data: {"type":"token","text":"I forked "}
data: {"type":"token","text":"an open-source Go client"}
data: {"type":"card","card":"exatorrent"}
data: [DONE]
```

It also accepts `{"token"}`, `{"delta"}`, OpenAI-style `choices[0].delta.content`, raw text lines and plain
`text/plain` streams. If the endpoint fails before sending anything, the simulator answers instead. Cards are added
from the question when the server doesn't send any.

The system prompt for the server is `SYSTEM_PROMPT` in `src/persona/system-prompt.ts`. Import it on the server; the
browser never sends it. A WebSocket client would be one more `ChatTransport` (`src/chat/types.ts`).

## Editing what I know

- Facts, links and cards: `src/persona/profile.ts` (the system prompt is generated from it)
- The simulator's answers and topics: `src/chat/simulator.ts`
- Rotating prompts in the input: `src/ui/Composer.tsx`
- The greeting: `GREETING` in `src/chat/simulator.ts`

## Develop

```sh
npm install
npm run dev       # http://localhost:5173
npm run check     # type-check
npm run build     # static site in dist/
npm run preview   # serve dist/
```

Three.js loads in its own chunk after the text, so the greeting and the input never wait for WebGL.

## Accessibility and motion

- The input has a label; finished answers are announced through a polite live region; the dissolving turn is hidden from
  assistive tech
- `prefers-reduced-motion`: words, cards and turns only fade, the grain stops; the orb runs at a fifth of its speed,
  no longer leans toward the input or follows the pointer, and keeps its swirl and colour split faint
- No WebGL: a layered-gradient CSS orb takes over, with the same four moods
- Narrow screens: the orb shrinks once a question is asked, cards sit under the answer; on touch devices the keyboard
  drops after sending
- Escape stops an answer or clears the field

## Assets

- `public/og.png`: the greeting at 1200 × 630
- `public/zakaria-didah-resume.pdf`: the résumé the card links to
