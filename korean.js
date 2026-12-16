export const WORD_CHAIN_DICT = [
  '사과', '과자', '자전거', '거북이', '이불', '불고기', '기차', '차표',
  '표범', '범고래', '래디오', '오리', '리본', '본드', '드라마', '마차',
  '가방', '방울', '울타리', '다리미', '미소', '소나무', '무지개', '개구리',
  '구름', '름름', '바나나', '나비', '비행기', '기린', '인형', '형제',
  '딸기', '기차표', '우유', '유리', '리모컨', '달팽이', '이빨', '빨대',
  '대나무', '무당벌레', '레몬', '몬스터', '터널', '사자', '자동차', '차고',
  '고양이', '이모', '모자', '자두', '두부', '부모님', '강아지', '지우개',
  '개미', '미술', '술래', '토끼', '끼리끼리', '도토리', '코끼리', '여우',
  '우산', '산타', '타조', '조개', '개나리', '호랑이', '이름', '하마',
  '마법', '법사', '사탕', '탕수육', '육교', '교실', '실내화', '화분',
  '분필', '필통', '통나무', '별빛', '빛깔', '달빛', '햇빛', '바다',
  '다람쥐', '쥐포', '포도', '도시락', '학교', '교문', '문어', '어머니',
  '아버지', '지하철', '철봉', '봉선화', '화요일', '일요일', '풍선', '선물',
  '물고기', '김밥', '밥그릇', '그네', '네모', '모래', '래퍼', '하늘',
  '늘보', '보물', '물감', '감자', '자석', '석류', '유치원', '원숭이',
  '이슬', '슬리퍼', '퍼즐', '체리', '리코더', '더위', '위성', '성냥',
  '양말', '말풍선', '선풍기', '기쁨', '펭귄', '수박', '박수', '수영',
  '영화', '화분', '시계', '계단', '단추', '추억', '우주', '주스',
  '스케치', '치즈', '아이스크림', '케이크', '크레파스', '스마일', '노래'
];

const DUEUM_MAP = {
  라: ['나'], 락: ['낙'], 란: ['난'], 랄: ['날'], 람: ['남'], 랍: ['납'], 랑: ['낭'],
  래: ['내'], 랭: ['냉'], 려: ['여'], 력: ['역'], 련: ['연'], 렬: ['열'], 렴: ['염'],
  렵: ['엽'], 령: ['영'], 례: ['예'], 로: ['노'], 록: ['녹'], 론: ['논'], 롱: ['농'],
  뢰: ['뇌'], 료: ['요'], 루: ['누'], 류: ['유'], 륙: ['육'], 률: ['율'], 륭: ['융'],
  리: ['이'], 린: ['인'], 림: ['임'], 립: ['입'], 녀: ['여'], 뇨: ['요'], 뉴: ['유'], 니: ['이']
};

export function getDueumChars(ch) {
  const res = [ch];
  if (DUEUM_MAP[ch]) res.push(...DUEUM_MAP[ch]);
  for (const [k, vals] of Object.entries(DUEUM_MAP)) {
    if (vals.includes(ch) && !res.includes(k)) res.push(k);
  }
  return res;
}

export function isValidHangulWord(word) {
  return /^[가-힣]{2,}$/.test(word);
}

export function matchesChainChar(prevWord, nextWord) {
  if (!prevWord || !nextWord) return true;
  const last = prevWord[prevWord.length - 1];
  const allowed = getDueumChars(last);
  return allowed.includes(nextWord[0]);
}

export function findAiChainWord(lastChar, usedSet) {
  const allowed = getDueumChars(lastChar);
  const candidates = WORD_CHAIN_DICT.filter(
    (w) => !usedSet.has(w) && allowed.includes(w[0])
  );
  if (candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function getChainHints(lastChar, usedSet, count = 3) {
  const allowed = getDueumChars(lastChar);
  const candidates = WORD_CHAIN_DICT.filter(
    (w) => !usedSet.has(w) && allowed.includes(w[0])
  );
  const copy = [...candidates];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export const DICTATION_LEVELS = {
  easy: [
    { text: '바나나', emoji: '🍌', distractors: ['나', '다', '마'] },
    { text: '나비', emoji: '🦋', distractors: ['바', '가', '비'] },
    { text: '토끼', emoji: '🐰', distractors: ['코', '기', '끼'] },
    { text: '우유', emoji: '🥛', distractors: ['오', '여', '유'] },
    { text: '모자', emoji: '🎩', distractors: ['마', '사', '자'] },
    { text: '포도', emoji: '🍇', distractors: ['보', '도', '로'] },
    { text: '사자', emoji: '🦁', distractors: ['차', '아', '자'] },
    { text: '고구마', emoji: '🍠', distractors: ['구', '가', '마'] }
  ],
  normal: [
    { text: '고양이', emoji: '🐱', distractors: ['강', '야', '리'] },
    { text: '강아지', emoji: '🐶', distractors: ['고', '아', '치'] },
    { text: '선생님', emoji: '👩‍🏫', distractors: ['생', '님', '학'] },
    { text: '별빛', emoji: '⭐', distractors: ['달', '밤', '빛'] },
    { text: '김밥', emoji: '🍙', distractors: ['김', '국', '빵'] },
    { text: '딸기', emoji: '🍓', distractors: ['달', '수', '기'] },
    { text: '자동차', emoji: '🚗', distractors: ['자', '기', '차'] },
    { text: '무지개', emoji: '🌈', distractors: ['구', '름', '개'] }
  ],
  hard: [
    { text: '안녕 친구야', emoji: '👋', distractors: ['하', '나'] },
    { text: '사과가 맛있어', emoji: '🍎', distractors: ['포', '다'] },
    { text: '학교에 가요', emoji: '🏫', distractors: ['집', '와'] },
    { text: '오늘 참 좋아', emoji: '😊', distractors: ['내', '싫'] },
    { text: '달이 밝아요', emoji: '🌙', distractors: ['해', '어'] },
    { text: '노래를 불러요', emoji: '🎤', distractors: ['춤', '추'] }
  ]
};

export function buildSyllableBlocks(item) {
  const chars = item.text.replace(/\s+/g, '').split('');
  const pool = [...chars, ...(item.distractors || []).slice(0, 2)];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}
