export const TABLES = [
  {
    dan: 1,
    petName: '치이카와',
    petEmoji: '🐻',
    petIcon: './icons/pet-1.svg',
    islandName: '치이카와 숲',
    hintEmoji: '🍓',
    color: '#FFF5F7',
    accent: '#F472B6',
    cheer: '치이카와! 1단은 그대로 나와서 정말 쉽지!'
  },
  {
    dan: 2,
    petName: '하치와레',
    petEmoji: '🐱',
    petIcon: './icons/hachiware.svg',
    islandName: '하치와레 언덕',
    hintEmoji: '💙',
    color: '#E6F4FF',
    accent: '#3B82F6',
    cheer: '하치와레! 2단도 함께라면 거뜬해!'
  },
  {
    dan: 3,
    petName: '카니',
    petEmoji: '🦀',
    petIcon: './icons/pet-3.svg',
    islandName: '카니 꽃밭',
    hintEmoji: '🦀',
    color: '#FFE4E6',
    accent: '#F43F5E',
    cheer: '카니! 3단도 예쁘게 맞혔구나!'
  },
  {
    dan: 4,
    petName: '시나모롤',
    petEmoji: '🐶',
    petIcon: './icons/pet-4.svg',
    islandName: '시나모롤 구름섬',
    hintEmoji: '☁️',
    color: '#E0F2FE',
    accent: '#0EA5E9',
    cheer: '폭신폭신 시나모롤처럼 4단도 가뿐해!'
  },
  {
    dan: 5,
    petName: '우사기',
    petEmoji: '🐰',
    petIcon: './icons/pet-5.svg',
    islandName: '우사기 초원',
    hintEmoji: '🍮',
    color: '#FEF9C3',
    accent: '#EAB308',
    cheer: '야하~! 우사기처럼 5단 점프 최고야!'
  },
  {
    dan: 6,
    petName: '마이멜로디',
    petEmoji: '🎀',
    petIcon: './icons/pet-6.svg',
    islandName: '마이멜로디 마을',
    hintEmoji: '🎀',
    color: '#FCE7F3',
    accent: '#EC4899',
    cheer: '마이멜로디가 6단 성공을 축하해 줘!'
  },
  {
    dan: 7,
    petName: '헬로키티',
    petEmoji: '🍎',
    petIcon: './icons/pet-7.svg',
    islandName: '헬로키티 하우스',
    hintEmoji: '🍎',
    color: '#FEE2E2',
    accent: '#EF4444',
    cheer: '헬로키티의 사과 리본! 7단도 멋져!'
  },
  {
    dan: 8,
    petName: '피짱즈',
    petEmoji: '🐥',
    petIcon: './icons/pet-8.svg',
    islandName: '피짱즈 호수',
    hintEmoji: '🐣',
    color: '#FEF3C7',
    accent: '#D97706',
    cheer: '삐약삐약 피짱즈와 8단도 클리어!'
  },
  {
    dan: 9,
    petName: '민트',
    petEmoji: '🌿',
    petIcon: './icons/pet-9.svg',
    islandName: '민트 별빛성',
    hintEmoji: '🌿',
    color: '#CCFBF1',
    accent: '#14B8A6',
    cheer: '상쾌한 민트! 9단까지 모두 정복했어!'
  }
];

export const TABLE_MAP = Object.fromEntries(TABLES.map((t) => [t.dan, t]));

export const ACCESSORIES = [
  { id: 'none', name: '기본', emoji: '', cost: 0 },
  { id: 'ribbon', name: '리본', emoji: '🎀', cost: 10 },
  { id: 'crown', name: '왕관', emoji: '👑', cost: 15 },
  { id: 'glasses', name: '선글라스', emoji: '🕶️', cost: 15 },
  { id: 'hat', name: '마법모자', emoji: '🎩', cost: 20 }
];

export const ACCESSORY_MAP = Object.fromEntries(ACCESSORIES.map((a) => [a.id, a]));

export function getRepeatedAdditionText(dan, b, showAnswer = false) {
  const result = showAnswer ? dan * b : '?';
  if (b === 1) {
    return `${dan}개씩 1묶음 = ${result}`;
  }
  const parts = Array.from({ length: b }, () => String(dan));
  return `${parts.join(' + ')} = ${result}`;
}

export function getLogicTip(dan, b) {
  const ans = dan * b;
  const tips = [`${dan}개씩 ${b}묶음은 모두 ${ans}개!`];
  if (b > 1) {
    tips.push(`${dan * (b - 1)}에 ${dan}을 한 번 더하면 ${ans}!`);
  }
  if (dan !== b) {
    tips.push(`${dan} × ${b} 와 ${b} × ${dan} 은 똑같이 ${ans}!`);
  }
  return tips[Math.floor(Math.random() * tips.length)];
}

