let ctx: AudioContext | null = null;
let musicInterval: number | null = null;

function ensureCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.09, slide?: number) {
  const c = ensureCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime);
  if (slide) {
    osc.frequency.exponentialRampToValueAtTime(slide, c.currentTime + dur);
  }
  gain.gain.setValueAtTime(vol, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + dur);
}

export function playTapSound(muted: boolean) {
  if (muted) return;
  tone(460, 0.1, 'sine', 0.07, 620);
}

export function playCelebrateSound(muted: boolean) {
  if (muted) return;
  tone(523.25, 0.14, 'triangle', 0.1);
  window.setTimeout(() => tone(659.25, 0.14, 'triangle', 0.1), 95);
  window.setTimeout(() => tone(783.99, 0.25, 'triangle', 0.11), 190);
}

export function playCometSound(muted: boolean) {
  if (muted) return;
  tone(640, 0.22, 'sine', 0.09, 980);
}

export function startAmbientMusic(muted: boolean) {
  if (muted || musicInterval !== null) return;
  const notes = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63];
  let idx = 0;
  musicInterval = window.setInterval(() => {
    tone(notes[idx % notes.length], 0.55, 'sine', 0.025);
    idx += 1;
  }, 1600);
}

export function stopAmbientMusic() {
  if (musicInterval !== null) {
    window.clearInterval(musicInterval);
    musicInterval = null;
  }
}

export function speakBuddy(text: string, muted: boolean) {
  if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.02;
    u.pitch = 1.12;
    window.speechSynthesis.speak(u);
  } catch {
    // Ignore unsupported speech synthesis
  }
}

export function stopBuddyVoice() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}
