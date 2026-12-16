const BASIC_DICT = {
  a: '하나의', an: '하나의', the: '그', i: '나', you: '너', we: '우리', they: '그들',
  he: '그(남자)', she: '그녀', it: '그것', my: '나의', your: '너의', our: '우리의',
  am: '~이다', is: '~이다', are: '~이다', was: '~였다', were: '~였다',
  be: '~되다', have: '가지다', has: '가지다', had: '가졌다', do: '하다', did: '했다',
  can: '~할 수 있다', will: '~할 것이다', like: '좋아하다', love: '사랑하다',
  go: '가다', went: '갔다', come: '오다', came: '왔다', see: '보다', saw: '보았다',
  look: '보다', watch: '지켜보다', run: '달리다', ran: '달렸다', jump: '점프하다',
  walk: '걷다', fly: '날다', swim: '수영하다', play: '놀다', eat: '먹다', ate: '먹었다',
  drink: '마시다', sleep: '자다', read: '읽다', write: '쓰다', sing: '노래하다',
  dance: '춤추다', smile: '웃다', laugh: '크게 웃다', cry: '울다', help: '돕다',
  find: '찾다', found: '찾았다', make: '만들다', made: '만들었다', give: '주다',
  take: '가져가다', say: '말하다', said: '말했다', tell: '이야기하다', ask: '묻다',
  want: '원하다', need: '필요하다', know: '알다', think: '생각하다', feel: '느끼다',
  live: '살다', open: '열다', close: '닫다', start: '시작하다', stop: '멈추다',
  big: '큰', small: '작은', little: '작은', tall: '키가 큰', short: '짧은',
  long: '긴', fast: '빠른', slow: '느린', good: '좋은', bad: '나쁜',
  happy: '행복한', sad: '슬픈', fun: '재미있는', cute: '귀여운', nice: '멋진/친절한',
  new: '새로운', old: '오래된', hot: '뜨거운', cold: '차가운', warm: '따뜻한',
  red: '빨간색', blue: '파란색', yellow: '노란색', green: '초록색', pink: '분홍색',
  white: '하얀색', black: '검정색', brown: '갈색', orange: '주황색', purple: '보라색',
  one: '하나(1)', two: '둘(2)', three: '셋(3)', four: '넷(4)', five: '다섯(5)',
  six: '여섯(6)', seven: '일곱(7)', eight: '여덟(8)', nine: '아홉(9)', ten: '열(10)',
  cat: '고양이', dog: '강아지', rabbit: '토끼', fox: '여우', bear: '곰',
  bird: '새', duck: '오리', fish: '물고기', frog: '개구리', lion: '사자',
  tiger: '호랑이', monkey: '원숭이', elephant: '코끼리', mouse: '생쥐', cow: '소',
  pig: '돼지', sheep: '양', horse: '말', bee: '벌', butterfly: '나비',
  mom: '엄마', dad: '아빠', mother: '어머니', father: '아버지', baby: '아기',
  boy: '소년', girl: '소녀', friend: '친구', friends: '친구들', teacher: '선생님',
  family: '가족', sister: '여자 형제', brother: '남자 형제',
  book: '책', school: '학교', bag: '가방', pen: '펜', pencil: '연필',
  home: '집', house: '집', room: '방', bed: '침대', door: '문',
  park: '공원', tree: '나무', flower: '꽃', flowers: '꽃들', grass: '풀',
  sun: '해/태양', moon: '달', star: '별', stars: '별들', sky: '하늘',
  cloud: '구름', rain: '비', snow: '눈', wind: '바람', water: '물',
  apple: '사과', banana: '바나나', cake: '케이크', bread: '빵', milk: '우유',
  ice: '얼음', cream: '크림', candy: '사탕', cookie: '쿠키', food: '음식',
  car: '자동차', bus: '버스', train: '기차', bike: '자전거', boat: '배',
  ball: '공', toy: '장난감', game: '게임', song: '노래', story: '이야기',
  day: '낮/하루', night: '밤', morning: '아침', today: '오늘', time: '시간',
  in: '~안에', on: '~위에', under: '~아래에', at: '~에서', to: '~로',
  with: '~와 함께', for: '~을 위해', from: '~로부터', and: '그리고', but: '하지만',
  or: '또는', so: '그래서', because: '왜냐하면', very: '매우', too: '또한/너무',
  here: '여기', there: '저기', now: '지금', then: '그때', up: '위로', down: '아래로',
  yes: '네', no: '아니요', hello: '안녕', hi: '안녕', bye: '잘 가', thank: '감사하다'
};

