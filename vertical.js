import { numberToKoreanSino } from './data.js';

export const VERTICAL_LEVELS = {
  kinder: {
    id: 'kinder',
    label: '🐣 유치원',
    desc: '한 자리 덧셈·뺄셈',
    s3: 45,
    s2: 85
  },
  grade1_easy: {
    id: 'grade1_easy',
    label: '🐰 초1 쉬움',
    desc: '두 자리 (받아올림 X)',
    s3: 65,
    s2: 110
  },
  grade1_carry: {
    id: 'grade1_carry',
    label: '🔥 받아올림·내림',
    desc: '초1 도전 세로셈!',
    s3: 85,
    s2: 140
  }
};

export const VERTICAL_OPS = [
  { id: 'add', label: '➕ 덧셈' },
  { id: 'sub', label: '➖ 뺄셈' },
  { id: 'mix', label: '🔀 섞기' }
];

const HINT_EMOJIS = ['🍓', '🍎', '🍬', '⭐', '🍊'];

function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function generateVerticalProblem(level = 'grade1_easy', opMode = 'add') {
  const safeLevel = VERTICAL_LEVELS[level] ? level : 'grade1_easy';
  const op = opMode === 'add' ? '+' : opMode === 'sub' ? '-' : Math.random() < 0.5 ? '+' : '-';

  let a = 1;
  let b = 1;

  if (safeLevel === 'kinder') {
    if (op === '+') {
      a = randInt(1, 8);
      b = randInt(1, 9 - a);
    } else {
      a = randInt(2, 9);
      b = randInt(1, a - 1);
    }
  } else if (safeLevel === 'grade1_easy') {
    if (op === '+') {
      const aTens = randInt(1, 8);
      const aOnes = randInt(0, 8);
      a = aTens * 10 + aOnes;
      const useOneDigit = Math.random() < 0.25;
      if (useOneDigit) {
        b = randInt(1, 9 - aOnes);
      } else {
        const bTens = randInt(1, 9 - aTens);
        const bOnes = randInt(0, 9 - aOnes);
        b = bTens * 10 + bOnes;
      }
    } else {
      const aTens = randInt(2, 9);
      const aOnes = randInt(1, 9);
      a = aTens * 10 + aOnes;
      const useOneDigit = Math.random() < 0.25;
      if (useOneDigit) {
        b = randInt(1, aOnes);
      } else {
        const maxBTens = aTens;
        const bTens = randInt(1, maxBTens);
        const bOnes = randInt(0, aOnes);
        b = bTens * 10 + bOnes;
        if (b >= a) {
          b = (aTens - 1) * 10 + bOnes;
        }
      }
    }
  } else {
    // grade1_carry: strictly with carry on + or borrow on -
    if (op === '+') {
      const aTens = randInt(1, 7);
      const aOnes = randInt(2, 9);
      a = aTens * 10 + aOnes;
      const useOneDigit = Math.random() < 0.25;
      if (useOneDigit) {
        b = randInt(10 - aOnes, 9);
      } else {
        const bTens = randInt(1, 8 - aTens);
        const bOnes = randInt(10 - aOnes, 9);
        b = bTens * 10 + bOnes;
      }
    } else {
      const aTens = randInt(2, 9);
      const aOnes = randInt(0, 8);
      a = aTens * 10 + aOnes;
      const useOneDigit = Math.random() < 0.25;
      if (useOneDigit) {
        b = randInt(aOnes + 1, 9);
      } else {
        const bTens = randInt(1, aTens - 1);
        const bOnes = randInt(aOnes + 1, 9);
        b = bTens * 10 + bOnes;
      }
    }
  }

  const answer = op === '+' ? a + b : a - b;
  const aTens = Math.floor(a / 10);
  const aOnes = a % 10;
  const bTens = Math.floor(b / 10);
  const bOnes = b % 10;
  const ansTens = Math.floor(answer / 10);
  const ansOnes = answer % 10;
  const hasCarry = op === '+' && aOnes + bOnes >= 10;
  const hasBorrow = op === '-' && aOnes < bOnes;

  return {
    level: safeLevel,
    op,
    a,
    b,
    answer,
    aTens,
    aOnes,
    bTens,
    bOnes,
    ansTens,
    ansOnes,
    hasCarry,
    hasBorrow,
    isTwoDigit: safeLevel !== 'kinder',
    hintEmoji: pickRandom(HINT_EMOJIS)
  };
}

export function getVerticalSpeech(prob) {
  if (!prob) return '';
  const aText = numberToKoreanSino(prob.a);
  const bText = numberToKoreanSino(prob.b);
  const opText = prob.op === '+' ? '더하기' : '빼기';
  return `${aText} ${opText} ${bText}는 얼마일까요?`;
}

export function getVerticalStepHint(prob, step, borrowed = false) {
  if (!prob) return '';
  if (step === 'ones') {
    if (prob.op === '+') {
      const sum = prob.aOnes + prob.bOnes;
      if (prob.hasCarry) {
        return `일의 자리: ${prob.aOnes} + ${prob.bOnes} = ${sum}! 뒤의 숫자 ${prob.ansOnes}을 먼저 넣어봐!`;
      }
      return `일의 자리: ${prob.aOnes} + ${prob.bOnes}는 얼마일까?`;
    }
    if (prob.hasBorrow) {
      if (borrowed) {
        return `빌려온 10과 ${prob.aOnes}를 합쳐 ${10 + prob.aOnes} - ${prob.bOnes} = 얼마일까?`;
      }
      return `${prob.aOnes}에서 ${prob.bOnes}를 뺄 수 없어! 🪄 10 빌려오기를 눌러봐!`;
    }
    return `일의 자리: ${prob.aOnes} - ${prob.bOnes}는 얼마일까?`;
  }

  // tens step
  if (prob.op === '+') {
    if (prob.hasCarry) {
      return `십의 자리: 올라온 ① + ${prob.aTens} + ${prob.bTens} = 얼마일까?`;
    }
    return `십의 자리: ${prob.aTens} + ${prob.bTens}는 얼마일까?`;
  }
  if (prob.hasBorrow) {
    const newATens = prob.aTens - 1;
    return `십의 자리: 1을 빌려줘서 ${newATens}가 됐어! ${newATens} - ${prob.bTens}는 얼마일까?`;
  }
  return `십의 자리: ${prob.aTens} - ${prob.bTens}는 얼마일까?`;
}