export function getPetLevelInfo(feedCount = 0) {
  if (feedCount >= 5) return { level: 3, label: 'Lv.3 슈퍼 펫' };
  if (feedCount >= 2) return { level: 2, label: 'Lv.2 꼬마' };
  return { level: 1, label: 'Lv.1 아기' };
}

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

export function getGugudanChantParts(dan, b) {
  const aWord = SINO_DIGITS[dan];
  const bWord = SINO_DIGITS[b];
  const product = dan * b;
  const prodWord = numberToKoreanSino(product);
  if (product < 10) {
    const particle = HAS_BATCHIM[b] ? '은' : '는';
    return [aWord, `${bWord}${particle}`, `${prodWord}!`];
  }
  return [aWord, bWord, `${prodWord}!`];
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

export const STAR_THRESHOLDS = {
  jump: { s3: 50, s2: 85 },
  battle: { s3: 45, s2: 75 },
  mix: { s3: 55, s2: 90 },
  match4: { s3: 35, s2: 60 },
  match6: { s3: 55, s2: 90 }
};

export function calcTimeStars(elapsedSec, threeStarMaxSec, twoStarMaxSec) {
  if (elapsedSec <= threeStarMaxSec) return 3;
  if (elapsedSec <= twoStarMaxSec) return 2;
  return 1;
}

export const STORAGE_KEY = 'gugudan_pet_explorer_v1';

const DEFAULT_PROGRESS = {
  starsByDan: {},
  questStars: {},
  clearedDanRewards: [],
  rescuedPets: [],
  totalStars: 0,
  mixBestScore: 0,
  balloonBestScore: 0,
  bridgeBestScore: 0,
  matchBestCleared: 0,
  clockSolved: 0,
  verticalSolved: 0,
  pianoCleared: 0,
  koreanSolved: 0,
  salonCompleted: 0,
  salonPhotos: [],
  candies: 10,
  petLevels: {},
  ownedAccessories: ['none'],
  equippedAccessory: {},
  savedEnglishWords: [],
  artworks: [],
  geminiApiKey: '',
  hasSeenGuide: false,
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
    const owned = Array.isArray(parsed.ownedAccessories)
      ? [...new Set(['none', ...parsed.ownedAccessories])]
      : ['none'];
    const starsByDan = { ...(parsed.starsByDan || {}) };
    const rescuedPets = Array.isArray(parsed.rescuedPets) ? [...new Set(parsed.rescuedPets)] : [];
    const clearedDanRewards = Array.isArray(parsed.clearedDanRewards)
      ? [...new Set(parsed.clearedDanRewards)]
      : [];
    const questStars = { ...(parsed.questStars || {}) };
    for (let d = 1; d <= 9; d++) {
      const legacy = Number(starsByDan[d]) || 0;
      if (legacy > 0 || rescuedPets.includes(d)) {
        questStars[`${d}_4`] = Math.max(questStars[`${d}_4`] || 0, Math.max(1, legacy));
      }
    }
    return {
      starsByDan,
      questStars,
      clearedDanRewards,
      rescuedPets,
      totalStars: Number(parsed.totalStars) || 0,
      mixBestScore: Number(parsed.mixBestScore) || 0,
      balloonBestScore: Number(parsed.balloonBestScore) || 0,
      bridgeBestScore: Number(parsed.bridgeBestScore) || 0,
      matchBestCleared: Number(parsed.matchBestCleared) || 0,
      clockSolved: Number(parsed.clockSolved) || 0,
      verticalSolved: Number(parsed.verticalSolved) || 0,
      pianoCleared: Number(parsed.pianoCleared) || 0,
      koreanSolved: Number(parsed.koreanSolved) || 0,
      salonCompleted: Number(parsed.salonCompleted) || 0,
      salonPhotos: Array.isArray(parsed.salonPhotos) ? parsed.salonPhotos.slice(0, 12) : [],
      candies: typeof parsed.candies === 'number' && !Number.isNaN(parsed.candies) ? parsed.candies : 10,
      petLevels: { ...(parsed.petLevels || {}) },
      ownedAccessories: owned,
      equippedAccessory: { ...(parsed.equippedAccessory || {}) },
      savedEnglishWords: Array.isArray(parsed.savedEnglishWords) ? parsed.savedEnglishWords : [],
      artworks: Array.isArray(parsed.artworks) ? parsed.artworks : [],
      geminiApiKey: typeof parsed.geminiApiKey === 'string' ? parsed.geminiApiKey : '',
      hasSeenGuide: Boolean(parsed.hasSeenGuide),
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
    const questEntries = Object.values(state.questStars || {});
    const totalStars =
      questEntries.length > 0
        ? questEntries.reduce((acc, s) => acc + (Number(s) || 0), 0)
        : Object.values(state.starsByDan || {}).reduce((acc, s) => acc + (Number(s) || 0), 0);
    const payload = {
      ...state,
      totalStars
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}