export const SAMPLE_STORIES = [
  {
    id: 'fox',
    title: '🦊 숲속의 작은 여우',
    text: 'A little red fox runs in the green park. He sees a cute white rabbit under a big tree. They play with a yellow ball and feel very happy!'
  },
  {
    id: 'park',
    title: '🌞 공원 소풍',
    text: 'Today is a warm and sunny day. Mom and I go to the park with our little dog. We eat sweet apples and drink cold milk under the blue sky.'
  }
];

let tesseractPromise = null;

function loadTesseract() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (tesseractPromise) return tesseractPromise;

  tesseractPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    script.async = true;
    script.onload = () => {
      if (window.Tesseract) {
        resolve(window.Tesseract);
      } else {
        tesseractPromise = null;
        reject(new Error('Tesseract load failed'));
      }
    };
    script.onerror = () => {
      tesseractPromise = null;
      reject(new Error('Tesseract script error'));
    };
    document.head.appendChild(script);
  });
  return tesseractPromise;
}

export function preprocessBookImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxDim = 1400;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);

      // Grayscale + gentle contrast boost for clearer book OCR
      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;
      const contrast = 1.28;
      for (let i = 0; i < d.length; i += 4) {
        const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const adj = Math.max(0, Math.min(255, (gray - 128) * contrast + 128));
        d[i] = d[i + 1] = d[i + 2] = adj;
      }
      ctx.putImageData(imgData, 0, 0);
      resolve(canvas);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('이미지를 불러올 수 없어요.'));
    };
    img.src = url;
  });
}

function fileToJpegBase64(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxDim = 1200;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      resolve(dataUrl.split(',')[1]);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('IMAGE_LOAD_ERROR'));
    };
    img.src = url;
  });
}

function extractTextFromInteractionResponse(data) {
  if (!data) return '';
  if (typeof data.output_text === 'string' && data.output_text.trim()) {
    return data.output_text.trim();
  }
  if (Array.isArray(data.outputs)) {
    const parts = [];
    for (const out of data.outputs) {
      if (typeof out?.text === 'string') parts.push(out.text);
      if (Array.isArray(out?.content)) {
        for (const c of out.content) {
          if (typeof c?.text === 'string') parts.push(c.text);
        }
      }
    }
    if (parts.length > 0) return parts.join(' ').trim();
  }
  return '';
}

