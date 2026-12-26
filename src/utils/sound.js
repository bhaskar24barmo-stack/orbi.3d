let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration, type = 'sine', volume = 0.12, slideTo = null) {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
  }
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export function playBoostSound(muted) {
  if (muted) return;
  playTone(320, 0.28, 'triangle', 0.14, 780);
}

export function playBubblePopSound(muted) {
  if (muted) return;
  playTone(520, 0.14, 'sine', 0.12, 920);
}

export function playSuccessSound(muted) {
  if (muted) return;
  playTone(523.25, 0.14, 'triangle', 0.14);
  setTimeout(() => playTone(659.25, 0.14, 'triangle', 0.14), 100);
  setTimeout(() => playTone(783.99, 0.28, 'triangle', 0.15), 200);
}

export function playConfusedSound(muted) {
  if (muted) return;
  playTone(340, 0.22, 'sawtooth', 0.06, 220);
}

export function speakOrbi(text, muted) {
  if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1.02;
    utter.pitch = 1.15;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech errors on unsupported browsers
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}
