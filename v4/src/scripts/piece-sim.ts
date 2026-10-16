/**
 * A toy BitTorrent swarm feeding a video player.
 *
 *  - stock:   rarest-first piece selection (the default for swarm health)
 *  - patched: sequential prioritisation from the playhead, the Exatorrent extension
 *
 * Both modes share a seed, so piece durations and rarity are identical and the
 * comparison is fair. Times are in milliseconds of simulated time.
 */

export type Mode = 'stock' | 'patched';
export type Playback = 'buffering' | 'playing' | 'complete';

export const PIECES = 64;
export const PIECE_BYTES = 4 * 1024 * 1024;
export const TOTAL_BYTES = PIECES * PIECE_BYTES;
export const PIECE_SECONDS = 30; // seconds of video per piece: 64 pieces = 32 minutes

const SLOTS = 4; // concurrent piece downloads
const PLAY_MS_PER_PIECE = 340; // simulated playback speed
const STARTUP_PIECES = 2; // pieces needed under the playhead before playing

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class PieceSim {
  readonly mode: Mode;
  readonly have: boolean[] = new Array(PIECES).fill(false);
  readonly busy = new Map<number, number>(); // piece -> ms left
  private readonly cost: number[];
  private readonly rarity: number[];
  private readonly rand: () => number;

  pos = 0; // playhead, in pieces (fractional)
  state: Playback = 'buffering';
  elapsed = 0;
  firstFrame: number | null = null;
  stalls = 0;
  rebuffer = 0; // ms frozen after the first frame, seeks excluded
  private stalled = false;

  constructor(mode: Mode, seed: number) {
    this.mode = mode;
    const r = mulberry32(seed);
    // swarm throughput sits just above the playback bitrate, where piece order decides everything
    this.cost = Array.from({ length: PIECES }, () => 700 + r() * 720);
    this.rarity = Array.from({ length: PIECES }, () => 1 + Math.floor(r() * 9));
    this.rand = mulberry32(seed * 7919 + 13);
  }

  get current() {
    return Math.min(Math.floor(this.pos), PIECES - 1);
  }

  get bufferAhead() {
    let n = 0;
    for (let i = this.current + 1; i < PIECES && this.have[i]; i++) n++;
    return n;
  }

  get done() {
    return this.state === 'complete';
  }

  private ready(i: number) {
    return i >= PIECES || this.have[i];
  }

  /** Next piece to request, or -1 when nothing is left to fetch. */
  private pick(): number {
    const free = (i: number) => !this.have[i] && !this.busy.has(i);

    if (this.mode === 'patched') {
      for (let i = this.current; i < PIECES; i++) if (free(i)) return i;
      for (let i = 0; i < this.current; i++) if (free(i)) return i;
      return -1;
    }

    let best = -1;
    let bestScore = Infinity;
    for (let i = 0; i < PIECES; i++) {
      if (!free(i)) continue;
      const score = this.rarity[i] + this.rand() * 0.5; // ties broken randomly
      if (score < bestScore) {
        bestScore = score;
        best = i;
      }
    }
    return best;
  }

  seek(piece: number) {
    if (this.done) return;
    this.pos = Math.max(0, Math.min(PIECES - 1, piece));
    this.stalled = false; // waiting after a seek is not a stall
    if (this.state === 'playing' && !this.canPlay()) this.state = 'buffering';
  }

  private canPlay() {
    for (let k = 0; k < STARTUP_PIECES; k++) if (!this.ready(this.current + k)) return false;
    return true;
  }

  step(dt: number) {
    if (this.done) return;
    this.elapsed += dt;

    // downloads in flight
    for (const [piece, left] of this.busy) {
      const next = left - dt;
      if (next <= 0) {
        this.busy.delete(piece);
        this.have[piece] = true;
      } else this.busy.set(piece, next);
    }

    // keep every slot busy
    while (this.busy.size < SLOTS) {
      const piece = this.pick();
      if (piece < 0) break;
      this.busy.set(piece, this.cost[piece]);
    }

    // the player
    if (this.state === 'buffering') {
      if (this.stalled) this.rebuffer += dt;
      if (this.canPlay()) {
        this.state = 'playing';
        this.stalled = false;
        this.firstFrame ??= this.elapsed;
      }
      return;
    }

    this.pos += dt / PLAY_MS_PER_PIECE;
    if (this.pos >= PIECES) {
      this.pos = PIECES;
      this.state = 'complete';
      return;
    }
    if (!this.have[this.current]) {
      this.pos = this.current;
      this.state = 'buffering';
      this.stalled = true;
      this.stalls++;
    }
  }
}

export function clock(pieces: number) {
  const s = Math.round(pieces * PIECE_SECONDS);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
