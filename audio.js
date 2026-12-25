let audioCtx = null;
let cachedKoVoice = null;
let pendingKoTimer = null;
let activeKoUtter = null;

function refreshKoreanVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;
  cachedKoVoice =
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ko') && v.localService) ||
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ko')) ||
    null;
  return cachedKoVoice;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshKoreanVoice();
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', refreshKoreanVoice);
  }
}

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

export function getAudioContext() {
  return ensureAudioContext();
}

export function unlockAudio() {
  const ctx = ensureAudioContext();
  if (ctx) {
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // Ignore buffer unlock errors
    }
  }
  refreshKoreanVoice();
}

function scheduleTone(ctx, freq, startOffset, duration, type = 'sine', peakGain = 0.16) {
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

function playTone(freq, startOffset, duration, type = 'sine', peakGain = 0.16) {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().then(() => scheduleTone(ctx, freq, startOffset, duration, type, peakGain)).catch(() => {});
  } else {
    scheduleTone(ctx, freq, startOffset, duration, type, peakGain);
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

export function playBossHit(combo = 1, enabled = true) {
  if (!enabled) return;
  const boost = Math.min(Math.max(combo - 1, 0), 6) * 32;
  playTone(360 + boost, 0, 0.09, 'triangle', 0.16);
  playTone(620 + boost, 0.05, 0.12, 'triangle', 0.18);
  playTone(920 + boost, 0.1, 0.2, 'sine', 0.16);
  if (combo >= 3) {
    playTone(1240 + boost, 0.14, 0.22, 'sine', 0.12);
  }
}

// Catchy pentatonic kids' melody across 9 verses (4 beats per verse)
const MELODY_PHRASES = [
  [523.25, 659.25, 783.99, 659.25], // C5 E5 G5 E5
  [587.33, 659.25, 783.99, 880.0],  // D5 E5 G5 A5
  [880.0,  783.99, 659.25, 523.25], // A5 G5 E5 C5
  [587.33, 659.25, 587.33, 523.25]  // D5 E5 D5 C5
];

export function playSongBeat(beatIndex, verseIndex = 0, enabled = true) {
  if (!enabled) return;
  const phrase = MELODY_PHRASES[verseIndex % MELODY_PHRASES.length];
  const note = phrase[beatIndex % 4];

  if (beatIndex === 0) {
    // Downbeat bass + warm chord + bright melody
    playTone(130.81, 0, 0.2, 'triangle', 0.18);
    playTone(note * 0.5, 0, 0.22, 'sine', 0.12);
    playTone(note, 0, 0.26, 'triangle', 0.22);
  } else if (beatIndex === 1) {
    // Light rhythm woodblock + melody
    playTone(920, 0, 0.05, 'triangle', 0.08);
    playTone(note, 0, 0.22, 'triangle', 0.2);
  } else if (beatIndex === 2) {
    // Emphasized answer beat + octave sparkle
    playTone(196.0, 0, 0.2, 'triangle', 0.16);
    playTone(note, 0, 0.28, 'triangle', 0.24);
    playTone(note * 2, 0.04, 0.18, 'sine', 0.09);
  } else {
    // Light upbeat transition
    playTone(note * 0.5, 0, 0.12, 'sine', 0.1);
  }
}

export function playMagicSparkle(enabled = true) {
  if (!enabled) return;
  const notes = [659.25, 783.99, 987.77, 1318.5];
  notes.forEach((n, idx) => {
    playTone(n, idx * 0.05, 0.16, 'sine', 0.11);
  });
}

export function stopKoreanSpeech() {
  if (pendingKoTimer) {
    clearTimeout(pendingKoTimer);
    pendingKoTimer = null;
  }
  activeKoUtter = null;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore cancel errors
  }
}

export function speakKorean(text, enabled = true, opts = {}) {
  if (!enabled) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const synth = window.speechSynthesis;
    const { rate = 1.0, pitch = 1.05, interrupt = true } = opts;

    if (pendingKoTimer) {
      clearTimeout(pendingKoTimer);
      pendingKoTimer = null;
    }

    const doSpeak = () => {
      pendingKoTimer = null;
      try {
        if (synth.paused) synth.resume();
        const utter = new SpeechSynthesisUtterance(text);
        const koVoice = refreshKoreanVoice();
        if (koVoice) utter.voice = koVoice;
        utter.lang = 'ko-KR';
        utter.rate = rate;
        utter.pitch = pitch;
        utter.volume = 1.0;
        activeKoUtter = utter;
        const clearRef = () => {
          if (activeKoUtter === utter) activeKoUtter = null;
        };
        utter.onend = clearRef;
        utter.onerror = clearRef;
        synth.speak(utter);
      } catch {
        // Ignore TTS failures
      }
    };

    if (interrupt && (synth.speaking || synth.pending)) {
      synth.cancel();
      // Delay slightly so Chromium does not drop the new utterance after cancel()
      pendingKoTimer = setTimeout(doSpeak, 35);
    } else {
      doSpeak();
    }
  } catch {
    // Ignore TTS failures
  }
}

export function playSnip(enabled = true) {
  if (!enabled) return;
  playTone(1400, 0, 0.045, 'square', 0.06);
  playTone(900, 0.028, 0.045, 'triangle', 0.08);
}

export function playBubble(enabled = true) {
  if (!enabled) return;
  const jitter = (Math.random() - 0.5) * 120;
  playTone(420 + jitter, 0, 0.065, 'sine', 0.09);
  playTone(780 + jitter, 0.035, 0.075, 'sine', 0.08);
}

export function playSpray(enabled = true) {
  if (!enabled) return;
  playTone(620, 0, 0.07, 'sine', 0.05);
  playTone(860, 0.03, 0.08, 'triangle', 0.045);
}

export function playShutter(enabled = true) {
  if (!enabled) return;
  playTone(1100, 0, 0.05, 'square', 0.08);
  playTone(680, 0.04, 0.06, 'triangle', 0.09);
  playTone(1320, 0.11, 0.22, 'sine', 0.12);
}
