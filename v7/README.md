# v7: two modes

Visitors first choose how to meet me. **AI mode** is one continuous conversation with an AI version of me that answers with text, photos and project cards, by typing or by voice. **Classic mode** is the traditional portfolio, which is a placeholder for now.

The screen splits into two materials. The AI side is night, lit only by the orb. The Classic side is glaze: the white and cobalt of Safi pottery. Picking a side springs it open to fill the screen, and the orb flies with you into the chat.

Plain HTML, CSS and ES modules. No build step and no dependencies. The springs are hand-written (Apple's damping and response model) instead of using Framer Motion.

## Run it

Modules don't load from `file://`, so serve the folder:

```bash
python3 -m http.server 4319 --directory v7
```

Then open http://localhost:4319. Voice input needs `localhost` or https.

## Routes

| URL | View |
| --- | --- |
| `#/` | Entry: choose a mode. Return visitors skip it and land in their last mode. |
| `#/ai` | AI mode |
| `#/classic` | Classic mode (placeholder) |

The name in the top bar always leads back to the entry screen. The switch in the corner changes mode.

## Component structure

```
index.html            The shell: top bar, three views, the orb, the photo viewer
css/
  base.css            Tokens, top bar, mode switch, view layers, the orb element
  entry.css           The split entry screen
  ai.css              Chat, composer, media blocks, photo viewer
  classic.css         Classic placeholder
js/
  main.js             Boot and routing; runs each view's enter/leave
  switch.js           The AI / Classic switch (spring thumb)
  lib/spring.js       Spring physics and the shared animation clock
  orb/orb.js          The one orb: docks between slots, state, audio level
  orb/renderer.js     WebGL shader that draws it (CSS fallback without WebGL)
  views/entry.js      Entry screen: hover lean, choose, return path
  views/ai.js         The conversation: send, stream, scroll, voice, restore
  chat/render.js      Messages and blocks: gallery, cards, facts, links
  chat/composer.js    Text field, mic, send, live waveform
  chat/lightbox.js    Full-screen photo viewer that grows out of the thumbnail
  voice/listen.js     Mic input: Web Speech API, or recording for a backend
  voice/speak.js      Spoken replies: backend audio, or the browser's voice
  voice/audio.js      Shared Web Audio context and level meter
  api/client.js       The backend contract (see below)
  api/mock.js         Scripted replies that stream like the real thing
  data/persona.js     Mock knowledge: facts, answers, media
media/                Placeholder photos (swap in real ones)
```

**The orb.** There is exactly one orb element. It sits in a fixed layer and flies between `[data-orb-slot]` placeholders: `entry`, `hero` (empty chat), `dock` (top bar, once the chat starts) and `mini` (inside the switch, in Classic mode). Each move starts from wherever the orb is on screen, so moves can be interrupted. Its states are `idle`, `listening`, `thinking` and `speaking`, and each has its own colors and energy. The live audio level makes its edge ripple and its glow swell.

**The chat.** There is one conversation per visit, kept in `sessionStorage` so a reload doesn't lose it. Start over clears it. While a reply streams, the view follows it but never scrolls your question off the top.

## Wiring the real backend

Set `config.chatUrl` in `js/api/client.js`. The chat sends:

```json
POST /api/chat
{ "messages": [ { "role": "user", "content": "Tell me about NullHat" } ] }
```

It expects newline-delimited JSON back, with one event per line:

```json
{"type":"status","text":"Finding photos from NullHat"}
{"type":"text","delta":"NullHat was a hacking event "}
{"type":"block","block":{"type":"gallery","title":"NullHat, November 2025","items":[{"src":"media/nullhat-1.jpg","w":1600,"h":1000,"alt":"…","caption":"…"}]}}
{"type":"audio","url":"/tts/reply-123.mp3"}
{"type":"suggestions","items":["Tell me about the Hack The Box hackathon"]}
{"type":"done"}
```

Block types are `gallery`, `cards` (projects and events), `facts` and `links`. `js/data/persona.js` shows every field. Text is always rendered as text, and links and image URLs must be http(s), mailto or same-site.

**Voice.** Chrome, Edge and Safari transcribe in the browser. Elsewhere the mic records a clip and posts it to `config.transcribeUrl`, which should return `{"text": "…"}`. Until that is set, those browsers show a message asking visitors to type. Replies are read by the browser's own voice unless the backend sends an `audio` URL, for example a clone of my real voice. In that case the orb meters the real waveform.

## Common edits

**Real photos.** Put them in `media/`. Then update `src`, `w` and `h` in `js/data/persona.js`; the photo viewer needs the true size to lay out before the image loads.

**Answers.** Edit `answers` in `js/data/persona.js`. `intents` decides which answer a question gets: `names` count three times as much as `words`.

**Starter questions.** These are `starters` in the same file.

**Voice.** Set `PREFERRED_VOICE` in `js/voice/speak.js` to a name from `speechSynthesis.getVoices()`.

The phone number from the résumé is intentionally left off the site.