export async function extractTextWithGemini(file, apiKey) {
  const base64 = await fileToJpegBase64(file);
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey.trim()
    },
    body: JSON.stringify({
      model: 'gemini-4-hydrogen',
      input: [
        {
          type: 'text',
          text: 'Read ONLY the printed English story or book text in this image. Ignore illustrations, page numbers, shadows, and decorative marks. Return ONLY the clean English sentences separated by spaces, with no explanations or markdown.'
        },
        {
          type: 'image',
          data: base64,
          mime_type: 'image/jpeg'
        }
      ]
    })
  });

  if (res.status === 429) {
    throw new Error('QUOTA_LIMIT');
  }
  if (res.status === 400 || res.status === 401 || res.status === 403) {
    throw new Error('INVALID_KEY');
  }
  if (!res.ok) {
    throw new Error(`GEMINI_HTTP_${res.status}`);
  }
  const data = await res.json();
  return extractTextFromInteractionResponse(data)
    .replace(/\r?\n+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function cleanOcrNoise(raw) {
  return (raw || '')
    .replace(/\r?\n+/g, ' ')
    .replace(/[^A-Za-z0-9.,!?'"\-\s]/g, ' ')
    .split(/\s+/)
    .filter((tok) => {
      const stripped = tok.replace(/[^A-Za-z]/g, '');
      if (!stripped) return false;
      // Drop isolated 1-letter OCR garbage except 'a', 'A', 'I'
      if (stripped.length === 1 && stripped !== 'a' && stripped !== 'A' && stripped !== 'I') {
        return false;
      }
      return true;
    })
    .join(' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export async function extractTextFromImage(file, onProgress = () => {}) {
  const canvas = await preprocessBookImage(file);
  const Tesseract = await loadTesseract();
  const result = await Tesseract.recognize(canvas, 'eng', {
    tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,!?'\"- ",
    logger: (m) => {
      if (m.status === 'recognizing text' && typeof m.progress === 'number') {
        onProgress(Math.round(m.progress * 100));
      }
    }
  });
  return cleanOcrNoise(result?.data?.text || '');
}

export function cleanWordToken(token) {
  return token.replace(/^[^a-zA-Z']+|[^a-zA-Z']+$/g, '');
}

export function analyzeEnglishText(rawText) {
  const cleaned = (rawText || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return {
      cleaned: '',
      sentences: [],
      wordCount: 0,
      uniqueWords: [],
      levelLabel: '없음'
    };
  }

  const rawSentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const sentences = rawSentences.length > 0 ? rawSentences : [cleaned];
  const allWords = cleaned
    .split(/\s+/)
    .map(cleanWordToken)
    .filter((w) => /[a-zA-Z]/.test(w));

  const uniqueMap = new Map();
  allWords.forEach((w) => {
    const low = w.toLowerCase();
    if (!uniqueMap.has(low)) uniqueMap.set(low, w);
  });

  const avgLen = allWords.length
    ? allWords.reduce((sum, w) => sum + w.length, 0) / allWords.length
    : 0;

  let levelLabel = '🌱 쉬운 그림책';
  if (avgLen >= 5.2 || allWords.length >= 45) levelLabel = '🚀 도전 챕터북';
  else if (avgLen >= 4.2 || allWords.length >= 22) levelLabel = '🌼 재미있는 동화';

  return {
    cleaned,
    sentences,
    wordCount: allWords.length,
    uniqueWords: [...uniqueMap.values()],
    levelLabel
  };
}

let cachedEnVoice = null;
function getEnglishVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  cachedEnVoice =
    voices.find((v) => v.lang && v.lang.toLowerCase() === 'en-us' && v.localService) ||
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-us')) ||
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en')) ||
    null;
  return cachedEnVoice;
}

let pendingEnTimer = null;
let activeEnUtter = null;

export function stopEnglishSpeech() {
  if (pendingEnTimer) {
    clearTimeout(pendingEnTimer);
    pendingEnTimer = null;
  }
  activeEnUtter = null;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speakEnglish(text, { rate = 0.85, onEnd = null } = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
    if (onEnd) onEnd();
    return;
  }
  if (pendingEnTimer) {
    clearTimeout(pendingEnTimer);
    pendingEnTimer = null;
  }
  const synth = window.speechSynthesis;
  const doSpeak = () => {
    pendingEnTimer = null;
    try {
      if (synth.paused) synth.resume();
      const utter = new SpeechSynthesisUtterance(text);
      const voice = getEnglishVoice();
      if (voice) utter.voice = voice;
      utter.lang = 'en-US';
      utter.rate = rate;
      utter.pitch = 1.05;
      utter.volume = 1.0;
      activeEnUtter = utter;
      const finish = () => {
        if (activeEnUtter === utter) activeEnUtter = null;
        if (onEnd) onEnd();
      };
      utter.onend = finish;
      utter.onerror = finish;
      synth.speak(utter);
    } catch {
      if (onEnd) onEnd();
    }
  };

  if (synth.speaking || synth.pending) {
    synth.cancel();
    pendingEnTimer = setTimeout(doSpeak, 35);
  } else {
    doSpeak();
  }
}

const meaningCache = new Map();

export async function lookupWordMeaning(word) {
  const low = cleanWordToken(word).toLowerCase();
  if (!low) return '';
  if (BASIC_DICT[low]) return BASIC_DICT[low];
  if (meaningCache.has(low)) return meaningCache.get(low);

  try {
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(low)}&langpair=en|ko`
    );
    if (res.ok) {
      const data = await res.json();
      const translated = (data?.responseData?.translatedText || '').trim();
      if (translated && translated.toLowerCase() !== low) {
        meaningCache.set(low, translated);
        return translated;
      }
    }
  } catch {
    // Offline or network error
  }
  return '소리를 듣고 따라 읽어보자!';
}
