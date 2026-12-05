// Shared Web Audio helpers for the mic meter and reply playback.

let ctx = null;

export function audioContext() {
  if (!ctx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

let buffer = new Float32Array(2048);

/** Loudness of an analyser's current frame, mapped to 0..1 for visuals. */
export function meter(analyser) {
  const n = analyser.fftSize;
  if (buffer.length < n) buffer = new Float32Array(n);
  const data = buffer.subarray(0, n);
  analyser.getFloatTimeDomainData(data);
  let sum = 0;
  for (let i = 0; i < n; i++) sum += data[i] * data[i];
  const rms = Math.sqrt(sum / n);
  // A small gate keeps room noise from making the orb twitch.
  return Math.min(1, Math.max(0, rms - 0.012) * 6) ** 0.75;
}
