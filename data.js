export const TABLES = [
  {
    dan: 2,
    petName: '깡총이',
    petEmoji: '🐰',
    islandName: '당근 초원',
    hintEmoji: '🥕',
    color: '#FFE7D6',
    accent: '#FF7A3D',
    cheer: '깡총깡총! 이 단은 식은 죽 먹기지!'
  },
  {
    dan: 5,
    petName: '삐약이',
    petEmoji: '🐥',
    islandName: '해바라기 언덕',
    hintEmoji: '🌻',
    color: '#FFF4C2',
    accent: '#F59E0B',
    cheer: '삐약삐약! 다섯씩 세면 정말 빨라!'
  },
  {
    dan: 3,
    petName: '야옹이',
    petEmoji: '🐱',
    islandName: '무지개 마을',
    hintEmoji: '🐟',
    color: '#FCE4EC',
    accent: '#EC4899',
    cheer: '야옹~ 맛있는 생선 고마워!'
  },
  {
    dan: 4,
    petName: '멍뭉이',
    petEmoji: '🐶',
    islandName: '구름 숲',
    hintEmoji: '🦴',
    color: '#E0F2FE',
    accent: '#0284C7',
    cheer: '멍멍! 너 정말 구구단 천재구나!'
  },
  {
    dan: 6,
    petName: '포동이',
    petEmoji: '🐼',
    islandName: '대나무 계곡',
    hintEmoji: '🎋',
    color: '#DCFCE7',
    accent: '#16A34A',
    cheer: '대나무처럼 쑥쑥 실력이 자라네!'
  },
  {
    dan: 7,
    petName: '별이',
    petEmoji: '🦊',
    islandName: '반짝 별빛산',
    hintEmoji: '⭐',
    color: '#EDE9FE',
    accent: '#7C3AED',
    cheer: '별빛처럼 반짝이는 정답이야!'
  },
  {
    dan: 8,
    petName: '크앙이',
    petEmoji: '🦖',
    islandName: '보물 화산섬',
    hintEmoji: '🍓',
    color: '#FEE2E2',
    accent: '#DC2626',
    cheer: '크앙! 8단 공룡 친구가 되었어!'
  },
  {
    dan: 9,
    petName: '불꽃이',
    petEmoji: '🐉',
    islandName: '구름 성',
    hintEmoji: '🔥',
    color: '#FEF3C7',
    accent: '#D97706',
    cheer: '대단해! 구구단 마스터 용이 깨어났어!'
  }
];

export const TABLE_MAP = Object.fromEntries(TABLES.map((t) => [t.dan, t]));

const SINO_DIGITS = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
const HAS_BATCHIM = {
  1: true,  // 일
  2: false, // 이
  3: true,  // 삼
  4: false, // 사
  5: false, // 오
  6: true,  // 육
  7: true,  // 칠
  8: true,  // 팔
  9: false  // 구
};

export function numberToKoreanSino(num) {
  if (num <= 0) return '영';
  if (num < 10) return SINO_DIGITS[num];
  const tens = Math.floor(num / 10);
  const ones = num % 10;
  const tensStr = tens === 1 ? '십' : `${SINO_DIGITS[tens]}십`;
  const onesStr = ones === 0 ? '' : SINO_DIGITS[ones];
  return `${tensStr}${onesStr}`;
}

export function getGugudanPromptSpeech(dan, b) {
  const aWord = SINO_DIGITS[dan];
  const bWord = SINO_DIGITS[b];
  const product = dan * b;
  if (product < 10) {
    const particle = HAS_BATCHIM[b] ? '은' : '는';
    return `${aWord} ${bWord}${particle}?`;
  }
  return `${aWord} ${bWord}?`;
}

export function getGugudanChant(dan, b) {
  const aWord = SINO_DIGITS[dan];
  const bWord = SINO_DIGITS[b];
  const product = dan * b;
  const prodWord = numberToKoreanSino(product);
  if (product < 10) {
    const particle = HAS_BATCHIM[b] ? '은' : '는';
    return `${aWord} ${bWord}${particle} ${prodWord}`;
  }
  return `${aWord} ${bWord} ${prodWord}`;
}

export function generateChoices(dan, b) {
  const ans = dan * b;
  const candidates = new Set([
    dan * Math.max(1, b - 1),
    dan * (b + 1),
    Math.max(1, dan - 1) * b,
    (dan + 1) * b,
    ans - 1,
    ans + 1,
    ans - 2,
    ans + 2,
    ans + 10,
    Math.max(1, ans - 10)
  ]);

  candidates.delete(ans);

  const valid = [...candidates].filter((n) => Number.isInteger(n) && n >= 1 && n <= 99);
  // Shuffle valid distractors
  for (let i = valid.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [valid[i], valid[j]] = [valid[j], valid[i]];
  }

  const picked = valid.slice(0, 3);
  while (picked.length < 3) {
    const fallback = Math.max(1, ans + picked.length + 3);
    if (fallback !== ans && !picked.includes(fallback)) {
      picked.push(fallback);
    } else {
      picked.push(ans + 10 + picked.length);
    }
  }

  const all = [ans, ...picked];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}

export const STORAGE_KEY = 'gugudan_pet_explorer_v1';

const DEFAULT_PROGRESS = {
  starsByDan: {},
  rescuedPets: [],
  totalStars: 0,
  mixBestScore: 0,
  settings: {
    inputMode: 'choice',
    sfx: true,
    voice: true
  }
};

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_PROGRESS);
    const parsed = JSON.parse(raw);
    return {
      starsByDan: { ...(parsed.starsByDan || {}) },
      rescuedPets: Array.isArray(parsed.rescuedPets) ? [...new Set(parsed.rescuedPets)] : [],
      totalStars: Number(parsed.totalStars) || 0,
      mixBestScore: Number(parsed.mixBestScore) || 0,
      settings: {
        inputMode: parsed.settings?.inputMode === 'keypad' ? 'keypad' : 'choice',
        sfx: parsed.settings?.sfx !== false,
        voice: parsed.settings?.voice !== false
      }
    };
  } catch {
    return structuredClone(DEFAULT_PROGRESS);
  }
}

export function saveProgress(state) {
  try {
    const totalStars = Object.values(state.starsByDan || {}).reduce((acc, s) => acc + (Number(s) || 0), 0);
    const payload = {
      ...state,
      totalStars
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}
