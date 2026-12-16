export const PIANO_KEYS = [
  { idx: 0, note: 'C4', label: '도', freq: 261.63, color: '#FF6B6B', dark: '#DC2626' },
  { idx: 1, note: 'D4', label: '레', freq: 293.66, color: '#FF9F43', dark: '#D97706' },
  { idx: 2, note: 'E4', label: '미', freq: 329.63, color: '#FACC15', dark: '#CA8A04' },
  { idx: 3, note: 'F4', label: '파', freq: 349.23, color: '#4ADE80', dark: '#16A34A' },
  { idx: 4, note: 'G4', label: '솔', freq: 392.0,  color: '#38BDF8', dark: '#0284C7' },
  { idx: 5, note: 'A4', label: '라', freq: 440.0,  color: '#6366F1', dark: '#4338CA' },
  { idx: 6, note: 'B4', label: '시', freq: 493.88, color: '#A855F7', dark: '#7E22CE' },
  { idx: 7, note: 'C5', label: '도+', freq: 523.25, color: '#EC4899', dark: '#BE185D' }
];

export const PIANO_SONGS = [
  {
    id: 'star',
    title: '⭐ 작은 별',
    notes: [
      { k: 0, l: '반' }, { k: 0, l: '짝' }, { k: 4, l: '반' }, { k: 4, l: '짝' },
      { k: 5, l: '작' }, { k: 5, l: '은' }, { k: 4, l: '별~' },
      { k: 3, l: '아' }, { k: 3, l: '름' }, { k: 2, l: '답' }, { k: 2, l: '게' },
      { k: 1, l: '비' }, { k: 1, l: '치' }, { k: 0, l: '네~' }
    ]
  },
  {
    id: 'butterfly',
    title: '🦋 나비야',
    notes: [
      { k: 4, l: '나' }, { k: 2, l: '비' }, { k: 2, l: '야~' },
      { k: 3, l: '나' }, { k: 1, l: '비' }, { k: 1, l: '야~' },
      { k: 0, l: '이' }, { k: 1, l: '리' }, { k: 2, l: '날' }, { k: 3, l: '아' },
      { k: 4, l: '오' }, { k: 4, l: '너' }, { k: 4, l: '라~' }
    ]
  },
  {
    id: 'bears',
    title: '🐻 곰 세 마리',
    notes: [
      { k: 0, l: '곰' }, { k: 0, l: '세' }, { k: 0, l: '마' }, { k: 2, l: '리' }, { k: 0, l: '가' },
      { k: 2, l: '한' }, { k: 2, l: '집' }, { k: 4, l: '에' }, { k: 2, l: '있' }, { k: 0, l: '어' },
      { k: 4, l: '아' }, { k: 4, l: '빠' }, { k: 2, l: '곰' },
      { k: 4, l: '엄' }, { k: 4, l: '마' }, { k: 2, l: '곰' },
      { k: 4, l: '애' }, { k: 2, l: '기' }, { k: 0, l: '곰~' }
    ]
  },
  {
    id: 'school',
    title: '🔔 학교종',
    notes: [
      { k: 4, l: '학' }, { k: 4, l: '교' }, { k: 5, l: '종' }, { k: 5, l: '이' },
      { k: 4, l: '땡' }, { k: 4, l: '땡' }, { k: 2, l: '땡~' },
      { k: 4, l: '어' }, { k: 4, l: '서' }, { k: 2, l: '모' }, { k: 2, l: '이' },
      { k: 1, l: '자~' },
      { k: 4, l: '선' }, { k: 4, l: '생' }, { k: 5, l: '님' }, { k: 5, l: '이' },
      { k: 4, l: '우' }, { k: 4, l: '리' }, { k: 2, l: '를' },
      { k: 4, l: '기' }, { k: 2, l: '다' }, { k: 1, l: '리' }, { k: 2, l: '신' }, { k: 0, l: '다~' }
    ]
  }
];

let pianoCtx = null;

function getPianoCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!pianoCtx) pianoCtx = new Ctx();
  if (pianoCtx.state === 'suspended') {
    pianoCtx.resume().catch(() => {});
  }
  return pianoCtx;
}

export function playPianoNote(freq, instrument = 'piano', enabled = true) {
  if (!enabled) return;
  const ctx = getPianoCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.connect(ctx.destination);

    if (instrument === 'xylophone') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 3.0, now);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.08, now);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      master.gain.setValueAtTime(0.001, now);
      master.gain.exponentialRampToValueAtTime(0.28, now + 0.008);
      master.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

      osc1.connect(master);
      osc2.connect(g2);
      g2.connect(master);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.55);
      osc2.stop(now + 0.55);
    } else if (instrument === 'synth') {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      master.gain.setValueAtTime(0.001, now);
      master.gain.exponentialRampToValueAtTime(0.24, now + 0.02);
      master.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(master);
      osc.start(now);
      osc.stop(now + 0.5);
    } else {
      // Warm acoustic-like piano harmonics
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.09, now);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      master.gain.setValueAtTime(0.001, now);
      master.gain.exponentialRampToValueAtTime(0.26, now + 0.012);
      master.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

      osc1.connect(master);
      osc2.connect(g2);
      g2.connect(master);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.68);
      osc2.stop(now + 0.68);
    }
  } catch {
    // Ignore audio errors
  }
}
