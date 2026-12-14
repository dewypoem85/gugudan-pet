let audioCtx = null;

function ensureAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockAudio() {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.01);
  } catch {
    // Ignore unlock errors
  }
}

function playTone(freq, startOffset, duration, type = 'sine', peakGain = 0.14) {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors
  }
}

export function playTap(enabled = true) {
  if (!enabled) return;
  playTone(540, 0, 0.06, 'triangle', 0.09);
}

export function playCorrect(combo = 1, enabled = true) {
  if (!enabled) return;
  const boost = Math.min(combo - 1, 6) * 25;
  playTone(523.25 + boost, 0, 0.14, 'triangle', 0.14);
  playTone(659.25 + boost, 0.08, 0.18, 'triangle', 0.15);
  playTone(783.99 + boost, 0.16, 0.24, 'sine', 0.14);
}

export function playWrong(enabled = true) {
  if (!enabled) return;
  // Gentle, friendly soft double-tone
  playTone(330, 0, 0.16, 'sine', 0.11);
  playTone(277.18, 0.14, 0.22, 'sine', 0.11);
}

export function playFanfare(enabled = true) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, idx * 0.11, idx === notes.length - 1 ? 0.45 : 0.18, 'triangle', 0.16);
  });
}

export function playChestTap(step = 1, enabled = true) {
  if (!enabled) return;
  const freqs = [440, 587.33, 783.99];
  const freq = freqs[Math.min(Math.max(step - 1, 0), freqs.length - 1)];
  playTone(freq, 0, 0.11, 'triangle', 0.15);
}

export function playFever(enabled = true) {
  if (!enabled) return;
  const notes = [587.33, 739.99, 880, 1174.66];
  notes.forEach((n, idx) => {
    playTone(n, idx * 0.06, 0.18, 'sine', 0.14);
  });
}

export function playHeart(enabled = true) {
  if (!enabled) return;
  playTone(659.25, 0, 0.12, 'sine', 0.12);
  playTone(880, 0.09, 0.18, 'sine', 0.13);
}

export function speakKorean(text, enabled = true) {
  if (!enabled) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ko-KR';
    utter.rate = 0.95;
    utter.pitch = 1.1;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore TTS failures
  }
}
