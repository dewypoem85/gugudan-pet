import {
  TABLES,
  TABLE_MAP,
  ACCESSORIES,
  ACCESSORY_MAP,
  getGugudanPromptSpeech,
  getGugudanChant,
  getGugudanChantParts,
  getRepeatedAdditionText,
  getLogicTip,
  getPetLevelInfo,
  generateChoices,
  numberToKoreanSino,
  STAR_THRESHOLDS,
  calcTimeStars,
  loadProgress,
  saveProgress
} from './data.js';
import {
  SAMPLE_STORIES,
  extractTextFromImage,
  extractTextWithGemini,
  cleanWordToken,
  analyzeEnglishText,
  speakEnglish,
  stopEnglishSpeech,
  lookupWordMeaning
} from './english.js';
import {
  DRAW_COLORS,
  DRAW_MISSIONS,
  DRAW_STAMPS,
  GALLERY_VISITORS,
  COLORING_TEMPLATES,
  drawColoringLineArt,
  fillBackground,
  floodFillCanvas
} from './drawing.js';
import {
  CLOCK_DAILY_MISSIONS,
  formatKoreanTime,
  renderClockSvg,
  generateClockQuiz
} from './clock.js';
import {
  PIANO_KEYS,
  PIANO_SONGS,
  playPianoNote
} from './piano.js';
import {
  WORD_CHAIN_STARTERS,
  isValidHangulWord,
  matchesChainChar,
  findAiChainWord,
  getChainHints,
  DICTATION_LEVELS,
  buildSyllableBlocks
} from './korean.js';
import {
  VERTICAL_LEVELS,
  generateVerticalProblem,
  getVerticalSpeech,
  getVerticalStepHint
} from './vertical.js';
import {
  SALON_GUESTS,
  SALON_GUEST_MAP,
  SALON_DYES,
  SALON_BLUSH_COLORS,
  SALON_SHADOW_COLORS,
  SALON_LIP_COLORS,
  SALON_STICKERS,
  SALON_HEAD_ACCS,
  SALON_GLASSES,
  SALON_OUTFITS,
  SALON_BACKGROUNDS,
  createSalonHair,
  createDirtSpots,
  generateSalonMission,
  evaluateSalonMission,
  drawSalonScene
} from './salon.js';
import {
  unlockAudio,
  playTap,
  playCorrect,
  playWrong,
  playFanfare,
  playChestTap,
  playFever,
  playHeart,
  playBossHit,
  playSongBeat,
  playMagicSparkle,
  playSnip,
  playBubble,
  playSpray,
  playShutter,
  speakKorean,
  stopKoreanSpeech
} from './audio.js';

const progress = loadProgress();
const HACHI_IMG = '<img src="./icons/hachiware.svg" class="hachi-icon" alt="하치와레" />';
let selectedHomeTab = 'quest'; // 'quest' | 'free'
let selectedHomeMode = 'jump'; // 'jump' | 'battle'
let selectedMixDans = new Set([2, 3, 4, 5]);
let selectedPlaygroundDan = null;
let activeQuestContext = null;
let session = null;
let chestState = { taps: 0, opened: false, baseEarned: 0, bonus: 0 };

const songState = {
  dan: 1,
  mode: 'sing', // 'sing' | 'blank' | 'youtube'
  ytId: '6EGjhlWU4xI',
  tempo: 'normal', // 'slow' | 'normal' | 'fast'
  playing: false,
  pausedForBlank: false,
  verseIndex: 0, // 0..8 -> b = 1..9
  beatIndex: 0,  // 0..3
  timerId: null,
  blankTimerId: null
};

const magicState = {
  mode: 'free', // 'free' | 'quiz'
  foldedFinger: 3, // 1..9
  quizTarget: 3,
  quizFolded: false,
  quizLocked: false,
  quizTimerId: null
};

const views = {
  landing: document.getElementById('view-landing'),
  mathHub: document.getElementById('view-math-hub'),
  artHub: document.getElementById('view-art-hub'),
  home: document.getElementById('view-home'),
  mix: document.getElementById('view-mix'),
  play: document.getElementById('view-play'),
  result: document.getElementById('view-result'),
  collection: document.getElementById('view-collection'),
  song: document.getElementById('view-song'),
  magic: document.getElementById('view-magic'),
  balloon: document.getElementById('view-balloon'),
  english: document.getElementById('view-english'),
  drawing: document.getElementById('view-drawing'),
  bridge: document.getElementById('view-bridge'),
  match: document.getElementById('view-match'),
  boss: document.getElementById('view-boss'),
  clock: document.getElementById('view-clock'),
  piano: document.getElementById('view-piano'),
  korean: document.getElementById('view-korean'),
  vertical: document.getElementById('view-vertical'),
  salon: document.getElementById('view-salon')
};

const el = {
  landingCandies: document.getElementById('landing-candies'),
  landingMathStars: document.getElementById('landing-math-stars'),
  landingStars: document.getElementById('landing-stars'),
  landingPets: document.getElementById('landing-pets'),
  landingWords: document.getElementById('landing-words'),
  landingArtworks: document.getElementById('landing-artworks'),
  hubArtworks: document.getElementById('hub-artworks'),
  landingClock: document.getElementById('landing-clock'),
  landingVertical: document.getElementById('landing-vertical'),
  landingPiano: document.getElementById('landing-piano'),
  landingKorean: document.getElementById('landing-korean'),
  landingSalon: document.getElementById('landing-salon'),
  btnLandingSfx: document.getElementById('btn-landing-sfx'),

  totalStars: document.getElementById('total-stars'),
  totalCandies: document.getElementById('total-candies'),
  petCount: document.getElementById('pet-count'),
  btnToggleSfx: document.getElementById('btn-toggle-sfx'),
  btnToggleVoice: document.getElementById('btn-toggle-voice'),
  tabHomeQuest: document.getElementById('tab-home-quest'),
  tabHomeFree: document.getElementById('tab-home-free'),
  homeQuestPanel: document.getElementById('home-quest-panel'),
  homeFreePanel: document.getElementById('home-free-panel'),
  questStarsCount: document.getElementById('quest-stars-count'),
  questStarsFill: document.getElementById('quest-stars-fill'),
  questMapContainer: document.getElementById('quest-map-container'),
  tabJump: document.getElementById('tab-jump'),
  tabBattle: document.getElementById('tab-battle'),
  islandGrid: document.getElementById('island-grid'),

  mixBestLabel: document.getElementById('mix-best-label'),
  mixDanChips: document.getElementById('mix-dan-chips'),

  stageCard: document.getElementById('stage-card'),
  playTitleBadge: document.getElementById('play-title-badge'),
  playProgressBadge: document.getElementById('play-progress-badge'),
  playComboBadge: document.getElementById('play-combo-badge'),
  playProgressFill: document.getElementById('play-progress-fill'),
  playElapsed: document.getElementById('play-elapsed'),
  playLiveStars: document.getElementById('play-live-stars'),
  playTargetLabel: document.getElementById('play-target-label'),
  btnToggleInput: document.getElementById('btn-toggle-input'),
  playPetAvatar: document.getElementById('play-pet-avatar'),
  playPetHat: document.getElementById('play-pet-hat'),
  playPetEmoji: document.getElementById('play-pet-emoji'),
  playSpeech: document.getElementById('play-speech'),
  playJumpTrail: document.getElementById('play-jump-trail'),
  playEquation: document.getElementById('play-equation'),
  btnToggleHint: document.getElementById('btn-toggle-hint'),
  playHintBox: document.getElementById('play-hint-box'),
  playAdditionLine: document.getElementById('play-addition-line'),
  playHintGroups: document.getElementById('play-hint-groups'),
  choicesContainer: document.getElementById('choices-container'),
  keypadContainer: document.getElementById('keypad-container'),
  keypadDisplay: document.getElementById('keypad-display'),
  confettiLayer: document.getElementById('confetti-layer'),

  resultNewBadge: document.getElementById('result-new-badge'),
  resultPetEmoji: document.getElementById('result-pet-emoji'),
  resultStars: document.getElementById('result-stars'),
  resultTimeBanner: document.getElementById('result-time-banner'),
  resultTitle: document.getElementById('result-title'),
  resultCheer: document.getElementById('result-cheer'),
  btnChestTap: document.getElementById('btn-chest-tap'),
  chestMsg: document.getElementById('chest-msg'),
  resultTime: document.getElementById('result-time'),
  resultScore: document.getElementById('result-score'),
  resultCombo: document.getElementById('result-combo'),
  resultCandies: document.getElementById('result-candies'),
  resultReviewBox: document.getElementById('result-review-box'),
  resultReviewList: document.getElementById('result-review-list'),
  btnResultRetry: document.getElementById('btn-result-retry'),
  btnResultNext: document.getElementById('btn-result-next'),

  playgroundCandies: document.getElementById('playground-candies'),
  playgroundStage: document.getElementById('playground-stage'),
  collectionCount: document.getElementById('collection-count'),
  collectionGrid: document.getElementById('collection-grid'),

  songCandies: document.getElementById('song-candies'),
  songDanChips: document.getElementById('song-dan-chips'),
  songModeSing: document.getElementById('song-mode-sing'),
  songModeBlank: document.getElementById('song-mode-blank'),
  songModeYoutube: document.getElementById('song-mode-youtube'),
  songTempoRow: document.getElementById('song-tempo-row'),
  songYoutubeBox: document.getElementById('song-youtube-box'),
  songYtIframe: document.getElementById('song-yt-iframe'),
  songYtLink: document.getElementById('song-yt-link'),
  songStage: document.getElementById('song-stage'),
  songBottomBar: document.getElementById('song-bottom-bar'),
  songPetAvatar: document.getElementById('song-pet-avatar'),
  songPetHat: document.getElementById('song-pet-hat'),
  songPetEmoji: document.getElementById('song-pet-emoji'),
  songEquation: document.getElementById('song-equation'),
  songWords: [
    document.getElementById('song-word-0'),
    document.getElementById('song-word-1'),
    document.getElementById('song-word-2')
  ],
  songStatusMsg: document.getElementById('song-status-msg'),
  songDots: document.getElementById('song-dots'),
  songChoices: document.getElementById('song-choices'),
  btnSongPlay: document.getElementById('btn-song-play'),

  magicCandies: document.getElementById('magic-candies'),
  btnMagicFree: document.getElementById('btn-magic-free'),
  btnMagicQuiz: document.getElementById('btn-magic-quiz'),
  magicSpeech: document.getElementById('magic-speech'),
  leftHandFingers: document.getElementById('left-hand-fingers'),
  rightHandFingers: document.getElementById('right-hand-fingers'),
  magicEq: document.getElementById('magic-eq'),
  magicBreakdown: document.getElementById('magic-breakdown'),
  magicQuizChoices: document.getElementById('magic-quiz-choices')
};

let currentView = 'landing';
const bgmAudio = typeof Audio !== 'undefined' ? new Audio('./songs/bgm.mp3?v=20') : null;
let bgmUnlocked = false;

if (bgmAudio) {
  bgmAudio.loop = true;
  bgmAudio.volume = 0.28;
  bgmAudio.preload = 'auto';
}

function syncBgmState() {
  if (!bgmAudio) return;
  const shouldPlay =
    bgmUnlocked &&
    progress.settings.sfx &&
    currentView !== 'song' &&
    currentView !== 'english' &&
    currentView !== 'piano' &&
    currentView !== 'korean' &&
    !document.hidden;
  if (shouldPlay) {
    if (bgmAudio.paused) {
      bgmAudio.play().catch(() => {});
    }
  } else if (!bgmAudio.paused) {
    bgmAudio.pause();
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    syncBgmState();
    if (document.hidden && songState.playing) {
      stopSong(true);
    }
    if (balloonGame && !document.hidden) {
      balloonGame.lastTs = 0;
    }
  });
}

if (!history.state || !history.state.view) {
  history.replaceState({ view: 'landing' }, '');
}

function syncCandyDisplays() {
  const val = String(Number(progress.candies) || 0);
  if (el.landingCandies) el.landingCandies.textContent = val;
  if (el.totalCandies) el.totalCandies.textContent = val;
  if (el.playgroundCandies) el.playgroundCandies.textContent = val;
  if (el.songCandies) el.songCandies.textContent = val;
  if (el.magicCandies) el.magicCandies.textContent = val;
  const engC = document.getElementById('eng-candies');
  if (engC) engC.textContent = val;
  const drawC = document.getElementById('draw-candies');
  if (drawC) drawC.textContent = val;
  const clockC = document.getElementById('clock-candies');
  if (clockC) clockC.textContent = val;
  const pianoC = document.getElementById('piano-candies');
  if (pianoC) pianoC.textContent = val;
  const korC = document.getElementById('korean-candies');
  if (korC) korC.textContent = val;
  const bossC = document.getElementById('boss-candies');
  if (bossC) bossC.textContent = val;
  const mathHubC = document.getElementById('math-hub-candies');
  if (mathHubC) mathHubC.textContent = val;
  const artHubC = document.getElementById('art-hub-candies');
  if (artHubC) artHubC.textContent = val;
  const vertC = document.getElementById('vertical-candies');
  if (vertC) vertC.textContent = val;
  const salonC = document.getElementById('salon-candies');
  if (salonC) salonC.textContent = val;
}

function persistProgress() {
  progress.candies = Math.max(0, Number(progress.candies) || 0);
  saveProgress(progress);
  syncCandyDisplays();
}

function clearSessionTimers() {
  if (session && session.timerId) {
    clearTimeout(session.timerId);
    session.timerId = null;
  }
  if (session && session.clockTimerId) {
    clearInterval(session.clockTimerId);
    session.clockTimerId = null;
  }
}

function getTotalStars() {
  const qs = progress.questStars || {};
  const questSum = Object.values(qs).reduce((a, b) => a + (Number(b) || 0), 0);
  if (questSum > 0) return questSum;
  return Object.values(progress.starsByDan || {}).reduce((a, b) => a + (Number(b) || 0), 0);
}

function isDanUnlocked(dan) {
  if (dan <= 1) return true;
  const prevStars = progress.questStars?.[`${dan - 1}_4`] || 0;
  return prevStars >= 1 || (progress.rescuedPets || []).includes(dan - 1);
}

function isQuestStepUnlocked(dan, step) {
  if (!isDanUnlocked(dan)) return false;
  if (step <= 1) return true;
  return (progress.questStars?.[`${dan}_${step - 1}`] || 0) >= 1;
}

function isDanAllFourCleared(dan) {
  return [1, 2, 3, 4].every((s) => (progress.questStars?.[`${dan}_${s}`] || 0) >= 1);
}

const danClearState = { dan: null, rewardClaimed: false };
let questUnlockBannerTimer = null;

function openDanClearModal(dan) {
  const modal = document.getElementById('dan-clear-modal');
  if (!modal) return;
  const pet = TABLE_MAP[dan] || TABLES[0];
  const danStars = [1, 2, 3, 4].reduce((sum, s) => sum + (progress.questStars?.[`${dan}_${s}`] || 0), 0);

  danClearState.dan = dan;
  danClearState.rewardClaimed = false;

  const titleEl = document.getElementById('dan-clear-title');
  const subEl = document.getElementById('dan-clear-sub');
  const duoEl = document.getElementById('dan-clear-duo');
  const badgesEl = document.getElementById('dan-clear-badges');
  const chestBtn = document.getElementById('btn-dan-clear-chest');
  const rewardMsg = document.getElementById('dan-clear-reward-msg');
  const nextBtn = document.getElementById('btn-dan-clear-next');

  if (titleEl) titleEl.textContent = `🎉 ${dan}단 완전 정복!`;
  if (subEl) subEl.textContent = `${pet.islandName}의 4개 징검다리를 모두 건넜어! 정말 대단해!`;
  if (duoEl) {
    duoEl.innerHTML = `<img src="./icons/hachiware.svg" alt="하치와레" /><span style="font-size:1.5rem;">🎉</span><img src="${pet.petIcon}" alt="${pet.petName}" />`;
  }
  if (badgesEl) {
    const stepIcons = [
      { s: 1, icon: '🎵' },
      { s: 2, icon: '🏃' },
      { s: 3, icon: '🃏' },
      { s: 4, icon: '👑' }
    ];
    badgesEl.innerHTML =
      stepIcons
        .map((it) => `<span class="dan-clear-badge">${it.icon} ${progress.questStars?.[`${dan}_${it.s}`] || 0}⭐</span>`)
        .join('') + `<span class="dan-clear-badge total">총 ${danStars}/12⭐</span>`;
  }
  if (chestBtn) {
    chestBtn.textContent = '🎁';
    chestBtn.classList.remove('opened');
  }
  if (rewardMsg) {
    rewardMsg.textContent = '대왕 보물상자를 톡! 눌러 하치와레 +20 보상을 받아봐!';
  }
  if (nextBtn) {
    nextBtn.textContent = dan < 9 ? `➡️ 다음 (${dan + 1}단 징검다리 시작!)` : '🏆 구구단 마스터! 탐험 지도로';
  }

  modal.classList.add('open');
  playFanfare(progress.settings.sfx);
  spawnConfetti(['🏆', '👑', 'HACHI', '⭐', '🎉']);
  if (progress.settings.voice) {
    speakKorean(`${dan}단 완전 정복! 정말 대단해!`, true);
  }
}

function claimDanClearReward() {
  if (!danClearState.dan || danClearState.rewardClaimed) return;
  danClearState.rewardClaimed = true;
  if (!progress.clearedDanRewards) progress.clearedDanRewards = [];
  if (!progress.clearedDanRewards.includes(danClearState.dan)) {
    progress.clearedDanRewards.push(danClearState.dan);
  }
  progress.candies += 20;
  persistProgress();
  playFever(progress.settings.sfx);
  spawnConfetti(['HACHI', '💎', '👑', '🎉', '⭐']);
  const chestBtn = document.getElementById('btn-dan-clear-chest');
  const rewardMsg = document.getElementById('dan-clear-reward-msg');
  if (chestBtn) {
    chestBtn.textContent = '🎊';
    chestBtn.classList.add('opened');
  }
  if (rewardMsg) {
    rewardMsg.innerHTML = `🎊 ${danClearState.dan}단 마스터 보상 하치와레 ${HACHI_IMG} +20개 획득!`;
  }
}

function maybeTriggerDanClear(dan) {
  if (!dan) return false;
  if (isDanAllFourCleared(dan) && !(progress.clearedDanRewards || []).includes(dan)) {
    openDanClearModal(dan);
    return true;
  }
  return false;
}

function openQuestMapAtDan(targetDan, showBanner = true) {
  clearSessionTimers();
  stopBridgeGame();
  stopMatchGame();
  stopBossGame();
  stopSong(false);
  selectedHomeTab = 'quest';
  renderHome();
  showView('home', false);
  if (history.state && history.state.view !== 'home') {
    history.replaceState({ view: 'home' }, '');
  }

  const banner = document.getElementById('quest-unlock-banner');
  if (banner && showBanner) {
    const pet = TABLE_MAP[targetDan];
    banner.textContent = `🎉 ${targetDan}단 징검다리 시작! ${pet ? `${pet.islandName}의 ` : ''}첫 번째 돌다리부터 건너보자!`;
    banner.style.display = 'block';
    if (questUnlockBannerTimer) clearTimeout(questUnlockBannerTimer);
    questUnlockBannerTimer = setTimeout(() => {
      banner.style.display = 'none';
      questUnlockBannerTimer = null;
    }, 6000);
  }

  requestAnimationFrame(() => {
    const block = document.querySelector(`.quest-island-block[data-island-dan="${targetDan}"]`);
    if (block) {
      block.scrollIntoView({ behavior: 'smooth', block: 'start' });
      block.classList.remove('just-unlocked');
      void block.offsetWidth;
      block.classList.add('just-unlocked');
      setTimeout(() => block.classList.remove('just-unlocked'), 2900);
    }
  });
}

const danClearChestBtn = document.getElementById('btn-dan-clear-chest');
if (danClearChestBtn) {
  danClearChestBtn.addEventListener('click', claimDanClearReward);
}

const danClearNextBtn = document.getElementById('btn-dan-clear-next');
if (danClearNextBtn) {
  danClearNextBtn.addEventListener('click', () => {
    claimDanClearReward();
    playTap(progress.settings.sfx);
    const modal = document.getElementById('dan-clear-modal');
    if (modal) modal.classList.remove('open');
    const finishedDan = danClearState.dan || 1;
    danClearState.dan = null;
    openQuestMapAtDan(finishedDan < 9 ? finishedDan + 1 : 9, true);
  });
}

function recordQuestStars(dan, step, stars) {
  if (!dan || !step) return false;
  if (!progress.questStars) progress.questStars = {};
  const key = `${dan}_${step}`;
  progress.questStars[key] = Math.max(progress.questStars[key] || 0, stars);
  let isNewPet = false;
  if (step === 4) {
    const prev = progress.starsByDan?.[dan] || 0;
    if (stars > prev) progress.starsByDan[dan] = stars;
    if (!progress.rescuedPets.includes(dan)) {
      progress.rescuedPets.push(dan);
      isNewPet = true;
    }
  }
  persistProgress();
  return isNewPet;
}

function formatElapsedShort(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function getTimeStarBannerData(elapsed, stars, th) {
  if (stars >= 3) {
    return {
      tier: 'tier-3',
      text: `⚡ 대단해! ${elapsed}초 만에 클리어해서 ⭐ 별 3개 획득!`
    };
  }
  if (stars === 2) {
    return {
      tier: 'tier-2',
      text: `👏 조금만 더! ${elapsed}초 걸렸어요! ${th.s3}초 안에 풀면 ⭐ 별 3개!`
    };
  }
  return {
    tier: 'tier-1',
    text: `💪 끝까지 해냈어! (${elapsed}초) 다음엔 ${th.s3}초 안에 도전해 ⭐ 별 3개 모아보자!`
  };
}

function launchQuestStep(dan, step) {
  activeQuestContext = { dan, step };
  if (step === 1) {
    songState.dan = dan;
    songState.mode = 'sing';
    songState.verseIndex = 0;
    songState.beatIndex = 0;
    renderSongUI();
    showView('song');
    el.songStatusMsg.textContent = `🎵 1단계! ${dan}단 노래를 끝까지 들으면 별 3개 + 2단계가 열려요!`;
  } else if (step === 2) {
    bridgeState.diff = 'normal';
    bridgeState.order = 'seq';
    bridgeState.dans = new Set([dan]);
    showView('bridge');
    startBridgeGame({ dan, step: 2 });
  } else if (step === 3) {
    matchState.mode = 'open';
    matchState.pairs = 4;
    matchState.dans = new Set([dan]);
    showView('match');
    startMatchGame({ dan, step: 3 });
  } else {
    startBossGame(dan, { dan, step: 4 });
  }
}

function showView(name, pushHistory = true) {
  if (name !== 'play') {
    clearSessionTimers();
  }
  if (name !== 'balloon' && typeof stopBalloonGame === 'function') {
    stopBalloonGame();
  }
  if (name !== 'bridge' && typeof stopBridgeGame === 'function') {
    stopBridgeGame();
  }
  if (name !== 'match' && typeof stopMatchGame === 'function') {
    stopMatchGame();
  }
  if (name !== 'boss' && typeof stopBossGame === 'function') {
    stopBossGame();
  }
  if (name !== 'song' && (currentView === 'song' || songState.playing || songState.pausedForBlank)) {
    stopSong(false);
    if (el.songYtIframe && el.songYtIframe.src) {
      el.songYtIframe.src = '';
    }
  }
  if (name !== 'english' && (currentView === 'english' || (typeof engState !== 'undefined' && engState.readingAll))) {
    if (typeof engState !== 'undefined') {
      engState.readRunId += 1;
      if (engState.readTimerId) {
        clearTimeout(engState.readTimerId);
        engState.readTimerId = null;
      }
      engState.readingAll = false;
    }
    stopEnglishSpeech();
  }
  if (name !== 'magic' && magicState.quizTimerId) {
    clearTimeout(magicState.quizTimerId);
    magicState.quizTimerId = null;
  }
  if (name !== 'drawing' && typeof stopMuseumLoop === 'function') {
    stopMuseumLoop();
  }
  if (name !== 'clock' && typeof clockState !== 'undefined') {
    if (clockState.timerId) {
      clearTimeout(clockState.timerId);
      clockState.timerId = null;
    }
    clockState.missionLocked = false;
  }
  if (name !== 'piano' && typeof stopPianoDemo === 'function') {
    stopPianoDemo();
  }
  if (name !== 'korean' && typeof korState !== 'undefined') {
    if (korState.chainTimerId) {
      clearTimeout(korState.chainTimerId);
      korState.chainTimerId = null;
    }
    if (korState.dictTimerId) {
      clearTimeout(korState.dictTimerId);
      korState.dictTimerId = null;
    }
    korState.chainLocked = false;
    korState.dictLocked = false;
    if (typeof stopDictationAudio === 'function') stopDictationAudio();
    if (currentView === 'korean') stopKoreanSpeech();
  }
  if (name !== 'vertical' && typeof stopVerticalTimers === 'function') {
    stopVerticalTimers();
  }
  if (name !== 'salon' && typeof stopSalonLoop === 'function') {
    stopSalonLoop();
  }
  currentView = name;
  Object.entries(views).forEach(([key, node]) => {
    node.classList.toggle('active', key === name);
  });
  syncCandyDisplays();
  syncBgmState();
  if (pushHistory && name !== 'landing' && history.state?.view !== name) {
    history.pushState({ view: name }, '');
  }
}

function renderLanding() {
  const totalStars = getTotalStars();
  const artworkCount = String((progress.artworks || []).length);
  if (el.landingCandies) el.landingCandies.textContent = String(progress.candies);
  if (el.landingMathStars) el.landingMathStars.textContent = String(totalStars);
  if (el.landingStars) el.landingStars.textContent = String(totalStars);
  if (el.landingPets) el.landingPets.textContent = String(progress.rescuedPets.length);
  if (el.landingWords) el.landingWords.textContent = String((progress.savedEnglishWords || []).length);
  if (el.landingArtworks) el.landingArtworks.textContent = artworkCount;
  if (el.hubArtworks) el.hubArtworks.textContent = artworkCount;
  if (el.landingClock) el.landingClock.textContent = String(progress.clockSolved || 0);
  if (el.landingVertical) el.landingVertical.textContent = String(progress.verticalSolved || 0);
  if (el.landingPiano) el.landingPiano.textContent = String(progress.pianoCleared || 0);
  if (el.landingKorean) el.landingKorean.textContent = String(progress.koreanSolved || 0);
  if (el.landingSalon) el.landingSalon.textContent = String(progress.salonCompleted || 0);
  if (el.btnLandingSfx) {
    el.btnLandingSfx.textContent = progress.settings.sfx ? '🔊' : '🔇';
    el.btnLandingSfx.classList.toggle('off', !progress.settings.sfx);
  }
}

let selectedLandingTab = 'study'; // 'study' | 'game'

function setLandingTab(tab = 'study') {
  selectedLandingTab = tab === 'game' ? 'game' : 'study';
  const studyTab = document.getElementById('tab-landing-study');
  const gameTab = document.getElementById('tab-landing-game');
  const studyPanel = document.getElementById('landing-panel-study');
  const gamePanel = document.getElementById('landing-panel-game');
  const heroTitle = document.getElementById('landing-hero-title');
  const heroSub = document.getElementById('landing-hero-sub');
  const isGame = selectedLandingTab === 'game';
  if (studyTab) {
    studyTab.classList.toggle('active', !isGame);
    studyTab.setAttribute('aria-selected', String(!isGame));
  }
  if (gameTab) {
    gameTab.classList.toggle('active', isGame);
    gameTab.setAttribute('aria-selected', String(isGame));
  }
  if (studyPanel) studyPanel.style.display = isGame ? 'none' : 'flex';
  if (gamePanel) gamePanel.style.display = isGame ? 'flex' : 'none';
  if (heroTitle) heroTitle.textContent = isGame ? '신나는 게임을 골라봐!' : '오늘은 어떤 공부를 할까?';
  if (heroSub) heroSub.textContent = isGame ? '미용실 · 그림 · 피아노 놀이방!' : '수학 · 국어 · 영어 공부방!';
}

function goMathHubFromUi() {
  clearSessionTimers();
  session = null;
  el.stageCard.classList.remove('fever');
  stopSong(false);
  if (typeof stopVerticalTimers === 'function') stopVerticalTimers();
  stopKoreanSpeech();
  renderLanding();
  showView('mathHub', false);
  if (history.state && history.state.view !== 'mathHub') {
    history.replaceState({ view: 'mathHub' }, '');
  }
}

function goArtHubFromUi() {
  goLandingFromUi('game');
}

function goLandingFromUi(tab = null) {
  if (tab === 'study' || tab === 'game') {
    setLandingTab(tab);
  }
  clearSessionTimers();
  session = null;
  el.stageCard.classList.remove('fever');
  stopSong(false);
  stopEnglishSpeech();
  if (typeof stopDictationAudio === 'function') stopDictationAudio();
  stopKoreanSpeech();
  renderLanding();
  showView('landing', false);
  if (history.state && history.state.view !== 'landing') {
    history.replaceState({ view: 'landing' }, '');
  }
}

function goHomeFromUi() {
  clearSessionTimers();
  session = null;
  el.stageCard.classList.remove('fever');
  stopSong(false);
  renderHome();
  showView('home', false);
  if (history.state && history.state.view !== 'home') {
    history.replaceState({ view: 'home' }, '');
  }
}

function updateAudioButtons() {
  el.btnToggleSfx.textContent = progress.settings.sfx ? '🔊' : '🔇';
  el.btnToggleSfx.classList.toggle('off', !progress.settings.sfx);
  el.btnToggleVoice.textContent = progress.settings.voice ? '🗣️' : '🤐';
  el.btnToggleVoice.classList.toggle('off', !progress.settings.voice);
}

function getEquippedEmoji(dan) {
  const accId = progress.equippedAccessory?.[dan] || 'none';
  return ACCESSORY_MAP[accId]?.emoji || '';
}

function renderPetImg(info) {
  return `<img src="${info.petIcon}" class="pet-img" alt="${info.petName}" />`;
}

const QUEST_STEP_DEFS = [
  { step: 1, label: '노래', icon: '🎵', left: 26, top: 25 },
  { step: 2, label: '징검다리', icon: '🏃', left: 72, top: 46 },
  { step: 3, label: '짝꿍', icon: '🃏', left: 28, top: 66 },
  { step: 4, label: '구출!', icon: '👑', left: 72, top: 85 }
];

function renderQuestMap() {
  if (!el.questMapContainer) return;
  const totalQuestStars = getTotalStars();
  if (el.questStarsCount) el.questStarsCount.textContent = String(totalQuestStars);
  if (el.questStarsFill) {
    const pct = Math.min(100, Math.round((totalQuestStars / 108) * 100));
    el.questStarsFill.style.width = `${pct}%`;
  }

  // Locate the furthest active frontier stone across unlocked dans
  let frontierDan = 1;
  let frontierStep = 1;
  for (let d = 1; d <= 9; d++) {
    if (!isDanUnlocked(d)) break;
    frontierDan = d;
    let foundOpen = false;
    for (let s = 1; s <= 4; s++) {
      if ((progress.questStars?.[`${d}_${s}`] || 0) === 0 && isQuestStepUnlocked(d, s)) {
        frontierStep = s;
        foundOpen = true;
        break;
      }
    }
    if (foundOpen) break;
    if (d < 9 && !isDanUnlocked(d + 1)) {
      frontierStep = 4;
      break;
    }
    frontierStep = 0;
  }

  el.questMapContainer.innerHTML = '';
  TABLES.forEach((t) => {
    const unlocked = isDanUnlocked(t.dan);
    const danStars = [1, 2, 3, 4].reduce((sum, s) => sum + (progress.questStars?.[`${t.dan}_${s}`] || 0), 0);
    const bossDone = (progress.questStars?.[`${t.dan}_4`] || 0) >= 1;

    const block = document.createElement('div');
    block.className = `quest-island-block${unlocked ? '' : ' locked'}`;
    block.dataset.islandDan = String(t.dan);
    block.style.background = t.color;

    if (!unlocked) {
      block.innerHTML = `
        <div class="quest-island-head">
          <div class="quest-island-title-wrap">
            <img src="${t.petIcon}" class="quest-island-icon" alt="${t.petName}" />
            <div>
              <div class="quest-island-title">🔒 ${t.dan}단 · ${t.islandName}</div>
              <div class="quest-island-sub">${t.dan - 1}단 보스를 구출하면 열려요!</div>
            </div>
          </div>
          <span class="badge-pill" style="opacity:0.7;">0 / 12 ⭐</span>
        </div>
      `;
      el.questMapContainer.appendChild(block);
      return;
    }

    const head = document.createElement('div');
    head.className = 'quest-island-head';
    head.innerHTML = `
      <div class="quest-island-title-wrap">
        <img src="${t.petIcon}" class="quest-island-icon" alt="${t.petName}" />
        <div>
          <div class="quest-island-title">${bossDone ? '✅ ' : ''}${t.dan}단 · ${t.islandName}</div>
          <div class="quest-island-sub">${bossDone ? `${t.petName} 구출 완료!` : `${t.petName} 구출 작전!`}</div>
        </div>
      </div>
      <div class="quest-head-actions">
        ${isDanAllFourCleared(t.dan) ? '<span class="dan-master-pill">🏆 완주!</span>' : ''}
        ${!bossDone ? `<button type="button" class="quest-skip-btn" data-qskip="${t.dan}">⚡ 바로 보스전</button>` : ''}
        <span class="badge-pill">${danStars}/12 ⭐</span>
      </div>
    `;
    const skipBtn = head.querySelector('[data-qskip]');
    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        playTap(progress.settings.sfx);
        launchQuestStep(t.dan, 4);
      });
    }
    block.appendChild(head);

    const sceneWrap = document.createElement('div');
    sceneWrap.className = 'quest-river-scene';
    sceneWrap.innerHTML = `
      <svg class="quest-river-svg" viewBox="0 0 320 430" preserveAspectRatio="none" aria-hidden="true">
        <path d="M 38 -10 C 12 85, 290 120, 276 215 C 262 305, 24 305, 62 440" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="56" stroke-linecap="round" />
        <path d="M 83 108 C 165 108, 230 138, 230 198 C 230 252, 90 232, 90 284 C 90 338, 165 366, 230 366" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="5" stroke-dasharray="10 10" stroke-linecap="round" />
        <circle cx="46" cy="182" r="4" fill="rgba(255,255,255,0.55)" />
        <circle cx="274" cy="276" r="5" fill="rgba(255,255,255,0.55)" />
        <path d="M 136 156 Q 146 149 156 156" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="2.5" stroke-linecap="round" />
        <path d="M 178 256 Q 188 249 198 256" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="2.5" stroke-linecap="round" />
        <path d="M 134 374 Q 144 367 154 374" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="2.5" stroke-linecap="round" />
      </svg>
      <div class="quest-goal-pet${bossDone ? ' rescued' : ''}">
        <img src="${t.petIcon}" alt="${t.petName}" />
        <span>${bossDone ? '고마워! 💖' : '구해줘!'}</span>
      </div>
    `;

    QUEST_STEP_DEFS.forEach((def) => {
      const stars = progress.questStars?.[`${t.dan}_${def.step}`] || 0;
      const isDone = stars > 0;
      const stepUnlocked = isQuestStepUnlocked(t.dan, def.step) || isDone;
      const isCurrent = t.dan === frontierDan && def.step === frontierStep;
      const showWalkerHere =
        isCurrent || (frontierStep === 0 && t.dan === frontierDan && def.step === 4);

      const node = document.createElement('div');
      node.className = 'quest-pebble-node';
      node.style.left = `${def.left}%`;
      node.style.top = `${def.top}%`;

      if (showWalkerHere) {
        const walker = document.createElement('div');
        walker.className = 'quest-walker';
        walker.innerHTML = `
          <span class="quest-walker-tag">${isCurrent ? '도전!' : '완료!'}</span>
          <img src="./icons/hachiware.svg" alt="하치와레" />
        `;
        node.appendChild(walker);
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.qdan = String(t.dan);
      btn.dataset.qstep = String(def.step);
      btn.className = `quest-pebble-btn ${isCurrent ? 'current' : isDone ? 'done' : stepUnlocked ? 'open' : 'locked'}`;
      btn.setAttribute('aria-label', `${t.dan}단 ${def.step}단계 ${def.label} 별 ${stars}개`);
      btn.innerHTML = `<span class="quest-pebble-icon">${stepUnlocked ? def.icon : '🔒'}</span>`;

      btn.addEventListener('click', () => {
        if (!stepUnlocked) {
          playWrong(progress.settings.sfx);
          btn.classList.remove('pebble-shake');
          void btn.offsetWidth;
          btn.classList.add('pebble-shake');
          return;
        }
        playTap(progress.settings.sfx);
        btn.classList.add('hop-launch');
        setTimeout(() => {
          btn.classList.remove('hop-launch');
          launchQuestStep(t.dan, def.step);
        }, 140);
      });

      const starsWrap = document.createElement('div');
      starsWrap.className = 'quest-pebble-stars';
      starsWrap.innerHTML = [1, 2, 3]
        .map((i) => `<span class="q-star ${i <= stars ? 'earned' : 'empty'}">★</span>`)
        .join('');

      const labelEl = document.createElement('div');
      labelEl.className = 'quest-pebble-label';
      labelEl.innerHTML = `${def.step}. ${def.label}${isDone && stars < 3 ? ' <em class="q-retry">3별!</em>' : ''}`;

      node.appendChild(btn);
      node.appendChild(starsWrap);
      node.appendChild(labelEl);
      sceneWrap.appendChild(node);
    });

    block.appendChild(sceneWrap);
    el.questMapContainer.appendChild(block);
  });
}

function renderHome() {
  const totalStars = getTotalStars();
  el.totalStars.textContent = String(totalStars);
  el.totalCandies.textContent = String(progress.candies);
  el.petCount.textContent = String(progress.rescuedPets.length);
  updateAudioButtons();

  if (el.tabHomeQuest) el.tabHomeQuest.classList.toggle('active', selectedHomeTab === 'quest');
  if (el.tabHomeFree) el.tabHomeFree.classList.toggle('active', selectedHomeTab === 'free');
  if (el.homeQuestPanel) el.homeQuestPanel.style.display = selectedHomeTab === 'quest' ? 'flex' : 'none';
  if (el.homeFreePanel) el.homeFreePanel.style.display = selectedHomeTab === 'free' ? 'block' : 'none';

  renderQuestMap();

  el.tabJump.classList.toggle('active', selectedHomeMode === 'jump');
  el.tabBattle.classList.toggle('active', selectedHomeMode === 'battle');

  el.islandGrid.innerHTML = '';
  TABLES.forEach((t) => {
    const stars = Math.max(progress.starsByDan[t.dan] || 0, progress.questStars?.[`${t.dan}_4`] || 0);
    const rescued = progress.rescuedPets.includes(t.dan);

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'island-card';
    card.style.background = t.color;
    card.dataset.dan = String(t.dan);

    const starsHtml = [1, 2, 3]
      .map((idx) => `<span class="${idx <= stars ? 'earned' : ''}">★</span>`)
      .join('');

    card.innerHTML = `
      ${rescued ? '<span class="rescued-pill">구출 완료</span>' : ''}
      <div class="island-pet">${renderPetImg(t)}</div>
      <div class="island-dan">${t.dan}단</div>
      <div class="island-name">${t.islandName} · ${t.petName}</div>
      <div class="island-stars" aria-label="별 ${stars}개">${starsHtml}</div>
    `;

    card.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      activeQuestContext = null;
      if (selectedHomeMode === 'battle') {
        startBossGame(t.dan, null);
      } else {
        startTableSession(t.dan, selectedHomeMode);
      }
    });

    el.islandGrid.appendChild(card);
  });
}

function renderMixSetup() {
  el.mixBestLabel.textContent = String(progress.mixBestScore || 0);
  el.mixDanChips.innerHTML = '';

  [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((dan) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `dan-chip ${selectedMixDans.has(dan) ? 'selected' : ''}`;
    btn.textContent = `${dan}단`;
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      if (selectedMixDans.has(dan)) {
        if (selectedMixDans.size > 1) {
          selectedMixDans.delete(dan);
        }
      } else {
        selectedMixDans.add(dan);
      }
      renderMixSetup();
    });
    el.mixDanChips.appendChild(btn);
  });
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function updatePlayStarBar() {
  if (!session) return;
  const th = session.starThresholds || STAR_THRESHOLDS.battle;
  const stars = calcTimeStars(session.elapsedSec, th.s3, th.s2);
  if (el.playElapsed) el.playElapsed.textContent = formatElapsedShort(session.elapsedSec);
  if (el.playLiveStars) el.playLiveStars.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  if (el.playTargetLabel) el.playTargetLabel.textContent = `목표 ${th.s3}초`;
}

function startPlayClock() {
  if (!session) return;
  if (session.clockTimerId) clearInterval(session.clockTimerId);
  updatePlayStarBar();
  session.clockTimerId = setInterval(() => {
    if (!session || document.hidden) return;
    session.elapsedSec += 1;
    updatePlayStarBar();
  }, 1000);
}

function startTableSession(dan, mode, questCtx = null) {
  clearSessionTimers();
  const bs = mode === 'jump'
    ? [1, 2, 3, 4, 5, 6, 7, 8, 9]
    : shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);

  const queue = bs.map((b, idx) => ({
    id: `${dan}x${b}_${idx}`,
    dan,
    b,
    requeuedCount: 0,
    countedDone: false
  }));

  session = {
    mode, // 'jump' | 'battle' | 'mix'
    dan,
    questCtx,
    starThresholds: STAR_THRESHOLDS[mode] || STAR_THRESHOLDS.battle,
    elapsedSec: 0,
    clockTimerId: null,
    queue,
    initialTotal: queue.length,
    completedUnique: 0,
    combo: 0,
    maxCombo: 0,
    mistakes: 0,
    earnedCandies: 0,
    mistakeMap: new Map(),
    firstTryCorrect: 0,
    hintOpen: mode === 'jump',
    locked: false,
    keypadValue: '',
    currentChoices: [],
    timerId: null
  };

  showView('play');
  startPlayClock();
  renderCurrentQuestion();
}

function startMixSession() {
  clearSessionTimers();
  activeQuestContext = null;
  const dans = [...selectedMixDans].sort((a, b) => a - b);
  const pool = [];
  for (const d of dans) {
    for (let b = 1; b <= 9; b++) {
      pool.push({ dan: d, b });
    }
  }
  if (pool.length < 10 && pool.length > 0) {
    const extra = pool[Math.floor(Math.random() * pool.length)];
    pool.push({ ...extra });
  }
  const picked = shuffle(pool).slice(0, 10).map((item, idx) => ({
    id: `mix_${item.dan}x${item.b}_${idx}`,
    dan: item.dan,
    b: item.b,
    requeuedCount: 0,
    countedDone: false
  }));

  session = {
    mode: 'mix',
    dan: null,
    questCtx: null,
    starThresholds: STAR_THRESHOLDS.mix,
    elapsedSec: 0,
    clockTimerId: null,
    queue: picked,
    initialTotal: picked.length,
    completedUnique: 0,
    combo: 0,
    maxCombo: 0,
    mistakes: 0,
    earnedCandies: 0,
    mistakeMap: new Map(),
    firstTryCorrect: 0,
    hintOpen: false,
    locked: false,
    keypadValue: '',
    currentChoices: [],
    timerId: null
  };

  showView('play');
  startPlayClock();
  renderCurrentQuestion();
}

function renderJumpTrail(dan, b, showAnswer = false, forceOpen = false) {
  const shouldShow = session && (session.mode === 'jump' || forceOpen);
  el.playJumpTrail.classList.toggle('open', Boolean(shouldShow));
  if (!shouldShow) {
    el.playJumpTrail.innerHTML = '';
    return;
  }

  const startK = Math.max(0, b - 3);
  const nodes = [];
  for (let k = startK; k < b; k++) {
    nodes.push(`<span class="jump-stone">${dan * k}</span>`);
    nodes.push(`<span class="jump-arrow">+${dan}→</span>`);
  }
  nodes.push(`<span class="jump-stone target">${showAnswer ? dan * b : '?'}</span>`);
  el.playJumpTrail.innerHTML = nodes.join('');
}

function renderHint(dan, b, showAnswer = false) {
  const info = TABLE_MAP[dan] || TABLES[0];
  el.playAdditionLine.textContent = getRepeatedAdditionText(dan, b, showAnswer);
  el.playHintGroups.innerHTML = '';
  for (let g = 0; g < b; g++) {
    const pill = document.createElement('span');
    pill.className = 'hint-group-pill';
    pill.textContent = info.hintEmoji.repeat(dan);
    el.playHintGroups.appendChild(pill);
  }
  el.playHintBox.classList.toggle('open', session.hintOpen);
  el.btnToggleHint.textContent = session.hintOpen ? '🙈 힌트 닫기' : '👀 그림 힌트';
}

function renderInputArea(q) {
  const mode = progress.settings.inputMode;
  el.btnToggleInput.textContent = mode === 'choice' ? '🔢 숫자판' : '🔘 보기';

  if (mode === 'choice') {
    el.choicesContainer.style.display = 'grid';
    el.keypadContainer.style.display = 'none';
    el.choicesContainer.innerHTML = '';

    session.currentChoices = generateChoices(q.dan, q.b);
    session.currentChoices.forEach((val) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.textContent = String(val);
      btn.addEventListener('click', () => handleAnswer(val, btn));
      el.choicesContainer.appendChild(btn);
    });
  } else {
    el.choicesContainer.style.display = 'none';
    el.keypadContainer.style.display = 'flex';
    session.keypadValue = '';
    updateKeypadDisplay();
  }
}

function updateKeypadDisplay() {
  if (!session) return;
  if (session.keypadValue === '') {
    el.keypadDisplay.textContent = '정답을 눌러봐';
    el.keypadDisplay.classList.add('empty');
  } else {
    el.keypadDisplay.textContent = session.keypadValue;
    el.keypadDisplay.classList.remove('empty');
  }
}

function triggerPetAnim(cls) {
  el.playPetAvatar.classList.remove('jump', 'shake');
  void el.playPetAvatar.offsetWidth;
  el.playPetAvatar.classList.add(cls);
}

function spawnConfetti(icons = ['⭐', '✨', '🎉', '💛', '🌟']) {
  for (let i = 0; i < 12; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    const token = icons[i % icons.length];
    if (token === 'HACHI') {
      piece.innerHTML = HACHI_IMG;
    } else {
      piece.textContent = token;
    }
    const startX = 40 + Math.random() * 20;
    const startY = 38 + Math.random() * 14;
    const tx = (Math.random() - 0.5) * 240;
    const ty = -70 - Math.random() * 150;
    const rot = `${Math.round((Math.random() - 0.5) * 320)}deg`;
    piece.style.left = `${startX}%`;
    piece.style.top = `${startY}%`;
    piece.style.setProperty('--tx', `${tx}px`);
    piece.style.setProperty('--ty', `${ty}px`);
    piece.style.setProperty('--rot', rot);
    el.confettiLayer.appendChild(piece);
    setTimeout(() => piece.remove(), 900);
  }
}

function updateComboDisplay() {
  const isFever = session && session.mode !== 'jump' && session.combo >= 3;
  el.stageCard.classList.toggle('fever', Boolean(isFever));

  if (isFever) {
    el.playComboBadge.innerHTML = `🔥 피버! ${HACHI_IMG}×2`;
    el.playComboBadge.classList.add('show');
  } else if (session && session.combo >= 2) {
    el.playComboBadge.textContent = `🔥 ${session.combo}콤보`;
    el.playComboBadge.classList.add('show');
  } else {
    el.playComboBadge.classList.remove('show');
  }
}

function renderCurrentQuestion() {
  if (!session || session.queue.length === 0) {
    finishSession();
    return;
  }

  session.locked = false;
  const q = session.queue[0];
  const info = TABLE_MAP[q.dan] || TABLES[0];

  const modeLabel = session.mode === 'jump' ? '점프' : session.mode === 'battle' ? '구출' : '섞어 풀기';
  el.playTitleBadge.textContent = session.dan ? `${session.dan}단 ${modeLabel}` : modeLabel;

  const doneCount = Math.min(session.completedUnique + 1, session.initialTotal);
  el.playProgressBadge.textContent = `${doneCount} / ${session.initialTotal}`;
  const pct = Math.round((session.completedUnique / session.initialTotal) * 100);
  el.playProgressFill.style.width = `${pct}%`;

  updateComboDisplay();

  el.playPetEmoji.innerHTML = renderPetImg(info);
  el.playPetHat.textContent = getEquippedEmoji(q.dan);
  el.playEquation.textContent = `${q.dan} × ${q.b} = ?`;

  if (q.requeuedCount > 0) {
    el.playSpeech.textContent = `아까 만났던 문제야! ${q.dan}씩 ${q.b}번, 천천히 생각해 보자!`;
  } else if (session.mode === 'jump') {
    if (q.b === 1) {
      el.playSpeech.textContent = `${info.hintEmoji} ${q.dan}개씩 1묶음! 점프 놀이 출발!`;
    } else {
      el.playSpeech.textContent = `${q.dan * (q.b - 1)}에서 ${q.dan}만큼 점프하면 얼마일까?`;
    }
  } else {
    el.playSpeech.textContent = `${info.petName}: ${q.dan} × ${q.b} 의 정답을 맞혀줘!`;
  }

  if (session.mode === 'jump') {
    session.hintOpen = true;
  }
  renderJumpTrail(q.dan, q.b, false, false);
  renderHint(q.dan, q.b, false);
  renderInputArea(q);

  if (progress.settings.voice) {
    speakKorean(getGugudanPromptSpeech(q.dan, q.b), true);
  }
}

function handleAnswer(value, clickedBtn = null) {
  if (!session || session.locked || session.queue.length === 0) return;

  const q = session.queue[0];
  const ans = q.dan * q.b;
  const isCorrect = Number(value) === ans;

  if (isCorrect) {
    session.locked = true;
    session.combo += 1;
    if (session.combo > session.maxCombo) session.maxCombo = session.combo;

    if (q.requeuedCount === 0) {
      session.firstTryCorrect += 1;
    }

    const isFeverNow = session.mode !== 'jump' && session.combo >= 3;
    const candyGain = isFeverNow ? 4 : 2;
    session.earnedCandies += candyGain;
    progress.candies += candyGain;
    persistProgress();

    if (clickedBtn) clickedBtn.classList.add('correct-flash');
    if (session.mode !== 'jump' && session.combo === 3) {
      playFever(progress.settings.sfx);
    } else {
      playCorrect(session.combo, progress.settings.sfx);
    }

    updateComboDisplay();
    triggerPetAnim('jump');
    spawnConfetti(isFeverNow ? ['🔥', 'HACHI', '⭐', '✨'] : ['⭐', '✨', '🎉', 'HACHI']);

    renderJumpTrail(q.dan, q.b, true, session.mode === 'jump');
    if (session.hintOpen) {
      renderHint(q.dan, q.b, true);
    }

    const chant = getGugudanChant(q.dan, q.b);
    const tip = getLogicTip(q.dan, q.b);
    el.playEquation.textContent = `${q.dan} × ${q.b} = ${ans}`;
    el.playSpeech.innerHTML = `정답! ${tip} (+${HACHI_IMG}${candyGain})`;

    if (progress.settings.voice) {
      speakKorean(`${chant}! 정답!`, true);
    }

    session.queue.shift();
    if (!q.countedDone) {
      q.countedDone = true;
      session.completedUnique += 1;
    }

    clearSessionTimers();
    session.timerId = setTimeout(() => {
      if (session) renderCurrentQuestion();
    }, 950);
  } else {
    session.locked = true;
    session.combo = 0;
    session.mistakes += 1;
    updateComboDisplay();

    if (clickedBtn) clickedBtn.classList.add('wrong-flash');
    playWrong(progress.settings.sfx);
    triggerPetAnim('shake');

    const key = `${q.dan}×${q.b}`;
    if (!session.mistakeMap.has(key)) {
      session.mistakeMap.set(key, { dan: q.dan, b: q.b, ans });
    }

    session.hintOpen = true;
    renderJumpTrail(q.dan, q.b, true, true);
    renderHint(q.dan, q.b, true);
    el.playSpeech.textContent =
      q.b > 1
        ? `아깝다! ${q.dan * (q.b - 1)}에 ${q.dan}을 더하면 ${ans}야! 그림을 보고 다시 해보자.`
        : `아깝다! ${q.dan}개씩 1묶음은 ${ans}야!`;

    if (progress.settings.voice) {
      speakKorean(`아깝다! ${getGugudanChant(q.dan, q.b)}!`, true);
    }

    clearSessionTimers();
    if (session.mode !== 'jump' && q.requeuedCount < 2) {
      const current = session.queue.shift();
      current.requeuedCount += 1;
      const insertAt = Math.min(2, session.queue.length);
      session.queue.splice(insertAt, 0, current);

      session.timerId = setTimeout(() => {
        if (session) renderCurrentQuestion();
      }, 1600);
    } else {
      session.timerId = setTimeout(() => {
        if (!session) return;
        session.locked = false;
        if (clickedBtn) clickedBtn.classList.remove('wrong-flash');
        session.keypadValue = '';
        updateKeypadDisplay();
      }, 700);
    }
  }
}

function finishSession() {
  if (!session) return;
  clearSessionTimers();
  const finished = session;
  session = null;
  el.stageCard.classList.remove('fever');

  playFanfare(progress.settings.sfx);
  spawnConfetti();

  const th = finished.starThresholds || STAR_THRESHOLDS.battle;
  const stars = calcTimeStars(finished.elapsedSec || 0, th.s3, th.s2);
  const banner = getTimeStarBannerData(finished.elapsedSec || 0, stars, th);

  let isNewPet = false;
  const info = finished.dan ? TABLE_MAP[finished.dan] : TABLES[0];

  if (finished.questCtx) {
    isNewPet = recordQuestStars(finished.questCtx.dan, finished.questCtx.step, stars);
  } else if (finished.mode === 'battle' && finished.dan) {
    isNewPet = recordQuestStars(finished.dan, 4, stars);
  } else if (finished.mode === 'jump' && finished.dan) {
    recordQuestStars(finished.dan, 2, stars);
  } else if (finished.mode === 'mix') {
    const score = finished.firstTryCorrect * 10;
    if (score > (progress.mixBestScore || 0)) {
      progress.mixBestScore = score;
      persistProgress();
    }
  }

  chestState = {
    taps: 0,
    opened: false,
    baseEarned: finished.earnedCandies,
    bonus: 0
  };
  el.btnChestTap.textContent = '🎁';
  el.btnChestTap.classList.remove('opened');
  el.chestMsg.textContent = '보물상자를 3번 톡톡 눌러 열어봐! (0/3)';

  el.resultNewBadge.style.display = isNewPet ? 'inline-block' : 'none';
  el.resultPetEmoji.innerHTML = finished.dan ? renderPetImg(info) : '<span style="font-size:4rem;">🏆</span>';
  el.resultStars.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  if (el.resultTimeBanner) {
    el.resultTimeBanner.className = `result-time-banner ${banner.tier}`;
    el.resultTimeBanner.textContent = banner.text;
  }

  if (finished.mode === 'jump') {
    el.resultTitle.textContent = `${finished.dan}단 점프 놀이 완료!`;
    el.resultCheer.textContent = `${finished.dan}씩 커지는 규칙을 완벽하게 알았구나!`;
  } else if (finished.mode === 'battle') {
    el.resultTitle.textContent = `${finished.dan}단 펫 구출 완료!`;
    el.resultCheer.textContent = info.cheer;
  } else {
    el.resultTitle.textContent = '섞어 풀기 도전 완료!';
    el.resultCheer.textContent = '여러 단을 섞어도 척척 풀어내는구나!';
  }

  if (el.resultTime) el.resultTime.textContent = `${finished.elapsedSec || 0}초`;
  el.resultScore.textContent = `${finished.firstTryCorrect} / ${finished.initialTotal}`;
  el.resultCombo.textContent = `🔥 ${finished.maxCombo}`;
  el.resultCandies.innerHTML = `${HACHI_IMG} +${finished.earnedCandies}`;

  if (finished.mistakeMap.size > 0) {
    el.resultReviewBox.style.display = 'block';
    el.resultReviewList.innerHTML = '';
    finished.mistakeMap.forEach((m) => {
      const pill = document.createElement('span');
      pill.className = 'review-pill';
      pill.textContent = `${m.dan} × ${m.b} = ${m.ans}`;
      el.resultReviewList.appendChild(pill);
    });
  } else {
    el.resultReviewBox.style.display = 'none';
  }

  if (finished.questCtx) {
    const { dan, step } = finished.questCtx;
    if (step < 4) {
      el.btnResultNext.style.display = 'inline-flex';
      el.btnResultNext.textContent = step === 2 ? '➡️ 3단계: 짝꿍 게임!' : '➡️ 4단계: 보스 구출!';
      el.btnResultNext.onclick = () => {
        playTap(progress.settings.sfx);
        launchQuestStep(dan, step + 1);
      };
    } else if (dan < 9) {
      el.btnResultNext.style.display = 'inline-flex';
      el.btnResultNext.textContent = `➡️ ${dan + 1}단 징검다리 시작!`;
      el.btnResultNext.onclick = () => {
        playTap(progress.settings.sfx);
        openQuestMapAtDan(dan + 1, true);
      };
    } else {
      el.btnResultNext.style.display = 'none';
    }
  } else if (finished.dan) {
    const idx = TABLES.findIndex((t) => t.dan === finished.dan);
    const nextTable = TABLES[idx + 1];
    if (nextTable) {
      el.btnResultNext.style.display = 'inline-flex';
      el.btnResultNext.textContent = `➡️ 다음: ${nextTable.dan}단 (${nextTable.petName})`;
      el.btnResultNext.onclick = () => {
        playTap(progress.settings.sfx);
        startTableSession(nextTable.dan, finished.mode);
      };
    } else {
      el.btnResultNext.style.display = 'none';
    }
  } else {
    el.btnResultNext.style.display = 'none';
  }

  if (el.btnResultRetry) {
    el.btnResultRetry.textContent = stars < 3 ? '🔄 별 3개 다시 도전!' : '🔄 다시 하기';
    el.btnResultRetry.onclick = () => {
      playTap(progress.settings.sfx);
      if (finished.mode === 'mix') {
        startMixSession();
      } else {
        startTableSession(finished.dan, finished.mode, finished.questCtx);
      }
    };
  }

  showView('result');
}

function renderPlayground(customSpeech = null) {
  el.playgroundCandies.textContent = String(progress.candies);
  el.collectionCount.textContent = String(progress.rescuedPets.length);

  if (!selectedPlaygroundDan || !progress.rescuedPets.includes(selectedPlaygroundDan)) {
    selectedPlaygroundDan = progress.rescuedPets[0] ?? null;
  }

  if (!selectedPlaygroundDan) {
    el.playgroundStage.innerHTML = `
      <div style="font-size: 3rem; line-height: 1.1;">🥚</div>
      <div style="font-size: 1.05rem; margin-top: 6px;">아직 놀이터에 친구가 없어!</div>
      <p style="margin: 4px 0 0; font-size: 0.85rem; color: var(--text-sub);">
        홈에서 <b>⚡ 펫 구출</b>로 한 단을 클리어하면<br />여기서 간식을 주고 모자로 꾸며줄 수 있어!
      </p>
    `;
  } else {
    const pet = TABLE_MAP[selectedPlaygroundDan];
    const feeds = progress.petLevels[pet.dan] || 0;
    const lv = getPetLevelInfo(feeds);
    const hatEmoji = getEquippedEmoji(pet.dan);
    const speech = customSpeech || `${pet.petName}: 하치와레 간식 줄래? 아니면 쓰다듬어 줘!`;

    el.playgroundStage.innerHTML = `
      <div class="pg-hero">
        <div id="pg-avatar" class="pg-avatar" style="background: ${pet.color};">
          <span class="pet-hat">${hatEmoji}</span>
          <span class="pg-pet-wrap">${renderPetImg(pet)}</span>
        </div>
        <div style="flex: 1;">
          <div style="font-size: 1.15rem;">
            ${pet.petName}
            <span class="pg-level-pill">${lv.label}</span>
          </div>
          <div id="pg-speech" class="speech-bubble" style="margin-top: 5px; min-height: 38px; font-size: 0.85rem;">
            ${speech}
          </div>
        </div>
      </div>

      <div class="pg-actions">
        <button id="btn-pg-pet" class="btn-chunky secondary" type="button">✋ 쓰다듬기 (무료)</button>
        <button id="btn-pg-feed" class="btn-chunky green" type="button">🍰 간식 주기 (${HACHI_IMG} 5)</button>
      </div>

      <div id="accessory-shelf" class="accessory-shelf"></div>
    `;

    document.getElementById('btn-pg-pet').addEventListener('click', () => {
      playHeart(progress.settings.sfx);
      spawnConfetti(['💕', '💖', '✨']);
      speakKorean(pet.cheer, progress.settings.voice);
      renderPlayground(`${pet.petName}: 헤헤, 기분 좋아! 고마워! 💕`);
    });

    document.getElementById('btn-pg-feed').addEventListener('click', () => {
      if (progress.candies < 5) {
        playWrong(progress.settings.sfx);
        renderPlayground(`하치와레가 부족해! 구구단 놀이로 하치와레 ${HACHI_IMG}를 모아보자!`);
        return;
      }
      const prevLv = getPetLevelInfo(progress.petLevels[pet.dan] || 0).level;
      progress.candies -= 5;
      progress.petLevels[pet.dan] = (progress.petLevels[pet.dan] || 0) + 1;
      persistProgress();
      const nextLv = getPetLevelInfo(progress.petLevels[pet.dan]).level;

      if (nextLv > prevLv) {
        playFanfare(progress.settings.sfx);
        spawnConfetti(['🎉', '👑', '💖', '⭐']);
        renderPlayground(`축하해! ${pet.petName}가 ${getPetLevelInfo(progress.petLevels[pet.dan]).label}로 자랐어! 🎉`);
      } else {
        playHeart(progress.settings.sfx);
        spawnConfetti(['🍰', 'HACHI', '💕']);
        renderPlayground(`${pet.petName}: 냠냠! 귀여운 하치와레 최고야! ${HACHI_IMG}`);
      }
    });

    const shelf = document.getElementById('accessory-shelf');
    const currentAcc = progress.equippedAccessory[pet.dan] || 'none';
    ACCESSORIES.forEach((acc) => {
      const owned = progress.ownedAccessories.includes(acc.id);
      const isActive = currentAcc === acc.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `acc-btn ${isActive ? 'active' : ''}`;
      if (acc.id === 'none') {
        btn.textContent = '기본';
      } else if (owned) {
        btn.textContent = `${acc.emoji} ${acc.name}${isActive ? ' ✓' : ''}`;
      } else {
        btn.innerHTML = `${acc.emoji} ${HACHI_IMG}${acc.cost}`;
      }

      btn.addEventListener('click', () => {
        if (owned) {
          playTap(progress.settings.sfx);
          progress.equippedAccessory[pet.dan] = isActive ? 'none' : acc.id;
          persistProgress();
          renderPlayground(
            progress.equippedAccessory[pet.dan] === 'none'
              ? `${pet.petName}: 깔끔한 기본 모습도 귀엽지?`
              : `${pet.petName}: 짜잔! ${acc.emoji} 어때, 잘 어울려?`
          );
        } else {
          if (progress.candies < acc.cost) {
            playWrong(progress.settings.sfx);
            renderPlayground(`${acc.emoji} ${acc.name}는 하치와레 ${acc.cost}개가 필요해!`);
            return;
          }
          progress.candies -= acc.cost;
          progress.ownedAccessories.push(acc.id);
          progress.equippedAccessory[pet.dan] = acc.id;
          persistProgress();
          playFanfare(progress.settings.sfx);
          spawnConfetti([acc.emoji, '✨', '🎉']);
          renderPlayground(`${acc.emoji} ${acc.name} 선물 고마워! 정말 멋지지?`);
        }
      });

      shelf.appendChild(btn);
    });
  }

  el.collectionGrid.innerHTML = '';
  TABLES.forEach((t) => {
    const unlocked = progress.rescuedPets.includes(t.dan);
    const isSelected = unlocked && selectedPlaygroundDan === t.dan;
    const hatEmoji = unlocked ? getEquippedEmoji(t.dan) : '';
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `pet-card ${unlocked ? '' : 'locked'} ${isSelected ? 'selected' : ''}`;
    if (unlocked) card.style.background = t.color;

    card.innerHTML = `
      <div class="pet-card-emoji">
        ${hatEmoji ? `<span class="pet-hat" style="top:-8px;">${hatEmoji}</span>` : ''}
        ${renderPetImg(t)}
      </div>
      <div style="font-size:1.1rem; margin-top:4px;">${unlocked ? t.petName : '???'}</div>
      <div style="font-size:0.8rem; color: var(--text-sub); margin-top:2px;">
        ${unlocked ? `${t.dan}단 · ${getPetLevelInfo(progress.petLevels[t.dan] || 0).label}` : `${t.dan}단 펫 구출로 만나기`}
      </div>
    `;

    card.addEventListener('click', () => {
      if (unlocked) {
        playHeart(progress.settings.sfx);
        selectedPlaygroundDan = t.dan;
        renderPlayground(`${t.petName}: 안녕! 나랑 놀아줄 거야?`);
      } else {
        playTap(progress.settings.sfx);
      }
    });

    el.collectionGrid.appendChild(card);
  });
}

// Global event listeners
document.addEventListener('pointerdown', (e) => {
  unlockAudio();
  bgmUnlocked = true;
  if (!e.target?.closest?.('#btn-landing-sfx, #btn-toggle-sfx')) {
    syncBgmState();
  }
});

el.btnToggleSfx.addEventListener('click', () => {
  progress.settings.sfx = !progress.settings.sfx;
  persistProgress();
  updateAudioButtons();
  renderLanding();
  syncBgmState();
  if (songAudio) {
    songAudio.muted = !progress.settings.sfx;
  }
  playTap(progress.settings.sfx);
});

el.btnToggleVoice.addEventListener('click', () => {
  progress.settings.voice = !progress.settings.voice;
  persistProgress();
  updateAudioButtons();
  playTap(progress.settings.sfx);
  if (progress.settings.voice) {
    speakKorean('구구단 소리 켜짐!', true);
  } else {
    stopKoreanSpeech();
  }
});

if (el.tabHomeQuest) {
  el.tabHomeQuest.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    selectedHomeTab = 'quest';
    renderHome();
  });
}

if (el.tabHomeFree) {
  el.tabHomeFree.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    selectedHomeTab = 'free';
    renderHome();
  });
}

el.tabJump.addEventListener('click', () => {
  playTap(progress.settings.sfx);
  selectedHomeMode = 'jump';
  renderHome();
});

el.tabBattle.addEventListener('click', () => {
  playTap(progress.settings.sfx);
  selectedHomeMode = 'battle';
  renderHome();
});

document.getElementById('btn-open-mix').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  renderMixSetup();
  showView('mix');
});

document.getElementById('btn-mix-back').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  goHomeFromUi();
});

document.getElementById('btn-preset-easy').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  selectedMixDans = new Set([1, 2, 3, 4, 5]);
  renderMixSetup();
});

document.getElementById('btn-preset-all').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  selectedMixDans = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  renderMixSetup();
});

document.getElementById('btn-start-mix').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  startMixSession();
});

document.getElementById('btn-open-collection').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  renderPlayground();
  showView('collection');
});

document.getElementById('btn-collection-back').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  goHomeFromUi();
});

document.getElementById('btn-play-back').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  goHomeFromUi();
});

document.getElementById('btn-result-home').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  goHomeFromUi();
});

el.btnChestTap.addEventListener('click', () => {
  if (chestState.opened) return;
  chestState.taps += 1;
  if (chestState.taps < 3) {
    playChestTap(chestState.taps, progress.settings.sfx);
    el.chestMsg.textContent = `톡톡! 조금만 더! (${chestState.taps}/3)`;
  } else {
    chestState.opened = true;
    chestState.bonus = 10 + Math.floor(Math.random() * 11);
    progress.candies += chestState.bonus;
    persistProgress();
    playFanfare(progress.settings.sfx);
    spawnConfetti(['HACHI', '💎', '🎉', '⭐']);
    el.btnChestTap.textContent = '🎊';
    el.btnChestTap.classList.add('opened');
    el.chestMsg.innerHTML = `와! 보너스 하치와레 ${HACHI_IMG} +${chestState.bonus}개 발견!`;
    el.resultCandies.innerHTML = `${HACHI_IMG} +${chestState.baseEarned + chestState.bonus}`;
  }
});

document.getElementById('btn-speak-question').addEventListener('click', () => {
  if (!session || session.queue.length === 0) return;
  const q = session.queue[0];
  speakKorean(getGugudanPromptSpeech(q.dan, q.b), true);
});

el.btnToggleHint.addEventListener('click', () => {
  if (!session || session.queue.length === 0) return;
  playTap(progress.settings.sfx);
  session.hintOpen = !session.hintOpen;
  const q = session.queue[0];
  renderHint(q.dan, q.b, false);
});

el.btnToggleInput.addEventListener('click', () => {
  if (!session || session.queue.length === 0) return;
  playTap(progress.settings.sfx);
  progress.settings.inputMode = progress.settings.inputMode === 'choice' ? 'keypad' : 'choice';
  persistProgress();
  renderInputArea(session.queue[0]);
});

document.querySelectorAll('.key-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!session || session.locked) return;
    const key = btn.dataset.key;
    if (key === 'del') {
      playTap(progress.settings.sfx);
      session.keypadValue = session.keypadValue.slice(0, -1);
      updateKeypadDisplay();
    } else if (key === 'ok') {
      if (session.keypadValue !== '') {
        handleAnswer(Number(session.keypadValue));
      }
    } else {
      playTap(progress.settings.sfx);
      if (session.keypadValue.length < 2) {
        session.keypadValue += key;
        updateKeypadDisplay();
      }
    }
  });
});

document.addEventListener('keydown', (e) => {
  if (!views.play.classList.contains('active') || !session || session.locked) return;
  if (progress.settings.inputMode !== 'keypad') return;
  if (e.key >= '0' && e.key <= '9') {
    if (session.keypadValue.length < 2) {
      session.keypadValue += e.key;
      updateKeypadDisplay();
    }
  } else if (e.key === 'Backspace') {
    session.keypadValue = session.keypadValue.slice(0, -1);
    updateKeypadDisplay();
  } else if (e.key === 'Enter' && session.keypadValue !== '') {
    handleAnswer(Number(session.keypadValue));
  }
});

// ==================== SONG KARAOKE ====================
const TEMPO_MS = { slow: 920, normal: 720, fast: 540 };
const TEMPO_RATE = { slow: 0.84, normal: 1.0, fast: 1.22 };
const SONG_VERSE_SEC = 2.6;
const SONG_BEAT_SEC = 0.65;
const songAudio = typeof Audio !== 'undefined' ? new Audio() : null;
let lastSongBeatKey = '';

if (songAudio) {
  songAudio.preload = 'auto';
  songAudio.addEventListener('ended', () => {
    if (songState.playing && songState.mode === 'sing') {
      finishSongLoop();
    }
  });
}

function renderSongUI() {
  el.songCandies.textContent = String(progress.candies);
  el.songModeSing.classList.toggle('active', songState.mode === 'sing');
  el.songModeBlank.classList.toggle('active', songState.mode === 'blank');
  el.songModeYoutube.classList.toggle('active', songState.mode === 'youtube');

  const isYt = songState.mode === 'youtube';
  el.songDanChips.style.display = isYt ? 'none' : 'grid';
  el.songTempoRow.style.display = isYt ? 'none' : 'flex';
  el.songStage.style.display = isYt ? 'none' : 'block';
  el.songBottomBar.style.display = isYt ? 'none' : 'flex';
  el.songYoutubeBox.style.display = isYt ? 'block' : 'none';

  if (isYt) {
    el.songChoices.style.display = 'none';
    el.songChoices.innerHTML = '';
    const embedUrl = `https://www.youtube.com/embed/${songState.ytId}?rel=0`;
    if (el.songYtIframe.src !== embedUrl) {
      el.songYtIframe.src = embedUrl;
    }
    el.songYtLink.href = `https://www.youtube.com/watch?v=${songState.ytId}`;
    document.querySelectorAll('.yt-btn').forEach((btn) => {
      btn.classList.toggle('active-pill', btn.dataset.yt === songState.ytId);
    });
    document.getElementById('btn-song-to-game').textContent = `🎮 ${songState.dan}단 게임하러 가기!`;
    return;
  }

  document.querySelectorAll('.tempo-btn').forEach((btn) => {
    btn.classList.toggle('active-pill', btn.dataset.tempo === songState.tempo);
  });

  el.songDanChips.innerHTML = '';
  [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((d) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `song-dan-chip ${songState.dan === d ? 'active' : ''}`;
    btn.textContent = `${d}단`;
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      stopSong(false);
      songState.dan = d;
      songState.verseIndex = 0;
      songState.beatIndex = 0;
      renderSongUI();
    });
    el.songDanChips.appendChild(btn);
  });

  const info = TABLE_MAP[songState.dan] || TABLES[0];
  el.songPetEmoji.innerHTML = renderPetImg(info);
  el.songPetHat.textContent = getEquippedEmoji(songState.dan);

  const b = songState.verseIndex + 1;
  const ans = songState.dan * b;
  const parts = getGugudanChantParts(songState.dan, b);
  const hideAns =
    songState.mode === 'blank' &&
    (songState.pausedForBlank || (songState.playing && songState.beatIndex < 2));

  el.songEquation.textContent = hideAns ? `${songState.dan} × ${b} = ?` : `${songState.dan} × ${b} = ${ans}`;
  el.songWords[0].textContent = parts[0];
  el.songWords[1].textContent = parts[1];
  el.songWords[2].textContent = hideAns ? '[ ? ]' : parts[2];

  el.songWords.forEach((w, idx) => {
    w.classList.toggle('active', (songState.playing || songState.pausedForBlank) && idx === songState.beatIndex);
    w.classList.toggle('blank', idx === 2 && hideAns);
  });

  el.songDots.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `song-dot ${i === songState.verseIndex ? 'active' : i < songState.verseIndex ? 'done' : ''}`;
    dot.textContent = String(i + 1);
    dot.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      const wasPlaying = songState.playing;
      stopSong(false);
      songState.verseIndex = i;
      songState.beatIndex = 0;
      renderSongUI();
      if (wasPlaying) startSong();
    });
    el.songDots.appendChild(dot);
  }

  el.btnSongPlay.textContent = songState.playing ? '⏸️ 잠시 멈춤' : '▶️ 노래 시작!';
  document.getElementById('btn-song-to-game').textContent = `🎮 ${songState.dan}단 게임하러 가기!`;
  if (!songState.pausedForBlank) {
    el.songChoices.style.display = 'none';
    el.songChoices.innerHTML = '';
  }
}

function showSongBlankChoices() {
  const b = songState.verseIndex + 1;
  const ans = songState.dan * b;
  const distractors = generateChoices(songState.dan, b)
    .filter((x) => x !== ans)
    .slice(0, 2);
  const three = shuffle([ans, ...distractors]);

  el.songChoices.innerHTML = '';
  el.songChoices.style.display = 'grid';
  el.songStatusMsg.textContent = `🎵 박자에 맞춰 빈칸에 들어갈 숫자를 눌러봐!`;

  three.forEach((val) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'song-choice-btn';
    btn.textContent = String(val);
    btn.addEventListener('click', () => {
      if (!songState.pausedForBlank) return;
      if (val === ans) {
        songState.pausedForBlank = false;
        progress.candies += 2;
        persistProgress();
        playCorrect(2, progress.settings.sfx);
        spawnConfetti(['🎵', 'HACHI', '⭐', '✨']);

        const parts = getGugudanChantParts(songState.dan, b);
        el.songEquation.textContent = `${songState.dan} × ${b} = ${ans}`;
        el.songWords[2].textContent = parts[2];
        el.songWords[2].classList.remove('blank');
        el.songWords[2].classList.add('active');
        el.songChoices.style.display = 'none';
        el.songCandies.textContent = String(progress.candies);
        el.songStatusMsg.innerHTML = `정답! ${getGugudanChant(songState.dan, b)}! (+${HACHI_IMG}2)`;
        if (progress.settings.voice) {
          speakKorean(parts[2], true);
        }

        if (songState.blankTimerId) clearTimeout(songState.blankTimerId);
        songState.blankTimerId = setTimeout(() => {
          songState.blankTimerId = null;
          if (!views.song.classList.contains('active')) return;
          if (songState.verseIndex >= 8) {
            finishSongLoop();
          } else {
            songState.verseIndex += 1;
            songState.beatIndex = 0;
            startSong();
          }
        }, 650);
      } else {
        playWrong(progress.settings.sfx);
        btn.style.opacity = '0.45';
        el.songStatusMsg.textContent = `아깝다! ${songState.dan}개씩 ${b}묶음을 생각해 봐!`;
      }
    });
    el.songChoices.appendChild(btn);
  });
}

function finishSongLoop() {
  stopSong(false);
  progress.candies += 5;
  recordQuestStars(songState.dan, 1, 3);
  playFanfare(progress.settings.sfx);
  spawnConfetti(['🎵', '🎶', 'HACHI', '🎉', '⭐']);
  el.songCandies.textContent = String(progress.candies);
  el.songStatusMsg.innerHTML = `🎉 ${songState.dan}단 완창 별 ⭐⭐⭐ 획득! (+${HACHI_IMG}5) 다음 단계에 도전해 봐!`;
  songState.verseIndex = 0;
  songState.beatIndex = 0;
  el.btnSongPlay.textContent = '▶️ 다시 부르기!';
  maybeTriggerDanClear(songState.dan);
}

function stepSongBeat() {
  if (!songState.playing) return;
  const b = songState.verseIndex + 1;
  const parts = getGugudanChantParts(songState.dan, b);

  el.songPetAvatar.classList.remove('beat-pop');
  void el.songPetAvatar.offsetWidth;
  el.songPetAvatar.classList.add('beat-pop');

  if (songState.mode === 'blank' && songState.beatIndex === 2) {
    // Pause on answer beat for interactive blank-fill
    if (songState.timerId) {
      clearInterval(songState.timerId);
      songState.timerId = null;
    }
    songState.playing = false;
    songState.pausedForBlank = true;
    playSongBeat(2, songState.verseIndex, progress.settings.sfx);
    renderSongUI();
    showSongBlankChoices();
    return;
  }

  playSongBeat(songState.beatIndex, songState.verseIndex, progress.settings.sfx);

  if (songState.beatIndex === 0 && progress.settings.voice) {
    const text = songState.mode === 'blank'
      ? `${parts[0]} ${parts[1]}`
      : `${parts[0]} ${parts[1]}, ${parts[2]}`;
    speakKorean(text, true, { rate: 0.96, pitch: 1.24, interrupt: true });
  }

  renderSongUI();
  el.songStatusMsg.textContent =
    songState.mode === 'sing'
      ? `🎤 따라 불러봐! (${b} / 9)`
      : `🎯 빈칸 떼창 준비! (${b} / 9)`;

  if (songState.beatIndex < 3) {
    songState.beatIndex += 1;
  } else {
    if (songState.verseIndex >= 8) {
      finishSongLoop();
    } else {
      songState.verseIndex += 1;
      songState.beatIndex = 0;
    }
  }
}

function syncSongAudioUi() {
  if (!songAudio || !songState.playing || songState.mode !== 'sing') return;
  const t = songAudio.currentTime || 0;
  const v = Math.min(8, Math.floor(t / SONG_VERSE_SEC));
  const bi = Math.min(3, Math.floor((t % SONG_VERSE_SEC) / SONG_BEAT_SEC));
  const key = `${v}_${bi}`;
  if (key !== lastSongBeatKey) {
    lastSongBeatKey = key;
    songState.verseIndex = v;
    songState.beatIndex = bi;
    el.songPetAvatar.classList.remove('beat-pop');
    void el.songPetAvatar.offsetWidth;
    el.songPetAvatar.classList.add('beat-pop');
    renderSongUI();
    el.songStatusMsg.textContent = `🎤 신나게 따라 불러봐! (${v + 1} / 9)`;
  }
}

function fallbackToSynthSong() {
  if (!songState.playing || songState.mode !== 'sing') return;
  if (songState.timerId) {
    clearInterval(songState.timerId);
    songState.timerId = null;
  }
  stepSongBeat();
  if (songState.playing) {
    songState.timerId = setInterval(stepSongBeat, TEMPO_MS[songState.tempo]);
  }
}

function startSong() {
  if (songState.timerId) clearInterval(songState.timerId);
  if (songState.blankTimerId) {
    clearTimeout(songState.blankTimerId);
    songState.blankTimerId = null;
  }
  songState.playing = true;
  songState.pausedForBlank = false;
  lastSongBeatKey = '';

  if (songState.mode === 'sing' && songAudio) {
    const targetSrc = `./songs/dan${songState.dan}.mp3?v=20`;
    const isSameSrc = songAudio.src.endsWith(`songs/dan${songState.dan}.mp3?v=20`);
    const applySongProps = () => {
      songAudio.playbackRate = TEMPO_RATE[songState.tempo];
      const desiredTime = songState.verseIndex * SONG_VERSE_SEC;
      if (Math.abs((songAudio.currentTime || 0) - desiredTime) > 0.25) {
        try {
          songAudio.currentTime = desiredTime;
        } catch {
          // Ignore seek errors
        }
      }
    };

    if (!isSameSrc) {
      songAudio.src = targetSrc;
    }
    songAudio.volume = 1.0;
    songAudio.muted = !progress.settings.sfx;
    if (songAudio.readyState >= 1) {
      applySongProps();
    } else {
      songAudio.addEventListener('loadedmetadata', applySongProps, { once: true });
    }

    songAudio.onerror = () => fallbackToSynthSong();
    const playPromise = songAudio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (songState.playing && songState.mode === 'sing') {
            songAudio.playbackRate = TEMPO_RATE[songState.tempo];
          }
        })
        .catch(() => fallbackToSynthSong());
    }

    renderSongUI();
    el.songStatusMsg.textContent = `🎤 신나게 따라 불러봐! (${songState.verseIndex + 1} / 9)`;
    songState.timerId = setInterval(syncSongAudioUi, 80);
    return;
  }

  stepSongBeat();
  if (songState.playing) {
    songState.timerId = setInterval(stepSongBeat, TEMPO_MS[songState.tempo]);
  }
}

function stopSong(updateUi = true) {
  if (songState.timerId) {
    clearInterval(songState.timerId);
    songState.timerId = null;
  }
  if (songState.blankTimerId) {
    clearTimeout(songState.blankTimerId);
    songState.blankTimerId = null;
  }
  if (songAudio) {
    songAudio.onerror = null;
    if (!songAudio.paused) {
      try {
        songAudio.pause();
      } catch {
        // ignore
      }
    }
  }
  songState.playing = false;
  songState.pausedForBlank = false;
  stopKoreanSpeech();
  if (el.songYtIframe && songState.mode !== 'youtube' && el.songYtIframe.src) {
    el.songYtIframe.src = '';
  }
  if (updateUi) {
    renderSongUI();
  }
}

// ==================== 9단 FINGER MAGIC ====================
const FINGER_HEIGHTS = {
  1: 'h-sm', 2: 'h-md', 3: 'h-lg', 4: 'h-md', 5: 'h-sm',
  6: 'h-sm', 7: 'h-md', 8: 'h-lg', 9: 'h-md', 10: 'h-sm'
};

function nextMagicQuiz() {
  let next = 1 + Math.floor(Math.random() * 9);
  if (next === magicState.quizTarget) {
    next = (next % 9) + 1;
  }
  magicState.quizTarget = next;
  magicState.quizFolded = false;
  magicState.quizLocked = false;
  magicState.foldedFinger = null;
  renderMagicUI();
}

function renderMagicUI() {
  el.magicCandies.textContent = String(progress.candies);
  el.btnMagicFree.classList.toggle('active', magicState.mode === 'free');
  el.btnMagicQuiz.classList.toggle('active', magicState.mode === 'quiz');

  const activeFold = magicState.mode === 'free'
    ? magicState.foldedFinger
    : (magicState.quizFolded ? magicState.quizTarget : null);

  el.leftHandFingers.innerHTML = '';
  el.rightHandFingers.innerHTML = '';

  for (let i = 1; i <= 10; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `finger-btn ${FINGER_HEIGHTS[i]}`;
    btn.dataset.finger = String(i);
    btn.textContent = String(i);

    if (activeFold !== null) {
      if (i === activeFold) {
        btn.classList.add('folded');
      } else if (i < activeFold) {
        btn.classList.add('left-side');
      } else {
        btn.classList.add('right-side');
      }
    }

    btn.addEventListener('click', () => {
      if (magicState.mode === 'free') {
        if (i === 10) {
          playTap(progress.settings.sfx);
          el.magicSpeech.textContent = '10번 대신 1~9번 손가락을 눌러 9단을 만들어 보자!';
          return;
        }
        magicState.foldedFinger = i;
        playMagicSparkle(progress.settings.sfx);
        const ans = 9 * i;
        const leftCnt = i - 1;
        const rightCnt = 10 - i;
        if (progress.settings.voice) {
          speakKorean(`구 ${getGugudanChantParts(9, i)[1]} ${getGugudanChantParts(9, i)[2]} 왼쪽 ${leftCnt}, 오른쪽 ${rightCnt}!`, true);
        }
        renderMagicUI();
      } else {
        if (magicState.quizLocked || magicState.quizFolded) return;
        if (i === magicState.quizTarget) {
          magicState.quizFolded = true;
          playMagicSparkle(progress.settings.sfx);
          renderMagicUI();
        } else {
          playWrong(progress.settings.sfx);
          el.magicSpeech.textContent = `9 × ${magicState.quizTarget} 이니까 ${magicState.quizTarget}번 손가락을 접어야 해!`;
        }
      }
    });

    if (i <= 5) el.leftHandFingers.appendChild(btn);
    else el.rightHandFingers.appendChild(btn);
  }

  if (magicState.mode === 'free') {
    const n = magicState.foldedFinger || 3;
    const leftCnt = n - 1;
    const rightCnt = 10 - n;
    const ans = 9 * n;
    el.magicSpeech.textContent = `손가락 ${n}번을 접었더니 마법처럼 ${ans}이 되었어! 다른 손가락도 눌러봐!`;
    el.magicEq.textContent = `9 × ${n} = ${ans}`;
    el.magicBreakdown.innerHTML = `
      <span class="magic-pill left">👈 왼쪽 ${leftCnt}개 (십의 자리)</span>
      <span>+</span>
      <span class="magic-pill right">👉 오른쪽 ${rightCnt}개 (일의 자리)</span>
    `;
    el.magicQuizChoices.style.display = 'none';
    el.magicQuizChoices.innerHTML = '';
  } else {
    const n = magicState.quizTarget;
    const ans = 9 * n;
    if (!magicState.quizFolded) {
      el.magicSpeech.textContent = `🎩 마법 퀴즈! 9 × ${n} 는 얼마일까? 먼저 ${n}번 손가락을 톡 접어봐!`;
      el.magicEq.textContent = `9 × ${n} = ?`;
      el.magicBreakdown.innerHTML = `<span class="magic-pill left">👆 위에서 ${n}번 손가락을 접으면 힌트가 보여!</span>`;
      el.magicQuizChoices.style.display = 'none';
    } else {
      const leftCnt = n - 1;
      const rightCnt = 10 - n;
      el.magicSpeech.textContent = `짜잔! 왼쪽 파랑 ${leftCnt}개, 오른쪽 주황 ${rightCnt}개! 정답은?`;
      el.magicEq.textContent = `9 × ${n} = ?`;
      el.magicBreakdown.innerHTML = `
        <span class="magic-pill left">👈 파랑 ${leftCnt}개</span>
        <span>+</span>
        <span class="magic-pill right">👉 주황 ${rightCnt}개</span>
      `;
      el.magicQuizChoices.style.display = 'grid';
      if (el.magicQuizChoices.childElementCount === 0) {
        const distractors = generateChoices(9, n).filter((x) => x !== ans).slice(0, 2);
        shuffle([ans, ...distractors]).forEach((val) => {
          const cBtn = document.createElement('button');
          cBtn.type = 'button';
          cBtn.className = 'song-choice-btn';
          cBtn.textContent = String(val);
          cBtn.addEventListener('click', () => {
            if (magicState.quizLocked) return;
            if (val === ans) {
              magicState.quizLocked = true;
              progress.candies += 3;
              persistProgress();
              playCorrect(3, progress.settings.sfx);
              spawnConfetti(['🖐️', '✨', 'HACHI', '⭐']);
              el.magicCandies.textContent = String(progress.candies);
              el.magicEq.textContent = `9 × ${n} = ${ans}`;
              el.magicSpeech.innerHTML =
                leftCnt === 0
                  ? `정답! ${ans}! (+${HACHI_IMG}3)`
                  : `정답! ${leftCnt}십 ${rightCnt}, ${ans}! (+${HACHI_IMG}3)`;
              if (magicState.quizTimerId) clearTimeout(magicState.quizTimerId);
              magicState.quizTimerId = setTimeout(() => {
                magicState.quizTimerId = null;
                if (views.magic.classList.contains('active') && magicState.mode === 'quiz') {
                  nextMagicQuiz();
                }
              }, 1100);
            } else {
              playWrong(progress.settings.sfx);
              cBtn.style.opacity = '0.45';
              el.magicSpeech.textContent =
                leftCnt === 0
                  ? `왼쪽은 0개, 오른쪽 주황 ${rightCnt}개니까 ${ans}!`
                  : `파랑 ${leftCnt}개, 주황 ${rightCnt}개를 이어 읽어봐! (${leftCnt}${rightCnt})`;
            }
          });
          el.magicQuizChoices.appendChild(cBtn);
        });
      }
    }
  }
}

document.getElementById('btn-open-song').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  activeQuestContext = null;
  songState.verseIndex = 0;
  songState.beatIndex = 0;
  renderSongUI();
  showView('song');
});

document.getElementById('btn-song-back').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  goHomeFromUi();
});

el.songModeSing.addEventListener('click', () => {
  playTap(progress.settings.sfx);
  stopSong(false);
  songState.mode = 'sing';
  songState.beatIndex = 0;
  renderSongUI();
});

el.songModeBlank.addEventListener('click', () => {
  playTap(progress.settings.sfx);
  stopSong(false);
  songState.mode = 'blank';
  songState.beatIndex = 0;
  renderSongUI();
});

el.songModeYoutube.addEventListener('click', () => {
  playTap(progress.settings.sfx);
  stopSong(false);
  songState.mode = 'youtube';
  renderSongUI();
});

document.querySelectorAll('.yt-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    songState.ytId = btn.dataset.yt;
    renderSongUI();
  });
});

document.querySelectorAll('.tempo-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    songState.tempo = btn.dataset.tempo;
    if (songState.playing) {
      if (songState.mode === 'sing' && songAudio) {
        songAudio.playbackRate = TEMPO_RATE[songState.tempo];
      } else {
        clearInterval(songState.timerId);
        songState.timerId = setInterval(stepSongBeat, TEMPO_MS[songState.tempo]);
      }
    }
    renderSongUI();
  });
});

el.btnSongPlay.addEventListener('click', () => {
  unlockAudio();
  playTap(progress.settings.sfx);
  if (songState.playing) {
    stopSong(true);
    el.songStatusMsg.textContent = '잠시 멈춤! 다시 누르면 이어서 불러요.';
  } else {
    if (songState.pausedForBlank) {
      songState.beatIndex = 0;
    }
    startSong();
  }
});

document.getElementById('btn-song-to-game').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  stopSong(false);
  if (activeQuestContext && activeQuestContext.step === 1 && activeQuestContext.dan === songState.dan) {
    launchQuestStep(songState.dan, 2);
  } else {
    activeQuestContext = null;
    startTableSession(songState.dan, 'jump');
  }
});

const guideModal = document.getElementById('guide-modal');

function openGuide(pushHistory = true) {
  guideModal.classList.add('open');
  if (pushHistory && !history.state?.guide) {
    history.pushState({ view: currentView, guide: true }, '');
  }
}

function closeGuide(fromPopState = false) {
  progress.hasSeenGuide = true;
  persistProgress();
  guideModal.classList.remove('open');
  if (!fromPopState && history.state?.guide) {
    history.replaceState({ view: currentView }, '');
  }
}

window.addEventListener('popstate', (e) => {
  if (guideModal.classList.contains('open')) {
    closeGuide(true);
    return;
  }
  const target = e.state?.view;
  if (currentView !== 'landing' || (target && target !== 'landing')) {
    clearSessionTimers();
    session = null;
    el.stageCard.classList.remove('fever');
    const validTargets = ['mathHub', 'artHub', 'home', 'song', 'mix', 'collection', 'magic', 'balloon', 'english', 'drawing', 'bridge', 'match', 'clock', 'piano', 'korean', 'vertical', 'salon'];
    if (target === 'boss') {
      renderHome();
      showView('home', false);
    } else if (validTargets.includes(target)) {
      showView(target, false);
      if (target === 'mathHub' || target === 'artHub') renderLanding();
      else if (target === 'home') renderHome();
      else if (target === 'song') renderSongUI();
      else if (target === 'balloon') renderBalloonSetup();
      else if (target === 'bridge') renderBridgeSetup();
      else if (target === 'match') renderMatchSetup();
      else if (target === 'mix') renderMixSetup();
      else if (target === 'collection') renderPlayground();
      else if (target === 'magic') renderMagicUI();
      else if (target === 'english') {
        updateEngKeyStatusUi();
        renderSavedEnglishWords();
      }
      else if (target === 'drawing') renderDrawingView();
      else if (target === 'clock') renderClockView();
      else if (target === 'piano') renderPianoView();
      else if (target === 'korean') renderKoreanView();
      else if (target === 'vertical') startVerticalRound(false);
      else if (target === 'salon') openSalonView(false);
    } else {
      renderLanding();
      showView('landing', false);
    }
  }
});

document.getElementById('btn-open-guide').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  openGuide();
});

document.getElementById('btn-guide-home').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  closeGuide();
});

document.getElementById('btn-guide-song-start').addEventListener('click', () => {
  unlockAudio();
  playTap(progress.settings.sfx);
  closeGuide();
  songState.dan = 1;
  songState.mode = 'sing';
  songState.verseIndex = 0;
  songState.beatIndex = 0;
  renderSongUI();
  showView('song');
  startSong();
});

document.getElementById('btn-song-restart').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  stopSong(false);
  songState.verseIndex = 0;
  songState.beatIndex = 0;
  renderSongUI();
});

document.getElementById('btn-open-magic').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  magicState.mode = 'free';
  magicState.foldedFinger = 3;
  renderMagicUI();
  showView('magic');
});

document.getElementById('btn-magic-back').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  goHomeFromUi();
});

el.btnMagicFree.addEventListener('click', () => {
  playTap(progress.settings.sfx);
  if (magicState.quizTimerId) {
    clearTimeout(magicState.quizTimerId);
    magicState.quizTimerId = null;
  }
  magicState.mode = 'free';
  magicState.foldedFinger = 3;
  renderMagicUI();
});

el.btnMagicQuiz.addEventListener('click', () => {
  playTap(progress.settings.sfx);
  if (magicState.quizTimerId) {
    clearTimeout(magicState.quizTimerId);
    magicState.quizTimerId = null;
  }
  magicState.mode = 'quiz';
  nextMagicQuiz();
});

/* =========================================================
   🎈 BALLOON POP MINI GAME
   ========================================================= */
const BALLOON_TIME_SEC = 60;
const BALLOON_MAX_HEARTS = 3;
const BALLOON_COLORS = ['#FF6B9A', '#48B5FF', '#38C976', '#FFC93C', '#8B72FF', '#FF8A4C'];
const BALLOON_LANES = [14, 38, 62, 86]; // left % of each lane

const balloonEl = {
  bestLabel: document.getElementById('balloon-best-label'),
  setup: document.getElementById('balloon-setup'),
  play: document.getElementById('balloon-play'),
  result: document.getElementById('balloon-result'),
  danChips: document.getElementById('balloon-dan-chips'),
  score: document.getElementById('balloon-score'),
  hearts: document.getElementById('balloon-hearts'),
  time: document.getElementById('balloon-time'),
  pet: document.getElementById('balloon-pet'),
  equation: document.getElementById('balloon-equation'),
  reading: document.getElementById('balloon-reading'),
  modeTabs: document.querySelectorAll('[data-bmode]'),
  combo: document.getElementById('balloon-combo'),
  sky: document.getElementById('balloon-sky'),
  resultBadge: document.getElementById('balloon-result-badge'),
  resultTitle: document.getElementById('balloon-result-title'),
  resultScore: document.getElementById('balloon-result-score'),
  resultPopped: document.getElementById('balloon-result-popped'),
  resultCandies: document.getElementById('balloon-result-candies'),
  reviewBox: document.getElementById('balloon-review-box'),
  reviewList: document.getElementById('balloon-review-list')
};

let selectedBalloonDans = new Set([2, 3, 4, 5]);
let balloonTextMode = 'number'; // 'number' | 'hangul' | 'mix'
let balloonGame = null;

function renderBalloonSetup() {
  stopBalloonGame();
  balloonEl.bestLabel.textContent = String(progress.balloonBestScore || 0);
  balloonEl.setup.style.display = '';
  balloonEl.play.style.display = 'none';
  balloonEl.result.style.display = 'none';
  balloonEl.modeTabs.forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.bmode === balloonTextMode);
  });
  balloonEl.danChips.innerHTML = '';
  [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((dan) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `dan-chip ${selectedBalloonDans.has(dan) ? 'selected' : ''}`;
    btn.textContent = `${dan}단`;
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      if (selectedBalloonDans.has(dan)) {
        if (selectedBalloonDans.size > 1) selectedBalloonDans.delete(dan);
      } else {
        selectedBalloonDans.add(dan);
      }
      renderBalloonSetup();
    });
    balloonEl.danChips.appendChild(btn);
  });
}

function stopBalloonGame() {
  if (!balloonGame) return;
  balloonGame.running = false;
  if (balloonGame.rafId) cancelAnimationFrame(balloonGame.rafId);
  clearTimeout(balloonGame.nextTimer);
  balloonEl.sky.innerHTML = '';
  balloonGame = null;
}

function startBalloonGame() {
  stopBalloonGame();
  unlockAudio();
  balloonGame = {
    running: true,
    dans: [...selectedBalloonDans],
    score: 0,
    popped: 0,
    combo: 0,
    hearts: BALLOON_MAX_HEARTS,
    timeLeft: BALLOON_TIME_SEC,
    lastTs: 0,
    rafId: null,
    nextTimer: null,
    question: null,
    balloons: [],
    locked: true,
    lastKey: '',
    mistakes: new Map()
  };
  balloonEl.setup.style.display = 'none';
  balloonEl.result.style.display = 'none';
  balloonEl.play.style.display = '';
  updateBalloonHud();
  nextBalloonQuestion();
  balloonGame.rafId = requestAnimationFrame(balloonTick);
}

function updateBalloonHud() {
  const g = balloonGame;
  if (!g) return;
  balloonEl.score.textContent = String(g.score);
  balloonEl.time.textContent = String(Math.max(0, Math.ceil(g.timeLeft)));
  balloonEl.hearts.textContent =
    '❤️'.repeat(Math.max(0, g.hearts)) + '🤍'.repeat(Math.max(0, BALLOON_MAX_HEARTS - g.hearts));
  balloonEl.combo.textContent = `🔥 ${g.combo}콤보`;
  balloonEl.combo.classList.toggle('show', g.combo >= 2);
  balloonEl.time.parentElement.classList.toggle('hurry', g.timeLeft <= 10);
}

function balloonSpeed() {
  // px per second: speeds up gently as the score rises
  const g = balloonGame;
  return Math.min(48 + g.popped * 3.2, 130);
}

function nextBalloonQuestion() {
  const g = balloonGame;
  if (!g || !g.running) return;
  balloonEl.sky.innerHTML = '';
  g.balloons = [];

  let dan;
  let b;
  let guard = 0;
  do {
    dan = g.dans[Math.floor(Math.random() * g.dans.length)];
    b = 1 + Math.floor(Math.random() * 9);
    guard++;
  } while (`${dan}x${b}` === g.lastKey && guard < 10);
  g.lastKey = `${dan}x${b}`;
  g.question = { dan, b, ans: dan * b };

  const info = TABLE_MAP[dan];
  balloonEl.pet.src = info.petIcon;
  balloonEl.pet.alt = info.petName;
  balloonEl.equation.textContent = `${dan} × ${b} = ?`;
  balloonEl.equation.classList.remove('reveal');
  balloonEl.reading.textContent = getGugudanPromptSpeech(dan, b);
  balloonEl.reading.classList.remove('chant', 'miss');
  const useHangul =
    balloonTextMode === 'hangul' || (balloonTextMode === 'mix' && Math.random() < 0.5);
  speakKorean(getGugudanPromptSpeech(dan, b), progress.settings.voice, { rate: 1.05 });

  const values = generateChoices(dan, b);
  const lanes = shuffle([...BALLOON_LANES]);
  const colors = shuffle([...BALLOON_COLORS]);
  const skyH = balloonEl.sky.clientHeight || 360;
  const base = balloonSpeed();

  values.forEach((value, i) => {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = useHangul ? 'balloon hangul' : 'balloon';
    const label = useHangul ? numberToKoreanSino(value) : String(value);
    node.style.left = `${lanes[i]}%`;
    node.style.setProperty('--balloon-color', colors[i]);
    node.innerHTML = `<span class="balloon-num">${label}</span><span class="balloon-string" aria-hidden="true"></span>`;
    node.setAttribute('aria-label', `${label} 풍선`);
    const balloon = {
      node,
      value,
      useHangul,
      // start below the sky, staggered so they don't rise in a straight line
      y: -110 - Math.random() * skyH * 0.35,
      speed: base * (0.85 + Math.random() * 0.3),
      wobble: Math.random() * Math.PI * 2,
      popped: false
    };
    node.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handleBalloonTap(balloon);
    });
    g.balloons.push(balloon);
    balloonEl.sky.appendChild(node);
  });
  g.locked = false;
}

function balloonTick(ts) {
  const g = balloonGame;
  if (!g || !g.running) return;
  if (!g.lastTs) g.lastTs = ts;
  const dt = Math.min((ts - g.lastTs) / 1000, 0.1);
  g.lastTs = ts;

  // the clock pauses while the answer chant is shown, so learning time is free
  if (!g.locked) g.timeLeft -= dt;
  if (g.timeLeft <= 0) {
    g.timeLeft = 0;
    updateBalloonHud();
    finishBalloonGame('time');
    return;
  }

  const skyH = balloonEl.sky.clientHeight || 360;
  g.balloons.forEach((bl) => {
    if (bl.popped) return;
    bl.y += bl.speed * dt;
    bl.wobble += dt * 2.2;
    const sway = Math.sin(bl.wobble) * 6;
    bl.node.style.transform = `translate(calc(-50% + ${sway}px), ${-bl.y}px)`;
  });

  if (!g.locked) {
    const target = g.balloons.find((bl) => bl.value === g.question.ans);
    if (target && target.y > skyH + 10) {
      missBalloonQuestion();
    }
  }

  updateBalloonHud();
  g.rafId = requestAnimationFrame(balloonTick);
}

function recordBalloonMistake() {
  const g = balloonGame;
  const { dan, b, ans } = g.question;
  g.mistakes.set(`${dan}x${b}`, { dan, b, ans });
}

function loseBalloonHeart() {
  const g = balloonGame;
  g.hearts -= 1;
  g.combo = 0;
  balloonEl.hearts.classList.remove('shake');
  void balloonEl.hearts.offsetWidth;
  balloonEl.hearts.classList.add('shake');
  updateBalloonHud();
  if (g.hearts <= 0) {
    g.locked = true;
    clearTimeout(g.nextTimer);
    g.nextTimer = setTimeout(() => finishBalloonGame('hearts'), 900);
    return true;
  }
  return false;
}

function revealBalloonAnswer(missed = false) {
  const { dan, b, ans } = balloonGame.question;
  balloonEl.equation.textContent = `${dan} × ${b} = ${ans}`;
  balloonEl.equation.classList.add('reveal');
  const chant = getGugudanChant(dan, b);
  balloonEl.reading.textContent = missed ? `${chant}! 같이 읽어 보자` : `${chant}!`;
  balloonEl.reading.classList.add('chant');
  balloonEl.reading.classList.toggle('miss', missed);
  speakKorean(chant, progress.settings.voice, { rate: 0.95 });
}

function topicParticle(word) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code < 11172 && code % 28 !== 0 ? '은' : '는';
}

function balloonChantDelay(base) {
  // leave room for the voice to finish the chant before the next question
  return progress.settings.voice ? Math.max(base, 1600) : base;
}

function missBalloonQuestion() {
  const g = balloonGame;
  g.locked = true;
  playWrong(progress.settings.sfx);
  recordBalloonMistake();
  revealBalloonAnswer(true);
  const over = loseBalloonHeart();
  if (!over) {
    g.nextTimer = setTimeout(nextBalloonQuestion, balloonChantDelay(1400));
  }
}

function handleBalloonTap(balloon) {
  const g = balloonGame;
  if (!g || !g.running || g.locked || balloon.popped) return;

  if (balloon.value === g.question.ans) {
    g.locked = true;
    balloon.popped = true;
    balloon.node.classList.add('pop');
    g.combo += 1;
    g.popped += 1;
    g.score += 10 + Math.min(g.combo - 1, 5) * 2;
    playCorrect(g.combo, progress.settings.sfx);
    revealBalloonAnswer();
    spawnConfetti(g.combo >= 5 ? ['🎈', '🔥', '⭐', 'HACHI'] : ['🎈', '⭐', '✨', '💛']);
    g.balloons.forEach((bl) => {
      if (!bl.popped) bl.node.classList.add('fade');
    });
    updateBalloonHud();
    g.nextTimer = setTimeout(nextBalloonQuestion, balloonChantDelay(900));
  } else {
    balloon.popped = true;
    balloon.node.classList.add('wrong');
    playWrong(progress.settings.sfx);
    recordBalloonMistake();
    const over = loseBalloonHeart();
    if (over) {
      revealBalloonAnswer(true);
    } else {
      const { dan, b } = g.question;
      const word = numberToKoreanSino(balloon.value);
      const shown = balloon.useHangul ? word : String(balloon.value);
      balloonEl.reading.textContent = `${shown}${topicParticle(word)} 아니야! ${getGugudanPromptSpeech(dan, b)}`;
      balloonEl.reading.classList.add('miss');
    }
  }
}

function finishBalloonGame(reason) {
  const g = balloonGame;
  if (!g) return;
  g.running = false;
  if (g.rafId) cancelAnimationFrame(g.rafId);
  clearTimeout(g.nextTimer);

  const earned = Math.floor(g.popped / 2);
  const isBest = g.score > (progress.balloonBestScore || 0);
  if (isBest) progress.balloonBestScore = g.score;
  progress.candies = (Number(progress.candies) || 0) + earned;
  persistProgress();

  balloonEl.bestLabel.textContent = String(progress.balloonBestScore || 0);
  balloonEl.resultBadge.style.display = isBest && g.score > 0 ? '' : 'none';
  balloonEl.resultTitle.textContent = reason === 'time' ? '⏱️ 시간 끝! 잘했어!' : '💔 하트를 다 썼어! 다시 해보자!';
  balloonEl.resultScore.textContent = `${g.score}점`;
  balloonEl.resultPopped.textContent = `🎈 ${g.popped}`;
  balloonEl.resultCandies.innerHTML = `${HACHI_IMG} +${earned}`;

  const mistakes = [...g.mistakes.values()];
  balloonEl.reviewBox.style.display = mistakes.length ? '' : 'none';
  balloonEl.reviewList.innerHTML = '';
  mistakes.forEach((m) => {
    const pill = document.createElement('span');
    pill.className = 'review-pill';
    pill.innerHTML = `${m.dan} × ${m.b} = ${m.ans}<small>${getGugudanChant(m.dan, m.b)}</small>`;
    pill.addEventListener('click', () => speakKorean(getGugudanChant(m.dan, m.b), progress.settings.voice));
    balloonEl.reviewList.appendChild(pill);
  });

  balloonEl.sky.innerHTML = '';
  balloonEl.play.style.display = 'none';
  balloonEl.result.style.display = '';
  if (g.popped > 0) {
    playFanfare(progress.settings.sfx);
    spawnConfetti(['🎈', '⭐', 'HACHI', '🎉']);
  }
  balloonGame = null;
}

document.getElementById('btn-open-balloon').addEventListener('click', () => {
  unlockAudio();
  playTap(progress.settings.sfx);
  renderBalloonSetup();
  showView('balloon');
});

document.getElementById('btn-balloon-back').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  goHomeFromUi();
});

balloonEl.modeTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    balloonTextMode = tab.dataset.bmode;
    renderBalloonSetup();
  });
});

document.getElementById('btn-balloon-start').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  startBalloonGame();
});

document.getElementById('btn-balloon-retry').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  startBalloonGame();
});

document.getElementById('btn-balloon-setup').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  renderBalloonSetup();
});

// ==================== ENGLISH BOOK READER ====================
const engState = {
  analysis: null,
  slow: true,
  readingAll: false,
  readRunId: 0,
  readTimerId: null,
  selectedWord: '',
  selectedMeaning: '',
  lookupPending: false
};

const engEl = {
  fileInput: document.getElementById('eng-file-input'),
  ocrStatus: document.getElementById('eng-ocr-status'),
  ocrMsg: document.getElementById('eng-ocr-msg'),
  ocrFill: document.getElementById('eng-ocr-fill'),
  inputPanel: document.getElementById('eng-input-panel'),
  textarea: document.getElementById('eng-textarea'),
  readerPanel: document.getElementById('eng-reader-panel'),
  analysisBar: document.getElementById('eng-analysis-bar'),
  btnReadAll: document.getElementById('btn-eng-read-all'),
  btnSpeed: document.getElementById('btn-eng-speed'),
  sentencesList: document.getElementById('eng-sentences-list'),
  wordCard: document.getElementById('eng-word-card'),
  wordTitle: document.getElementById('eng-word-title'),
  wordMeaning: document.getElementById('eng-word-meaning'),
  savedBox: document.getElementById('eng-saved-box'),
  savedList: document.getElementById('eng-saved-list')
};

function renderSavedEnglishWords() {
  const list = progress.savedEnglishWords || [];
  if (list.length === 0) {
    engEl.savedBox.style.display = 'none';
    engEl.savedList.innerHTML = '';
    return;
  }
  engEl.savedBox.style.display = 'block';
  engEl.savedList.innerHTML = '';
  list.forEach((item) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'eng-saved-chip';
    chip.textContent = `${item.word} (${item.meaning}) 🔊`;
    chip.addEventListener('click', () => {
      speakEnglish(item.word, { rate: engState.slow ? 0.72 : 0.88 });
    });
    engEl.savedList.appendChild(chip);
  });
}

async function handleWordTap(rawToken, btnNode) {
  const word = cleanWordToken(rawToken);
  if (!word) return;

  document.querySelectorAll('.eng-word-btn.selected').forEach((n) => n.classList.remove('selected'));
  if (btnNode) btnNode.classList.add('selected');

  engState.readRunId += 1;
  if (engState.readTimerId) {
    clearTimeout(engState.readTimerId);
    engState.readTimerId = null;
  }
  engState.readingAll = false;
  engEl.btnReadAll.textContent = '🔊 전체 읽어주기';
  speakEnglish(word, { rate: engState.slow ? 0.72 : 0.86 });

  engState.selectedWord = word;
  engState.selectedMeaning = '뜻 찾는 중...';
  engState.lookupPending = true;
  engEl.wordTitle.textContent = word;
  engEl.wordMeaning.textContent = '뜻 찾는 중...';
  engEl.wordCard.style.display = 'block';

  const meaning = await lookupWordMeaning(word);
  if (engState.selectedWord === word) {
    engState.lookupPending = false;
    engState.selectedMeaning = meaning;
    engEl.wordMeaning.textContent = meaning;
  }
}

function renderEnglishAnalysis(rawText) {
  const analysis = analyzeEnglishText(rawText);
  engState.analysis = analysis;
  engState.readRunId += 1;
  if (engState.readTimerId) {
    clearTimeout(engState.readTimerId);
    engState.readTimerId = null;
  }
  stopEnglishSpeech();
  engState.readingAll = false;
  engEl.btnReadAll.textContent = '🔊 전체 읽어주기';

  if (analysis.sentences.length === 0) {
    engEl.readerPanel.style.display = 'none';
    return;
  }

  engEl.readerPanel.style.display = 'block';
  engEl.analysisBar.innerHTML = `
    <span class="badge-pill">📝 문장 ${analysis.sentences.length}개</span>
    <span class="badge-pill">🔤 단어 ${analysis.wordCount}개</span>
    <span class="badge-pill">${analysis.levelLabel}</span>
  `;

  engEl.sentencesList.innerHTML = '';
  analysis.sentences.forEach((sentence, sIdx) => {
    const card = document.createElement('div');
    card.className = 'eng-sentence-card';
    card.dataset.sidx = String(sIdx);

    const speakBtn = document.createElement('button');
    speakBtn.type = 'button';
    speakBtn.className = 'icon-pill-btn';
    speakBtn.textContent = '🔊';
    speakBtn.ariaLabel = `${sIdx + 1}번 문장 듣기`;
    speakBtn.addEventListener('click', () => {
      engState.readRunId += 1;
      if (engState.readTimerId) {
        clearTimeout(engState.readTimerId);
        engState.readTimerId = null;
      }
      engState.readingAll = false;
      engEl.btnReadAll.textContent = '🔊 전체 읽어주기';
      document.querySelectorAll('.eng-sentence-card.reading').forEach((c) => c.classList.remove('reading'));
      card.classList.add('reading');
      speakEnglish(sentence, {
        rate: engState.slow ? 0.72 : 0.88,
        onEnd: () => card.classList.remove('reading')
      });
    });

    const wordsWrap = document.createElement('div');
    wordsWrap.className = 'eng-words-wrap';
    sentence.split(/\s+/).forEach((tok) => {
      const clean = cleanWordToken(tok);
      if (clean && /[a-zA-Z]/.test(clean)) {
        const wBtn = document.createElement('button');
        wBtn.type = 'button';
        wBtn.className = 'eng-word-btn';
        wBtn.textContent = tok;
        wBtn.addEventListener('click', () => handleWordTap(tok, wBtn));
        wordsWrap.appendChild(wBtn);
      } else {
        const span = document.createElement('span');
        span.textContent = tok;
        span.style.padding = '3px 2px';
        wordsWrap.appendChild(span);
      }
    });

    card.appendChild(speakBtn);
    card.appendChild(wordsWrap);
    engEl.sentencesList.appendChild(card);
  });
}

function readAllEnglishSentences(idx = 0, runId = null) {
  if (idx === 0 && runId === null) {
    engState.readRunId += 1;
    runId = engState.readRunId;
  }
  if (runId !== engState.readRunId || !engState.readingAll || !engState.analysis) return;
  const sentences = engState.analysis.sentences;
  if (idx >= sentences.length) {
    engState.readingAll = false;
    engEl.btnReadAll.textContent = '🔊 전체 읽어주기';
    document.querySelectorAll('.eng-sentence-card.reading').forEach((c) => c.classList.remove('reading'));
    progress.candies += 2;
    persistProgress();
    playCorrect(2, progress.settings.sfx);
    spawnConfetti(['📖', 'HACHI', '⭐']);
    return;
  }

  document.querySelectorAll('.eng-sentence-card.reading').forEach((c) => c.classList.remove('reading'));
  const card = engEl.sentencesList.querySelector(`[data-sidx="${idx}"]`);
  if (card) card.classList.add('reading');

  speakEnglish(sentences[idx], {
    rate: engState.slow ? 0.72 : 0.88,
    onEnd: () => {
      if (engState.readingAll && runId === engState.readRunId) {
        if (engState.readTimerId) clearTimeout(engState.readTimerId);
        engState.readTimerId = setTimeout(() => {
          engState.readTimerId = null;
          readAllEnglishSentences(idx + 1, runId);
        }, 280);
      }
    }
  });
}

document.getElementById('btn-go-gugudan').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  renderHome();
  showView('home');
  if (!progress.hasSeenGuide) {
    openGuide();
  }
});

function updateEngKeyStatusUi() {
  const statusEl = document.getElementById('eng-key-status');
  const inputEl = document.getElementById('eng-api-key-input');
  if (!statusEl) return;
  const hasKey = Boolean((progress.geminiApiKey || '').trim());
  statusEl.textContent = hasKey
    ? '✅ Gemini 연결됨 (무료 한도 내 정확 인식)'
    : '⚪ 기본 OCR (Gemini 키 연결 시 정확도 UP!)';
  statusEl.classList.toggle('connected', hasKey);
  if (inputEl) inputEl.value = hasKey ? progress.geminiApiKey : '';
}

document.getElementById('btn-go-english').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  updateEngKeyStatusUi();
  renderSavedEnglishWords();
  showView('english');
});

document.getElementById('btn-eng-key-toggle').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  const panel = document.getElementById('eng-key-panel');
  panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
});

document.getElementById('btn-eng-key-save').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  const val = (document.getElementById('eng-api-key-input').value || '').trim();
  progress.geminiApiKey = val;
  persistProgress();
  updateEngKeyStatusUi();
  document.getElementById('eng-key-panel').style.display = 'none';
});

document.getElementById('btn-eng-key-clear').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  progress.geminiApiKey = '';
  persistProgress();
  updateEngKeyStatusUi();
});

document.getElementById('btn-home-to-landing').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  goMathHubFromUi();
});

document.getElementById('btn-eng-back').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  goLandingFromUi();
});

el.btnLandingSfx.addEventListener('click', () => {
  progress.settings.sfx = !progress.settings.sfx;
  persistProgress();
  updateAudioButtons();
  renderLanding();
  syncBgmState();
  if (songAudio) {
    songAudio.muted = !progress.settings.sfx;
  }
  playTap(progress.settings.sfx);
});

document.getElementById('btn-eng-toggle-input').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  const hidden = engEl.inputPanel.style.display === 'none';
  engEl.inputPanel.style.display = hidden ? 'block' : 'none';
});

document.querySelectorAll('.eng-sample-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    const sample = SAMPLE_STORIES.find((s) => s.id === btn.dataset.sample);
    if (sample) {
      engEl.textarea.value = sample.text;
      renderEnglishAnalysis(sample.text);
    }
  });
});

document.getElementById('btn-eng-analyze').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  renderEnglishAnalysis(engEl.textarea.value);
});

engEl.fileInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  engEl.ocrStatus.style.display = 'block';
  engEl.ocrFill.style.width = '18%';
  const apiKey = (progress.geminiApiKey || '').trim();

  try {
    let text = '';
    if (apiKey) {
      engEl.ocrMsg.textContent = '✨ 제미나이가 책 글자를 읽고 있어요...';
      engEl.ocrFill.style.width = '55%';
      try {
        text = await extractTextWithGemini(file, apiKey);
      } catch (err) {
        if (err?.message === 'QUOTA_LIMIT') {
          engEl.ocrMsg.textContent = '⚠️ 오늘 무료 한도에 도달해 기본 OCR로 읽어볼게요...';
        } else if (err?.message === 'INVALID_KEY') {
          alert('Gemini API 키가 올바르지 않아요. 키를 다시 확인해 주세요! (기본 OCR로 읽어볼게요)');
        } else {
          engEl.ocrMsg.textContent = '⚠️ 연결이 고르지 않아 기본 OCR로 읽어볼게요...';
        }
      }
    }

    if (!text) {
      engEl.ocrMsg.textContent = '🔍 책에서 영어 글자를 읽고 있어요...';
      text = await extractTextFromImage(file, (pct) => {
        engEl.ocrFill.style.width = `${Math.max(15, pct)}%`;
        engEl.ocrMsg.textContent = `🔍 책에서 영어 글자를 읽고 있어요... (${pct}%)`;
      });
    }

    engEl.ocrStatus.style.display = 'none';
    if (!text) {
      engEl.textarea.value = '';
      alert('글자를 못 찾았어요. 밝은 곳에서 글자가 잘 보이게 다시 찍어보세요!');
      return;
    }
    engEl.textarea.value = text;
    renderEnglishAnalysis(text);
  } catch {
    engEl.ocrStatus.style.display = 'none';
    alert('사진을 읽는 중 오류가 났어요. 직접 입력하거나 다시 찍어보세요!');
  } finally {
    engEl.fileInput.value = '';
  }
});

engEl.btnReadAll.addEventListener('click', () => {
  if (!engState.analysis || engState.analysis.sentences.length === 0) return;
  if (engState.readingAll) {
    engState.readingAll = false;
    stopEnglishSpeech();
    engEl.btnReadAll.textContent = '🔊 전체 읽어주기';
    document.querySelectorAll('.eng-sentence-card.reading').forEach((c) => c.classList.remove('reading'));
  } else {
    engState.readingAll = true;
    engEl.btnReadAll.textContent = '⏹️ 읽기 멈춤';
    readAllEnglishSentences(0);
  }
});

engEl.btnSpeed.addEventListener('click', () => {
  playTap(progress.settings.sfx);
  engState.slow = !engState.slow;
  engEl.btnSpeed.textContent = engState.slow ? '🐢 천천히' : '🐰 보통';
});

document.getElementById('btn-eng-word-speak').addEventListener('click', () => {
  if (engState.selectedWord) {
    speakEnglish(engState.selectedWord, { rate: engState.slow ? 0.72 : 0.86 });
  }
});

document.getElementById('btn-eng-word-save').addEventListener('click', () => {
  if (!engState.selectedWord || engState.lookupPending) {
    playTap(progress.settings.sfx);
    return;
  }
  const low = engState.selectedWord.toLowerCase();
  const list = progress.savedEnglishWords || [];
  if (!list.some((x) => x.word.toLowerCase() === low)) {
    list.unshift({ word: engState.selectedWord, meaning: engState.selectedMeaning });
    progress.savedEnglishWords = list.slice(0, 40);
    progress.candies += 1;
    persistProgress();
    playCorrect(1, progress.settings.sfx);
    renderSavedEnglishWords();
  } else {
    playTap(progress.settings.sfx);
  }
});

// ==================== DRAWING PLAYGROUND & ANIMATED MUSEUM ====================
const drawState = {
  tab: 'color', // 'color' | 'free' | 'mission' | 'gallery'
  lastStudioTab: 'color',
  tool: 'pen', // 'pen' | 'rainbow' | 'sparkle' | 'bucket' | 'stamp' | 'eraser'
  color: DRAW_COLORS[1], // Red default so coloring starts colorful immediately
  size: 14,
  templateDan: 1,
  bgType: 'white',
  missionIdx: 0,
  missionGuide: true,
  stampId: 'pet1',
  undoStack: [],
  drawing: false,
  lastX: 0,
  lastY: 0,
  hue: 0,
  initialized: false,
  selectedArtId: null
};

const drawCanvas = document.getElementById('draw-canvas');
const drawCtx = drawCanvas ? drawCanvas.getContext('2d', { willReadFrequently: true }) : null;
const drawEl = {
  studioPanel: document.getElementById('draw-studio-panel'),
  galleryPanel: document.getElementById('draw-gallery-panel'),
  modeBar: document.getElementById('draw-mode-bar'),
  stampRow: document.getElementById('draw-stamp-row'),
  palette: document.getElementById('draw-palette'),
  museumWall: document.getElementById('museum-wall'),
  museumFloor: document.getElementById('museum-floor'),
  museumSelectedBar: document.getElementById('museum-selected-bar'),
  museumSelectedTitle: document.getElementById('museum-selected-title')
};

const stampImageCache = new Map();
DRAW_STAMPS.forEach((st) => {
  if (st.type === 'img') {
    const im = new Image();
    im.src = st.src;
    stampImageCache.set(st.id, im);
  }
});

function pushUndoSnapshot() {
  if (!drawCtx) return;
  try {
    const snap = drawCtx.getImageData(0, 0, drawCanvas.width, drawCanvas.height);
    drawState.undoStack.push(snap);
    if (drawState.undoStack.length > 15) drawState.undoStack.shift();
  } catch {
    // Ignore snapshot errors
  }
}

function resetCanvasForCurrentMode(keepUndo = false) {
  if (!drawCtx) return;
  if (!keepUndo) drawState.undoStack = [];
  const w = drawCanvas.width;
  const h = drawCanvas.height;

  if (drawState.tab === 'color') {
    fillBackground(drawCtx, w, h, 'white');
    drawColoringLineArt(drawCtx, w, h, drawState.templateDan, false);
  } else if (drawState.tab === 'free') {
    fillBackground(drawCtx, w, h, drawState.bgType);
  } else if (drawState.tab === 'mission') {
    fillBackground(drawCtx, w, h, 'white');
    if (drawState.missionGuide) {
      const mission = DRAW_MISSIONS[drawState.missionIdx];
      const guideDan = typeof mission === 'object' ? mission.dan : (drawState.missionIdx % 9) + 1;
      drawColoringLineArt(drawCtx, w, h, guideDan, true);
    }
  }
}

function renderDrawPaletteAndStamps() {
  drawEl.palette.innerHTML = '';
  DRAW_COLORS.forEach((hex) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `color-swatch ${drawState.color === hex ? 'active' : ''}`;
    btn.style.background = hex;
    btn.ariaLabel = `색상 ${hex}`;
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      drawState.color = hex;
      if (drawState.tool === 'eraser' || drawState.tool === 'rainbow' || drawState.tool === 'stamp') {
        drawState.tool = 'pen';
        syncDrawToolButtons();
      }
      renderDrawPaletteAndStamps();
    });
    drawEl.palette.appendChild(btn);
  });

  drawEl.stampRow.innerHTML = '';
  DRAW_STAMPS.forEach((st) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `icon-pill-btn ${drawState.stampId === st.id ? 'active-pill' : ''}`;
    btn.style.padding = '4px 8px';
    if (st.type === 'img') {
      btn.innerHTML = `<img src="${st.src}" style="width:20px;height:20px;object-fit:contain;" alt="${st.label}" />`;
    } else {
      btn.textContent = st.emoji;
    }
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      drawState.stampId = st.id;
      renderDrawPaletteAndStamps();
    });
    drawEl.stampRow.appendChild(btn);
  });
}

function syncDrawToolButtons() {
  document.querySelectorAll('.draw-tool-btn').forEach((btn) => {
    btn.classList.toggle('active-pill', btn.dataset.dtool === drawState.tool);
  });
  drawEl.stampRow.style.display = drawState.tool === 'stamp' ? 'flex' : 'none';
  document.querySelectorAll('.draw-size-btn').forEach((btn) => {
    btn.classList.toggle('active-pill', Number(btn.dataset.size) === drawState.size);
  });
}

function renderDrawModeBar() {
  drawEl.modeBar.innerHTML = '';
  if (drawState.tab === 'color') {
    COLORING_TEMPLATES.forEach((tpl) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `draw-chip ${drawState.templateDan === tpl.dan ? 'active' : ''}`;
      btn.innerHTML = `<img src="${TABLE_MAP[tpl.dan].petIcon}" style="width:18px;height:18px;object-fit:contain;" alt="" /> ${tpl.name}`;
      btn.addEventListener('click', () => {
        playTap(progress.settings.sfx);
        drawState.templateDan = tpl.dan;
        renderDrawModeBar();
        resetCanvasForCurrentMode();
      });
      drawEl.modeBar.appendChild(btn);
    });
  } else if (drawState.tab === 'free') {
    [
      { id: 'white', label: '📄 흰종이' },
      { id: 'sky', label: '🌤️ 하늘' },
      { id: 'meadow', label: '🌿 초원' },
      { id: 'night', label: '🌙 별밤' }
    ].forEach((bg) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `draw-chip ${drawState.bgType === bg.id ? 'active' : ''}`;
      btn.textContent = bg.label;
      btn.addEventListener('click', () => {
        playTap(progress.settings.sfx);
        drawState.bgType = bg.id;
        renderDrawModeBar();
        resetCanvasForCurrentMode();
      });
      drawEl.modeBar.appendChild(btn);
    });
  } else if (drawState.tab === 'mission') {
    const promptPill = document.createElement('span');
    promptPill.className = 'draw-chip active';
    const mission = DRAW_MISSIONS[drawState.missionIdx];
    promptPill.textContent = typeof mission === 'object' ? mission.text : mission;
    drawEl.modeBar.appendChild(promptPill);

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'draw-chip';
    nextBtn.textContent = '🎲 다른 미션';
    nextBtn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      drawState.missionIdx = (drawState.missionIdx + 1) % DRAW_MISSIONS.length;
      renderDrawModeBar();
      resetCanvasForCurrentMode();
    });
    drawEl.modeBar.appendChild(nextBtn);

    const guideBtn = document.createElement('button');
    guideBtn.type = 'button';
    guideBtn.className = `draw-chip ${drawState.missionGuide ? 'active' : ''}`;
    guideBtn.textContent = drawState.missionGuide ? '✏️ 밑그림 ON' : '✏️ 밑그림 OFF';
    guideBtn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      drawState.missionGuide = !drawState.missionGuide;
      renderDrawModeBar();
      resetCanvasForCurrentMode();
    });
    drawEl.modeBar.appendChild(guideBtn);
  }
}

// Animated Character Museum Loop
let museumVisitors = [];
let museumRafId = null;
let museumLastTs = 0;

function stopMuseumLoop() {
  if (museumRafId) {
    cancelAnimationFrame(museumRafId);
    museumRafId = null;
  }
  museumLastTs = 0;
}

function triggerVisitorAdmire(vState, customCheer = null) {
  const cheers = vState.visitor.cheers;
  const text = customCheer || cheers[Math.floor(Math.random() * cheers.length)];
  vState.bubbleNode.textContent = `${vState.visitor.name}: ${text}`;
  vState.bubbleNode.classList.add('show');
  vState.spriteNode.classList.add('admiring');
  vState.pauseLeft = 2.6;
}

function startMuseumLoop() {
  stopMuseumLoop();
  drawEl.museumFloor.innerHTML = '';
  const picked = GALLERY_VISITORS.slice(0, 4);

  museumVisitors = picked.map((visitor, idx) => {
    const xPct = 18 + idx * 21;
    const node = document.createElement('div');
    node.className = 'museum-visitor';
    node.style.left = `${xPct}%`;

    const bubbleNode = document.createElement('div');
    bubbleNode.className = 'visitor-bubble';
    bubbleNode.textContent = '';

    const spriteNode = document.createElement('div');
    spriteNode.className = 'visitor-sprite';
    spriteNode.innerHTML = `<img src="${visitor.icon}" alt="${visitor.name}" />`;

    node.appendChild(bubbleNode);
    node.appendChild(spriteNode);
    drawEl.museumFloor.appendChild(node);

    const state = {
      visitor,
      xPct,
      dir: idx % 2 === 0 ? 1 : -1,
      speed: 8 + idx * 1.4,
      pauseLeft: idx === 0 && (progress.artworks || []).length > 0 ? 2.2 : 0,
      targetPct: null,
      node,
      spriteNode,
      bubbleNode
    };

    if (state.pauseLeft > 0) {
      triggerVisitorAdmire(state);
    }

    node.addEventListener('click', () => {
      playHeart(progress.settings.sfx);
      spawnConfetti(['💖', '✨', '🎨']);
      triggerVisitorAdmire(state);
    });

    return state;
  });

  const tick = (ts) => {
    if (currentView !== 'drawing' || drawState.tab !== 'gallery') {
      museumRafId = null;
      return;
    }
    if (!museumLastTs) museumLastTs = ts;
    const dt = Math.min(0.05, (ts - museumLastTs) / 1000);
    museumLastTs = ts;

    const hasArt = (progress.artworks || []).length > 0;
    museumVisitors.forEach((v) => {
      if (v.pauseLeft > 0) {
        v.pauseLeft -= dt;
        if (v.pauseLeft <= 0) {
          v.bubbleNode.classList.remove('show');
          v.spriteNode.classList.remove('admiring');
        }
        return;
      }

      if (v.targetPct !== null) {
        const diff = v.targetPct - v.xPct;
        if (Math.abs(diff) <= 1.8) {
          v.xPct = v.targetPct;
          v.targetPct = null;
          v.node.style.left = `${v.xPct}%`;
          triggerVisitorAdmire(v);
          return;
        }
        v.dir = diff > 0 ? 1 : -1;
        v.xPct += v.dir * 18 * dt;
      } else {
        v.xPct += v.dir * v.speed * dt;
        if (v.xPct >= 88) {
          v.xPct = 88;
          v.dir = -1;
        } else if (v.xPct <= 12) {
          v.xPct = 12;
          v.dir = 1;
        }
        if (hasArt && Math.random() < 0.007) {
          triggerVisitorAdmire(v);
        }
      }

      v.node.style.left = `${v.xPct}%`;
      const img = v.spriteNode.querySelector('img');
      if (img) img.style.transform = v.dir < 0 ? 'scaleX(-1)' : 'scaleX(1)';
    });

    museumRafId = requestAnimationFrame(tick);
  };

  museumRafId = requestAnimationFrame(tick);
}

function renderMuseumGallery() {
  const prevScroll = drawEl.museumWall.scrollLeft;
  const list = progress.artworks || [];
  drawEl.museumWall.innerHTML = '';

  if (list.length === 0) {
    drawEl.museumWall.innerHTML = `
      <div class="museum-empty">
        아직 전시된 그림이 없어!<br />
        🖍️ 색칠이나 ✏️ 자유 그리기를 한 뒤 <b>전시관에 걸기</b>를 눌러봐!
      </div>
    `;
    drawEl.museumSelectedBar.style.display = 'none';
    drawState.selectedArtId = null;
  } else {
    if (!drawState.selectedArtId || !list.some((a) => a.id === drawState.selectedArtId)) {
      drawState.selectedArtId = list[0].id;
    }
    list.forEach((art, idx) => {
      const frame = document.createElement('button');
      frame.type = 'button';
      frame.className = `museum-frame ${drawState.selectedArtId === art.id ? 'selected' : ''}`;
      frame.innerHTML = `
        <img src="${art.dataUrl}" alt="${art.title}" />
        <div class="museum-plate">${art.title}</div>
      `;
      frame.addEventListener('click', () => {
        playHeart(progress.settings.sfx);
        drawState.selectedArtId = art.id;
        renderMuseumGallery();
        // Send nearest walking visitor over to admire this artwork
        if (museumVisitors.length > 0) {
          const spotPct = Math.min(82, Math.max(18, 22 + ((idx % 4) * 20)));
          const nearest = museumVisitors.reduce((best, cur) =>
            Math.abs(cur.xPct - spotPct) < Math.abs(best.xPct - spotPct) ? cur : best
          );
          nearest.pauseLeft = 0;
          nearest.bubbleNode.classList.remove('show');
          nearest.spriteNode.classList.remove('admiring');
          nearest.targetPct = spotPct;
          spawnConfetti(['💖', '✨', '⭐']);
        }
      });
      drawEl.museumWall.appendChild(frame);
    });

    const sel = list.find((a) => a.id === drawState.selectedArtId);
    if (sel) {
      drawEl.museumSelectedTitle.textContent = `🖼️ ${sel.title}`;
      drawEl.museumSelectedBar.style.display = 'flex';
    }
    drawEl.museumWall.scrollLeft = prevScroll;
  }
}

function renderDrawingView() {
  document.querySelectorAll('[data-dtab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.dtab === drawState.tab);
  });

  const isGallery = drawState.tab === 'gallery';
  drawEl.studioPanel.style.display = isGallery ? 'none' : 'block';
  drawEl.galleryPanel.style.display = isGallery ? 'block' : 'none';

  if (isGallery) {
    renderMuseumGallery();
    startMuseumLoop();
  } else {
    stopMuseumLoop();
    renderDrawModeBar();
    renderDrawPaletteAndStamps();
    syncDrawToolButtons();
    if (!drawState.initialized) {
      drawState.initialized = true;
      resetCanvasForCurrentMode();
    }
  }
}

function getCanvasPoint(e) {
  const rect = drawCanvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (drawCanvas.width / rect.width),
    y: (e.clientY - rect.top) * (drawCanvas.height / rect.height)
  };
}

function drawStampAt(x, y) {
  const st = DRAW_STAMPS.find((s) => s.id === drawState.stampId) || DRAW_STAMPS[0];
  const sz = drawState.size * 4.5;
  drawCtx.save();
  if (st.type === 'img') {
    const im = stampImageCache.get(st.id);
    if (im && im.complete) {
      drawCtx.drawImage(im, x - sz / 2, y - sz / 2, sz, sz);
    }
  } else {
    drawCtx.font = `${Math.round(sz)}px sans-serif`;
    drawCtx.textAlign = 'center';
    drawCtx.textBaseline = 'middle';
    drawCtx.fillText(st.emoji, x, y);
  }
  drawCtx.restore();
}

function drawSparklesAlong(x, y) {
  const icons = ['✦', '★', '●'];
  drawCtx.save();
  for (let i = 0; i < 3; i++) {
    const ox = (Math.random() - 0.5) * drawState.size * 2.4;
    const oy = (Math.random() - 0.5) * drawState.size * 2.4;
    drawCtx.fillStyle = `hsl(${Math.floor(Math.random() * 360)}, 90%, 62%)`;
    drawCtx.font = `${Math.round(10 + Math.random() * 12)}px sans-serif`;
    drawCtx.fillText(icons[i % icons.length], x + ox, y + oy);
  }
  drawCtx.restore();
}

if (drawCanvas && drawCtx) {
  drawCanvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const pt = getCanvasPoint(e);
    pushUndoSnapshot();

    if (drawState.tool === 'bucket') {
      const filled = floodFillCanvas(drawCtx, pt.x, pt.y, drawState.color);
      if (filled) {
        playTap(progress.settings.sfx);
      } else {
        drawState.undoStack.pop();
      }
      return;
    }
    if (drawState.tool === 'stamp') {
      drawStampAt(pt.x, pt.y);
      playHeart(progress.settings.sfx);
      return;
    }

    drawCanvas.setPointerCapture(e.pointerId);
    drawState.drawing = true;
    drawState.lastX = pt.x;
    drawState.lastY = pt.y;

    drawCtx.save();
    drawCtx.lineCap = 'round';
    drawCtx.lineJoin = 'round';
    drawCtx.lineWidth = drawState.size;
    drawCtx.strokeStyle =
      drawState.tool === 'eraser'
        ? '#FFFFFF'
        : drawState.tool === 'rainbow'
        ? `hsl(${drawState.hue}, 90%, 55%)`
        : drawState.color;
    drawCtx.beginPath();
    drawCtx.moveTo(pt.x, pt.y);
    drawCtx.lineTo(pt.x + 0.1, pt.y + 0.1);
    drawCtx.stroke();
    drawCtx.restore();

    if (drawState.tool === 'sparkle') {
      drawSparklesAlong(pt.x, pt.y);
    }
  });

  drawCanvas.addEventListener('pointermove', (e) => {
    if (!drawState.drawing) return;
    e.preventDefault();
    const pt = getCanvasPoint(e);

    if (drawState.tool === 'rainbow') {
      drawState.hue = (drawState.hue + 8) % 360;
    }

    drawCtx.save();
    drawCtx.lineCap = 'round';
    drawCtx.lineJoin = 'round';
    drawCtx.lineWidth = drawState.size;
    drawCtx.strokeStyle =
      drawState.tool === 'eraser'
        ? '#FFFFFF'
        : drawState.tool === 'rainbow'
        ? `hsl(${drawState.hue}, 90%, 55%)`
        : drawState.color;
    drawCtx.beginPath();
    drawCtx.moveTo(drawState.lastX, drawState.lastY);
    drawCtx.lineTo(pt.x, pt.y);
    drawCtx.stroke();
    drawCtx.restore();

    if (drawState.tool === 'sparkle') {
      drawSparklesAlong(pt.x, pt.y);
    }

    drawState.lastX = pt.x;
    drawState.lastY = pt.y;
  });

  const endStroke = () => {
    drawState.drawing = false;
  };
  drawCanvas.addEventListener('pointerup', endStroke);
  drawCanvas.addEventListener('pointercancel', endStroke);
}

document.getElementById('btn-go-drawing').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  renderDrawingView();
  showView('drawing');
});

document.getElementById('btn-draw-back').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  stopMuseumLoop();
  goArtHubFromUi();
});

document.querySelectorAll('[data-dtab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    drawState.tab = btn.dataset.dtab;
    if (drawState.tab !== 'gallery') {
      if (drawState.lastStudioTab !== drawState.tab) {
        resetCanvasForCurrentMode();
      }
      drawState.lastStudioTab = drawState.tab;
    }
    renderDrawingView();
  });
});

document.querySelectorAll('.draw-tool-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    drawState.tool = btn.dataset.dtool;
    syncDrawToolButtons();
  });
});

document.querySelectorAll('.draw-size-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    drawState.size = Number(btn.dataset.size);
    syncDrawToolButtons();
  });
});

document.getElementById('btn-draw-undo').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  if (drawState.undoStack.length > 0 && drawCtx) {
    const prev = drawState.undoStack.pop();
    drawCtx.putImageData(prev, 0, 0);
  }
});

document.getElementById('btn-draw-clear').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  pushUndoSnapshot();
  resetCanvasForCurrentMode(true);
});

document.getElementById('btn-draw-save-gallery').addEventListener('click', () => {
  if (!drawCanvas) return;
  const thumb = document.createElement('canvas');
  thumb.width = 400;
  thumb.height = 320;
  const tctx = thumb.getContext('2d');
  tctx.drawImage(drawCanvas, 0, 0, thumb.width, thumb.height);
  const dataUrl = thumb.toDataURL('image/jpeg', 0.82);

  const tpl = COLORING_TEMPLATES.find((c) => c.dan === drawState.templateDan);
  const title =
    drawState.tab === 'color'
      ? `${tpl ? tpl.name : '캐릭터'} 색칠`
      : drawState.tab === 'mission'
      ? `미션 그림 #${(progress.artworks || []).length + 1}`
      : `자유 그림 #${(progress.artworks || []).length + 1}`;

  const newArt = {
    id: `art_${Date.now()}`,
    title,
    dataUrl,
    date: new Date().toISOString()
  };

  progress.artworks = [newArt, ...(progress.artworks || [])].slice(0, 12);
  progress.candies += 3;
  persistProgress();
  playFanfare(progress.settings.sfx);
  spawnConfetti(['🎨', '🖼️', 'HACHI', '✨']);

  drawState.selectedArtId = newArt.id;
  drawState.tab = 'gallery';
  renderDrawingView();
});

document.getElementById('btn-draw-download').addEventListener('click', () => {
  if (!drawCanvas) return;
  playTap(progress.settings.sfx);
  const link = document.createElement('a');
  link.download = `chiikawa-art-${Date.now()}.png`;
  link.href = drawCanvas.toDataURL('image/png');
  link.click();
});

document.getElementById('btn-museum-download').addEventListener('click', () => {
  const art = (progress.artworks || []).find((a) => a.id === drawState.selectedArtId);
  if (!art) return;
  playTap(progress.settings.sfx);
  const link = document.createElement('a');
  link.download = `museum-${art.id}.jpg`;
  link.href = art.dataUrl;
  link.click();
});

document.getElementById('btn-museum-delete').addEventListener('click', () => {
  if (!drawState.selectedArtId) return;
  playTap(progress.settings.sfx);
  progress.artworks = (progress.artworks || []).filter((a) => a.id !== drawState.selectedArtId);
  drawState.selectedArtId = null;
  persistProgress();
  renderMuseumGallery();
});

// ==================== STEPPING-STONE BRIDGE RUN GAME ====================
const bridgeState = {
  diff: 'easy', // 'easy' (2) | 'normal' (3) | 'hard' (4)
  order: 'seq', // 'seq' (1→2→3단 순서 후 랜덤) | 'random'
  dans: new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]),
  questCtx: null,
  goalSteps: 0,
  elapsedSec: 0,
  running: false,
  locked: false,
  timeLeft: 60,
  steps: 0,
  wrongCount: 0,
  combo: 0,
  maxCombo: 0,
  earnedCandies: 0,
  mistakeMap: new Map(),
  timerId: null,
  stepTimeoutId: null,
  seqQueue: [],
  seqIndex: 0,
  announcedRandom: false,
  runnerLeftPct: 50,
  runnerBottomPx: 6,
  activeRowData: null,
  upcomingRowData: null
};

const bridgeEl = {
  bestLabel: document.getElementById('bridge-best-label'),
  setup: document.getElementById('bridge-setup'),
  danChips: document.getElementById('bridge-dan-chips'),
  play: document.getElementById('bridge-play'),
  result: document.getElementById('bridge-result'),
  questStarBar: document.getElementById('bridge-quest-star-bar'),
  qElapsed: document.getElementById('bridge-q-elapsed'),
  qStars: document.getElementById('bridge-q-stars'),
  qTarget: document.getElementById('bridge-q-target'),
  steps: document.getElementById('bridge-steps'),
  correct: document.getElementById('bridge-correct'),
  wrong: document.getElementById('bridge-wrong'),
  phasePill: document.getElementById('bridge-phase-pill'),
  combo: document.getElementById('bridge-combo'),
  time: document.getElementById('bridge-time'),
  equation: document.getElementById('bridge-equation'),
  status: document.getElementById('bridge-status'),
  stage: document.getElementById('bridge-stage'),
  world: document.getElementById('bridge-world'),
  rows: document.getElementById('bridge-rows'),
  runner: document.getElementById('bridge-runner'),
  resBadge: document.getElementById('bridge-result-badge'),
  resStars: document.getElementById('bridge-res-stars'),
  resTimeBanner: document.getElementById('bridge-res-time-banner'),
  resTitle: document.getElementById('bridge-res-title'),
  resSteps: document.getElementById('bridge-res-steps'),
  resCorrect: document.getElementById('bridge-res-correct'),
  resWrong: document.getElementById('bridge-res-wrong'),
  resCombo: document.getElementById('bridge-res-combo'),
  resCandies: document.getElementById('bridge-res-candies'),
  reviewBox: document.getElementById('bridge-review-box'),
  reviewList: document.getElementById('bridge-review-list'),
  btnNextQuest: document.getElementById('btn-bridge-next-quest'),
  btnRetry: document.getElementById('btn-bridge-retry'),
  btnSetup: document.getElementById('btn-bridge-setup')
};

function stopBridgeGame() {
  if (bridgeState.timerId) {
    clearInterval(bridgeState.timerId);
    bridgeState.timerId = null;
  }
  if (bridgeState.stepTimeoutId) {
    clearTimeout(bridgeState.stepTimeoutId);
    bridgeState.stepTimeoutId = null;
  }
  bridgeState.running = false;
  bridgeState.locked = false;
}

function generateBridgeChoices(dan, b, count) {
  const ans = dan * b;
  const distractors = generateChoices(dan, b)
    .filter((x) => x !== ans)
    .slice(0, Math.max(1, count - 1));
  return shuffle([ans, ...distractors]);
}

function moveBridgeRunner(leftPct, bottomPx, hop = false) {
  if (!bridgeEl.runner) return;
  bridgeEl.runner.style.left = `${leftPct}%`;
  bridgeEl.runner.style.bottom = `${bottomPx}px`;
  if (hop) {
    bridgeEl.runner.classList.remove('hop');
    void bridgeEl.runner.offsetWidth;
    bridgeEl.runner.classList.add('hop');
  }
}

function updateBridgeCamera(landedSteps) {
  if (!bridgeEl.world) return;
  const offsetY = landedSteps <= 0 ? 0 : 78 + (landedSteps - 1) * 96;
  bridgeEl.world.style.transform = `translateY(${offsetY}px)`;
}

function buildBridgeSeqQueue() {
  const sortedDans = [...bridgeState.dans].sort((a, b) => a - b);
  const queue = [];
  sortedDans.forEach((dan) => {
    for (let b = 1; b <= 9; b += 1) {
      queue.push({ dan, b, ans: dan * b, isRandom: false });
    }
  });
  return queue;
}

function pullBridgeQuestion() {
  if (bridgeState.order === 'seq' && bridgeState.seqIndex < bridgeState.seqQueue.length) {
    const item = bridgeState.seqQueue[bridgeState.seqIndex];
    bridgeState.seqIndex += 1;
    return item;
  }
  const dans = [...bridgeState.dans];
  const dan = dans[Math.floor(Math.random() * dans.length)];
  const b = 1 + Math.floor(Math.random() * 9);
  return { dan, b, ans: dan * b, isRandom: true };
}

function createBridgeRow(rowIdx, q, isUpcoming) {
  const count = bridgeState.diff === 'easy' ? 2 : bridgeState.diff === 'normal' ? 3 : 4;
  const choices = generateBridgeChoices(q.dan, q.b, count);

  const rowEl = document.createElement('div');
  rowEl.className = `bridge-row cols-${count}${isUpcoming ? ' upcoming' : ''}`;
  rowEl.dataset.rowIdx = String(rowIdx);

  choices.forEach((val, colIdx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bridge-tile';
    btn.textContent = String(val);
    const colLeftPct = ((colIdx + 0.5) / count) * 100;
    btn.addEventListener('click', () => handleBridgeTileTap(val, btn, rowIdx, colLeftPct));
    rowEl.appendChild(btn);
  });

  bridgeEl.rows.appendChild(rowEl);
  return rowEl;
}

function activateCurrentBridgeRow(fromStep = false) {
  const active = bridgeState.activeRowData;
  if (!active) return;
  const q = active.q;
  active.rowEl.classList.remove('upcoming');

  bridgeEl.equation.textContent = `${q.dan} × ${q.b} = ?`;
  if (bridgeEl.phasePill) {
    bridgeEl.phasePill.textContent = q.isRandom ? '🎲 랜덤' : `📶 ${q.dan}단`;
  }

  if (q.isRandom && bridgeState.order === 'seq' && !bridgeState.announcedRandom) {
    bridgeState.announcedRandom = true;
    bridgeEl.status.textContent = '🎉 순서 완료! 이제 랜덤 구구단 계속 도전!';
  } else {
    bridgeEl.status.textContent = '정답 징검다리를 눌러 앞으로 점프해 봐!';
  }

  bridgeState.locked = false;
  if (progress.settings.voice) {
    speakKorean(getGugudanPromptSpeech(q.dan, q.b), true, { interrupt: !fromStep });
  }
}

function renderBridgeSetup() {
  stopBridgeGame();
  bridgeEl.bestLabel.textContent = String(progress.bridgeBestScore || 0);
  bridgeEl.setup.style.display = 'block';
  bridgeEl.play.style.display = 'none';
  bridgeEl.result.style.display = 'none';

  document.querySelectorAll('.bridge-order-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.border === bridgeState.order);
  });

  document.querySelectorAll('.bridge-diff-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.bdiff === bridgeState.diff);
  });

  bridgeEl.danChips.innerHTML = '';
  [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((dan) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `dan-chip ${bridgeState.dans.has(dan) ? 'selected' : ''}`;
    btn.textContent = `${dan}단`;
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      if (bridgeState.dans.has(dan)) {
        if (bridgeState.dans.size > 1) bridgeState.dans.delete(dan);
      } else {
        bridgeState.dans.add(dan);
      }
      renderBridgeSetup();
    });
    bridgeEl.danChips.appendChild(btn);
  });
}

function handleBridgeTileTap(val, tileBtn, rowIdx, colLeftPct) {
  if (!bridgeState.running || bridgeState.locked || !bridgeState.activeRowData) return;
  if (rowIdx !== bridgeState.activeRowData.rowIdx) return;

  const q = bridgeState.activeRowData.q;
  bridgeState.locked = true;

  const rowBottomPx = 96 + (rowIdx - 1) * 96;
  moveBridgeRunner(colLeftPct, rowBottomPx, true);

  if (val === q.ans) {
    tileBtn.classList.add('correct');
    bridgeState.runnerLeftPct = colLeftPct;
    bridgeState.runnerBottomPx = rowBottomPx;
    bridgeState.steps += 1;
    bridgeState.combo += 1;
    if (bridgeState.combo > bridgeState.maxCombo) bridgeState.maxCombo = bridgeState.combo;

    const gain = bridgeState.combo >= 3 ? 3 : 2;
    bridgeState.earnedCandies += gain;
    progress.candies += gain;
    persistProgress();

    bridgeEl.steps.textContent = bridgeState.questCtx
      ? `${bridgeState.steps}/${bridgeState.goalSteps}`
      : String(bridgeState.steps);
    if (bridgeEl.correct) bridgeEl.correct.textContent = String(bridgeState.steps);
    if (bridgeState.combo >= 2) {
      bridgeEl.combo.textContent = `🔥 ${bridgeState.combo}콤보`;
      bridgeEl.combo.classList.add('show');
    }

    playCorrect(bridgeState.combo, progress.settings.sfx);
    spawnConfetti(['⭐', '✨', 'HACHI']);
    bridgeEl.equation.textContent = `${q.dan} × ${q.b} = ${q.ans}`;
    bridgeEl.status.innerHTML = `점프 성공! ${getGugudanChant(q.dan, q.b)}! (+${HACHI_IMG}${gain})`;

    if (progress.settings.voice) {
      speakKorean(getGugudanChant(q.dan, q.b), true);
    }

    bridgeState.stepTimeoutId = setTimeout(() => {
      if (!bridgeState.running) return;
      bridgeState.activeRowData.rowEl.classList.add('passed');
      updateBridgeCamera(bridgeState.steps);

      if (bridgeState.questCtx && bridgeState.steps >= bridgeState.goalSteps) {
        finishBridgeGame();
        return;
      }

      const nextActive = bridgeState.upcomingRowData;
      if (!nextActive) {
        finishBridgeGame();
        return;
      }
      const newUpcomingIdx = nextActive.rowIdx + 1;
      if (bridgeState.questCtx && newUpcomingIdx > bridgeState.goalSteps) {
        const goalRow = document.createElement('div');
        goalRow.className = 'bridge-goal-row';
        goalRow.innerHTML = '<div class="bridge-goal-pill">🏁 골인!</div>';
        bridgeEl.rows.appendChild(goalRow);
        bridgeState.activeRowData = nextActive;
        bridgeState.upcomingRowData = null;
        activateCurrentBridgeRow(true);
      } else {
        const newUpcomingQ = pullBridgeQuestion();
        const newUpcomingEl = createBridgeRow(newUpcomingIdx, newUpcomingQ, true);
        bridgeState.activeRowData = nextActive;
        bridgeState.upcomingRowData = { rowIdx: newUpcomingIdx, q: newUpcomingQ, rowEl: newUpcomingEl };
        activateCurrentBridgeRow(true);
      }
    }, 380);
  } else {
    tileBtn.classList.add('wrong');
    tileBtn.disabled = true;
    bridgeState.wrongCount += 1;
    if (bridgeEl.wrong) bridgeEl.wrong.textContent = String(bridgeState.wrongCount);
    bridgeState.combo = 0;
    bridgeEl.combo.classList.remove('show');
    playWrong(progress.settings.sfx);

    const key = `${q.dan}×${q.b}`;
    if (!bridgeState.mistakeMap.has(key)) {
      bridgeState.mistakeMap.set(key, { dan: q.dan, b: q.b, ans: q.ans });
    }
    bridgeEl.status.textContent = `앗! ${val} 칸이 흔들려요~ 다른 칸을 눌러봐!`;

    bridgeState.stepTimeoutId = setTimeout(() => {
      if (!bridgeState.running) return;
      moveBridgeRunner(bridgeState.runnerLeftPct, bridgeState.runnerBottomPx, true);
      bridgeState.locked = false;
    }, 400);
  }
}

function updateBridgeQuestStarBar() {
  if (!bridgeState.questCtx) return;
  const th = STAR_THRESHOLDS.jump;
  const stars = calcTimeStars(bridgeState.elapsedSec, th.s3, th.s2);
  if (bridgeEl.qElapsed) bridgeEl.qElapsed.textContent = formatElapsedShort(bridgeState.elapsedSec);
  if (bridgeEl.qStars) bridgeEl.qStars.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  if (bridgeEl.qTarget) bridgeEl.qTarget.textContent = `목표 ${th.s3}초`;
}

function finishBridgeGame() {
  stopBridgeGame();
  playFanfare(progress.settings.sfx);
  spawnConfetti(['🏃', '🎉', 'HACHI', '⭐']);

  const isQuest = Boolean(bridgeState.questCtx);
  const isBest = !isQuest && bridgeState.steps > (progress.bridgeBestScore || 0);
  if (isBest) {
    progress.bridgeBestScore = bridgeState.steps;
    persistProgress();
  }

  bridgeEl.play.style.display = 'none';
  bridgeEl.result.style.display = 'block';
  bridgeEl.bestLabel.textContent = String(progress.bridgeBestScore || 0);
  bridgeEl.resBadge.style.display = isBest && bridgeState.steps > 0 ? 'inline-block' : 'none';
  bridgeEl.resSteps.textContent = `${bridgeState.steps}칸`;
  if (bridgeEl.resCorrect) bridgeEl.resCorrect.textContent = `${bridgeState.steps}개`;
  if (bridgeEl.resWrong) bridgeEl.resWrong.textContent = `${bridgeState.wrongCount}개`;
  bridgeEl.resCombo.textContent = `🔥 ${bridgeState.maxCombo}`;
  bridgeEl.resCandies.innerHTML = `${HACHI_IMG} +${bridgeState.earnedCandies}`;

  if (isQuest) {
    const qDan = bridgeState.questCtx.dan;
    const th = STAR_THRESHOLDS.jump;
    const stars = calcTimeStars(bridgeState.elapsedSec, th.s3, th.s2);
    const banner = getTimeStarBannerData(bridgeState.elapsedSec, stars, th);
    recordQuestStars(qDan, 2, stars);

    if (bridgeEl.resTitle) bridgeEl.resTitle.textContent = `🏃 ${qDan}단 징검다리 완주!`;
    if (bridgeEl.resStars) {
      bridgeEl.resStars.style.display = 'block';
      bridgeEl.resStars.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
    }
    if (bridgeEl.resTimeBanner) {
      bridgeEl.resTimeBanner.style.display = 'inline-block';
      bridgeEl.resTimeBanner.className = `result-time-banner ${banner.tier}`;
      bridgeEl.resTimeBanner.textContent = banner.text;
    }
    if (bridgeEl.btnRetry) bridgeEl.btnRetry.textContent = stars < 3 ? '🔄 별 3개 다시 도전!' : '🔄 다시 건너기!';
    if (bridgeEl.btnNextQuest) {
      bridgeEl.btnNextQuest.style.display = 'inline-flex';
      bridgeEl.btnNextQuest.textContent = '➡️ 3단계: 짝꿍 찾기!';
      bridgeEl.btnNextQuest.onclick = () => {
        playTap(progress.settings.sfx);
        launchQuestStep(qDan, 3);
      };
    }
    if (bridgeEl.btnSetup) bridgeEl.btnSetup.style.display = 'none';
    maybeTriggerDanClear(qDan);
  } else {
    if (bridgeEl.resTitle) bridgeEl.resTitle.textContent = '1분 징검다리 완료!';
    if (bridgeEl.resStars) bridgeEl.resStars.style.display = 'none';
    if (bridgeEl.resTimeBanner) bridgeEl.resTimeBanner.style.display = 'none';
    if (bridgeEl.btnRetry) bridgeEl.btnRetry.textContent = '🔄 다시 도전!';
    if (bridgeEl.btnNextQuest) bridgeEl.btnNextQuest.style.display = 'none';
    if (bridgeEl.btnSetup) bridgeEl.btnSetup.style.display = 'inline-flex';
  }

  if (bridgeState.mistakeMap.size > 0) {
    bridgeEl.reviewBox.style.display = 'block';
    bridgeEl.reviewList.innerHTML = '';
    bridgeState.mistakeMap.forEach((m) => {
      const pill = document.createElement('span');
      pill.className = 'review-pill';
      pill.textContent = `${m.dan} × ${m.b} = ${m.ans}`;
      bridgeEl.reviewList.appendChild(pill);
    });
  } else {
    bridgeEl.reviewBox.style.display = 'none';
  }
}

function startBridgeGame(questCtx = null) {
  stopBridgeGame();
  bridgeState.questCtx = questCtx;
  bridgeState.goalSteps = questCtx ? 9 : 0;
  bridgeState.elapsedSec = 0;
  bridgeState.running = true;
  bridgeState.locked = false;
  bridgeState.timeLeft = 60;
  bridgeState.steps = 0;
  bridgeState.wrongCount = 0;
  bridgeState.combo = 0;
  bridgeState.maxCombo = 0;
  bridgeState.earnedCandies = 0;
  bridgeState.mistakeMap = new Map();
  bridgeState.seqQueue = bridgeState.order === 'seq' ? buildBridgeSeqQueue() : [];
  bridgeState.seqIndex = 0;
  bridgeState.announcedRandom = false;
  bridgeState.runnerLeftPct = 50;
  bridgeState.runnerBottomPx = 6;

  bridgeEl.setup.style.display = 'none';
  bridgeEl.result.style.display = 'none';
  bridgeEl.play.style.display = 'flex';
  bridgeEl.steps.textContent = questCtx ? '0/9' : '0';
  if (bridgeEl.correct) bridgeEl.correct.textContent = '0';
  if (bridgeEl.wrong) bridgeEl.wrong.textContent = '0';
  bridgeEl.time.textContent = questCtx ? '0' : '60';
  bridgeEl.combo.classList.remove('show');

  if (bridgeEl.questStarBar) {
    bridgeEl.questStarBar.style.display = questCtx ? 'flex' : 'none';
  }
  if (questCtx) updateBridgeQuestStarBar();

  bridgeEl.rows.innerHTML = '';
  const startRowEl = document.createElement('div');
  startRowEl.className = 'bridge-start-row';
  const startStone = document.createElement('div');
  startStone.className = 'bridge-current-stone';
  startStone.textContent = questCtx ? `🚩 ${questCtx.dan}단 출발!` : '🚩 출발!';
  startRowEl.appendChild(startStone);
  bridgeEl.rows.appendChild(startRowEl);

  updateBridgeCamera(0);
  moveBridgeRunner(50, 6, false);

  const q1 = pullBridgeQuestion();
  const row1El = createBridgeRow(1, q1, false);
  const q2 = pullBridgeQuestion();
  const row2El = createBridgeRow(2, q2, true);

  bridgeState.activeRowData = { rowIdx: 1, q: q1, rowEl: row1El };
  bridgeState.upcomingRowData = { rowIdx: 2, q: q2, rowEl: row2El };
  activateCurrentBridgeRow();

  bridgeState.timerId = setInterval(() => {
    if (!bridgeState.running || document.hidden) return;
    if (bridgeState.questCtx) {
      bridgeState.elapsedSec += 1;
      bridgeEl.time.textContent = String(bridgeState.elapsedSec);
      updateBridgeQuestStarBar();
    } else {
      bridgeState.timeLeft -= 1;
      bridgeEl.time.textContent = String(Math.max(0, bridgeState.timeLeft));
      if (bridgeState.timeLeft <= 0) {
        finishBridgeGame();
      }
    }
  }, 1000);
}

document.getElementById('btn-open-bridge').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  bridgeState.questCtx = null;
  renderBridgeSetup();
  showView('bridge');
});

document.getElementById('btn-bridge-back').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  stopBridgeGame();
  goHomeFromUi();
});

document.querySelectorAll('.bridge-order-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    bridgeState.order = btn.dataset.border;
    renderBridgeSetup();
  });
});

document.querySelectorAll('.bridge-diff-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    bridgeState.diff = btn.dataset.bdiff;
    renderBridgeSetup();
  });
});

document.getElementById('btn-bridge-start').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  startBridgeGame(null);
});

document.getElementById('btn-bridge-retry').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  startBridgeGame(bridgeState.questCtx);
});

document.getElementById('btn-bridge-setup').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  bridgeState.questCtx = null;
  renderBridgeSetup();
});

// ==================== ARCADE BOSS RESCUE GAME ====================
const BOSS_ORB_ICONS = ['💧', '⚡', '🔥', '⭐'];
const BOSS_TAUNTS = ['크하하! 날 이겨봐라!', '어림없지~!', '구구단 마법이 무섭지 않지!', '호호! 더 빠르게 풀어봐!'];
const BOSS_HURT_LINES = ['으악! 따가워!', '아야야! 세다!', '헉! 빗나가지 않네!', '어이쿠! 힘이 빠져!'];

const bossState = {
  dan: 1,
  questCtx: null,
  running: false,
  locked: false,
  hp: 9,
  maxHp: 9,
  queue: [],
  hits: 0,
  mistakes: 0,
  combo: 0,
  maxCombo: 0,
  earnedCandies: 0,
  elapsedSec: 0,
  mistakeMap: new Map(),
  timerId: null,
  actionTimerId: null
};

const bossEl = {
  titleDan: document.getElementById('boss-title-dan'),
  candies: document.getElementById('boss-candies'),
  elapsed: document.getElementById('boss-elapsed'),
  liveStars: document.getElementById('boss-live-stars'),
  targetLabel: document.getElementById('boss-target-label'),
  play: document.getElementById('boss-play'),
  result: document.getElementById('boss-result'),
  villainMsg: document.getElementById('boss-villain-msg'),
  villain: document.getElementById('boss-villain'),
  hpFill: document.getElementById('boss-hp-fill'),
  hpText: document.getElementById('boss-hp-text'),
  cage: document.getElementById('boss-cage'),
  petImg: document.getElementById('boss-pet-img'),
  cageLabel: document.getElementById('boss-cage-label'),
  fxLayer: document.getElementById('boss-fx-layer'),
  hero: document.getElementById('boss-hero'),
  heroMsg: document.getElementById('boss-hero-msg'),
  comboPill: document.getElementById('boss-combo-pill'),
  equation: document.getElementById('boss-equation'),
  orbs: document.getElementById('boss-orbs'),
  resNewBadge: document.getElementById('boss-res-new-badge'),
  resPet: document.getElementById('boss-res-pet'),
  resStars: document.getElementById('boss-res-stars'),
  resTimeBanner: document.getElementById('boss-res-time-banner'),
  resTitle: document.getElementById('boss-res-title'),
  resCheer: document.getElementById('boss-res-cheer'),
  resTime: document.getElementById('boss-res-time'),
  resHits: document.getElementById('boss-res-hits'),
  resCombo: document.getElementById('boss-res-combo'),
  resCandies: document.getElementById('boss-res-candies'),
  reviewBox: document.getElementById('boss-review-box'),
  reviewList: document.getElementById('boss-review-list'),
  btnNext: document.getElementById('btn-boss-next'),
  btnRetry: document.getElementById('btn-boss-retry')
};

function stopBossGame() {
  if (bossState.timerId) {
    clearInterval(bossState.timerId);
    bossState.timerId = null;
  }
  if (bossState.actionTimerId) {
    clearTimeout(bossState.actionTimerId);
    bossState.actionTimerId = null;
  }
  bossState.running = false;
  bossState.locked = false;
}

function updateBossStarBar() {
  const th = STAR_THRESHOLDS.battle;
  const stars = calcTimeStars(bossState.elapsedSec, th.s3, th.s2);
  if (bossEl.elapsed) bossEl.elapsed.textContent = formatElapsedShort(bossState.elapsedSec);
  if (bossEl.liveStars) bossEl.liveStars.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  if (bossEl.targetLabel) bossEl.targetLabel.textContent = `목표 ${th.s3}초`;
}

function updateBossHpUi() {
  const pct = Math.max(0, Math.round((bossState.hp / bossState.maxHp) * 100));
  if (bossEl.hpFill) bossEl.hpFill.style.width = `${pct}%`;
  if (bossEl.hpText) bossEl.hpText.textContent = `HP ${Math.max(0, bossState.hp)} / ${bossState.maxHp}`;
  if (bossEl.cage) {
    bossEl.cage.classList.toggle('crack-1', bossState.hp <= 6 && bossState.hp > 3);
    bossEl.cage.classList.toggle('crack-2', bossState.hp <= 3 && bossState.hp > 0);
  }
}

function spawnBossFx(cls, text) {
  if (!bossEl.fxLayer) return;
  const node = document.createElement('div');
  node.className = cls;
  node.textContent = text;
  bossEl.fxLayer.appendChild(node);
  setTimeout(() => node.remove(), 680);
}

function dealBossQuestion() {
  if (!bossState.running) return;
  if (bossState.hp <= 0 || bossState.queue.length === 0) {
    finishBossGame();
    return;
  }
  bossState.locked = false;
  const q = bossState.queue[0];
  bossEl.equation.textContent = `${q.dan} × ${q.b} = ?`;

  const choices = generateChoices(q.dan, q.b);
  bossEl.orbs.innerHTML = '';
  choices.forEach((val, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `boss-orb-btn orb-${idx % 4}`;
    btn.innerHTML = `<span class="orb-ico">${BOSS_ORB_ICONS[idx % 4]}</span><span>${val}</span>`;
    btn.addEventListener('click', () => handleBossOrbTap(val, btn));
    bossEl.orbs.appendChild(btn);
  });

  if (progress.settings.voice) {
    speakKorean(getGugudanPromptSpeech(q.dan, q.b), true);
  }
}

function handleBossOrbTap(val, btn) {
  if (!bossState.running || bossState.locked || bossState.queue.length === 0) return;
  const q = bossState.queue[0];
  const ans = q.dan * q.b;

  if (val === ans) {
    bossState.locked = true;
    btn.classList.add('correct-flash');
    bossState.combo += 1;
    if (bossState.combo > bossState.maxCombo) bossState.maxCombo = bossState.combo;
    bossState.hits += 1;
    bossState.hp -= 1;

    const isFever = bossState.combo >= 3;
    const gain = isFever ? 4 : 2;
    bossState.earnedCandies += gain;
    progress.candies += gain;
    persistProgress();

    bossEl.comboPill.textContent = isFever ? `⚡ ${bossState.combo}필살!` : `🔥 ${bossState.combo}콤보`;
    bossEl.comboPill.classList.toggle('show', bossState.combo >= 2);

    bossEl.hero.classList.remove('cast');
    void bossEl.hero.offsetWidth;
    bossEl.hero.classList.add('cast');

    spawnBossFx('boss-projectile', isFever ? '🌈' : '⭐');
    setTimeout(() => {
      if (!bossState.running) return;
      spawnBossFx('boss-dmg-pop', isFever ? '크리티컬! -1' : '-1 💥');
      bossEl.villain.classList.remove('boss-hit');
      void bossEl.villain.offsetWidth;
      bossEl.villain.classList.add('boss-hit');
    }, 180);

    if (isFever) playFever(progress.settings.sfx);
    else playBossHit(bossState.combo, progress.settings.sfx);

    spawnConfetti(isFever ? ['🔥', '⚡', 'HACHI', '⭐'] : ['⭐', '✨', '💥']);
    updateBossHpUi();

    const chant = getGugudanChant(q.dan, q.b);
    bossEl.equation.textContent = `${q.dan} × ${q.b} = ${ans}`;
    bossEl.villainMsg.textContent = BOSS_HURT_LINES[Math.floor(Math.random() * BOSS_HURT_LINES.length)];
    bossEl.heroMsg.innerHTML = `${isFever ? '⚡ 필살기 명중!' : '명중!'} ${chant}! (+${HACHI_IMG}${gain})`;

    if (progress.settings.voice) {
      speakKorean(`${chant}! 명중!`, true);
    }

    bossState.queue.shift();
    if (bossState.actionTimerId) clearTimeout(bossState.actionTimerId);
    bossState.actionTimerId = setTimeout(() => {
      bossState.actionTimerId = null;
      if (!bossState.running) return;
      if (bossState.hp <= 0) {
        finishBossGame();
      } else {
        dealBossQuestion();
      }
    }, 480);
  } else {
    btn.classList.add('wrong-flash');
    btn.disabled = true;
    bossState.combo = 0;
    bossState.mistakes += 1;
    bossEl.comboPill.classList.remove('show');
    playWrong(progress.settings.sfx);

    const key = `${q.dan}×${q.b}`;
    if (!bossState.mistakeMap.has(key)) {
      bossState.mistakeMap.set(key, { dan: q.dan, b: q.b, ans });
    }

    spawnBossFx('boss-cloud-attack', '💨');
    bossEl.hero.classList.remove('hurt');
    void bossEl.hero.offsetWidth;
    bossEl.hero.classList.add('hurt');
    bossEl.villainMsg.textContent = '메롱~ 빗나갔지롱!';
    bossEl.heroMsg.textContent = `앗! ${q.dan}개씩 ${q.b}묶음을 생각해 보고 다른 구슬을 눌러봐!`;
  }
}

function finishBossGame() {
  stopBossGame();
  const th = STAR_THRESHOLDS.battle;
  const stars = calcTimeStars(bossState.elapsedSec, th.s3, th.s2);
  const banner = getTimeStarBannerData(bossState.elapsedSec, stars, th);
  const pet = TABLE_MAP[bossState.dan] || TABLES[0];
  const isNewPet = recordQuestStars(bossState.dan, 4, stars);

  playFanfare(progress.settings.sfx);
  spawnConfetti(['👑', '🎉', 'HACHI', '⭐', '💖']);
  if (bossEl.villain) bossEl.villain.classList.add('boss-defeated');
  if (bossEl.cage) bossEl.cage.classList.add('freed');
  if (bossEl.cageLabel) bossEl.cageLabel.textContent = '고마워! 💖';
  if (bossEl.villainMsg) bossEl.villainMsg.textContent = '으아앙~ 도망가자!';
  if (bossEl.heroMsg) bossEl.heroMsg.textContent = `해냈어! ${pet.petName} 구출 성공!`;

  bossState.actionTimerId = setTimeout(() => {
    bossState.actionTimerId = null;
    if (currentView !== 'boss') return;

    bossEl.play.style.display = 'none';
    bossEl.result.style.display = 'block';
    bossEl.resNewBadge.style.display = isNewPet ? 'inline-block' : 'none';
    bossEl.resPet.innerHTML = `<img src="./icons/hachiware.svg" alt="하치와레" /><span>💖</span><img src="${pet.petIcon}" alt="${pet.petName}" />`;
    bossEl.resStars.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
    bossEl.resTimeBanner.className = `result-time-banner ${banner.tier}`;
    bossEl.resTimeBanner.textContent = banner.text;
    bossEl.resTitle.textContent = `${bossState.dan}단 보스 물리치기 성공!`;
    bossEl.resCheer.textContent = pet.cheer;
    bossEl.resTime.textContent = `${bossState.elapsedSec}초`;
    bossEl.resHits.textContent = `${bossState.hits} / ${bossState.maxHp}`;
    bossEl.resCombo.textContent = `🔥 ${bossState.maxCombo}`;
    bossEl.resCandies.innerHTML = `${HACHI_IMG} +${bossState.earnedCandies}`;

    if (bossState.mistakeMap.size > 0) {
      bossEl.reviewBox.style.display = 'block';
      bossEl.reviewList.innerHTML = '';
      bossState.mistakeMap.forEach((m) => {
        const pill = document.createElement('span');
        pill.className = 'review-pill';
        pill.textContent = `${m.dan} × ${m.b} = ${m.ans}`;
        bossEl.reviewList.appendChild(pill);
      });
    } else {
      bossEl.reviewBox.style.display = 'none';
    }

    if (bossState.dan < 9) {
      bossEl.btnNext.style.display = 'inline-flex';
      bossEl.btnNext.textContent = `➡️ ${bossState.dan + 1}단 징검다리 시작!`;
      bossEl.btnNext.onclick = () => {
        playTap(progress.settings.sfx);
        openQuestMapAtDan(bossState.dan + 1, true);
      };
    } else {
      bossEl.btnNext.style.display = 'none';
    }

    bossEl.btnRetry.textContent = stars < 3 ? '🔄 별 3개 다시 도전!' : '🔄 다시 싸우기!';
    bossEl.btnRetry.onclick = () => {
      playTap(progress.settings.sfx);
      startBossGame(bossState.dan, bossState.questCtx);
    };
    maybeTriggerDanClear(bossState.dan);
  }, 620);
}

function startBossGame(dan, questCtx = null) {
  stopBossGame();
  const pet = TABLE_MAP[dan] || TABLES[0];
  bossState.dan = dan;
  bossState.questCtx = questCtx;
  bossState.running = true;
  bossState.locked = false;
  bossState.maxHp = 9;
  bossState.hp = 9;
  bossState.queue = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).map((b) => ({ dan, b }));
  bossState.hits = 0;
  bossState.mistakes = 0;
  bossState.combo = 0;
  bossState.maxCombo = 0;
  bossState.earnedCandies = 0;
  bossState.elapsedSec = 0;
  bossState.mistakeMap = new Map();

  if (bossEl.titleDan) bossEl.titleDan.textContent = `${dan}단`;
  if (bossEl.candies) bossEl.candies.textContent = String(progress.candies);
  if (bossEl.petImg) {
    bossEl.petImg.src = pet.petIcon;
    bossEl.petImg.alt = pet.petName;
  }
  if (bossEl.cage) bossEl.cage.className = 'boss-cage';
  if (bossEl.cageLabel) bossEl.cageLabel.textContent = '구해줘!';
  if (bossEl.villain) bossEl.villain.className = 'boss-villain';
  if (bossEl.villainMsg) bossEl.villainMsg.textContent = BOSS_TAUNTS[Math.floor(Math.random() * BOSS_TAUNTS.length)];
  if (bossEl.heroMsg) bossEl.heroMsg.textContent = `정답 마법 구슬을 눌러 ${pet.petName}를 구해줘!`;
  if (bossEl.comboPill) bossEl.comboPill.classList.remove('show');
  if (bossEl.fxLayer) bossEl.fxLayer.innerHTML = '';

  bossEl.play.style.display = 'flex';
  bossEl.result.style.display = 'none';
  updateBossHpUi();
  updateBossStarBar();

  showView('boss');
  dealBossQuestion();

  bossState.timerId = setInterval(() => {
    if (!bossState.running || document.hidden) return;
    bossState.elapsedSec += 1;
    updateBossStarBar();
  }, 1000);
}

document.getElementById('btn-boss-back').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  stopBossGame();
  goHomeFromUi();
});

document.getElementById('btn-boss-home').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  stopBossGame();
  goHomeFromUi();
});

document.getElementById('btn-boss-speak').addEventListener('click', () => {
  if (!bossState.running || bossState.queue.length === 0) return;
  const q = bossState.queue[0];
  unlockAudio();
  speakKorean(getGugudanPromptSpeech(q.dan, q.b), true);
});

// ==================== PAIR-MATCHING MEMORY GAME ====================
const matchState = {
  mode: 'open', // 'open' | 'memory'
  pairs: 4,     // 4 (8 cards) | 6 (12 cards)
  dans: new Set([1, 2, 3, 4, 5]),
  running: false,
  locked: false,
  cards: [],
  firstPickIdx: null,
  secondPickIdx: null,
  leftPairs: 4,
  tries: 0,
  combo: 0,
  earnedCandies: 0,
  elapsed: 0,
  questCtx: null,
  timerId: null,
  actionTimerId: null
};

const matchEl = {
  bestLabel: document.getElementById('match-best-label'),
  setup: document.getElementById('match-setup'),
  danChips: document.getElementById('match-dan-chips'),
  play: document.getElementById('match-play'),
  result: document.getElementById('match-result'),
  left: document.getElementById('match-left'),
  combo: document.getElementById('match-combo'),
  time: document.getElementById('match-time'),
  status: document.getElementById('match-status'),
  grid: document.getElementById('match-grid'),
  resStars: document.getElementById('match-res-stars'),
  resTimeBanner: document.getElementById('match-res-time-banner'),
  resTime: document.getElementById('match-res-time'),
  resTries: document.getElementById('match-res-tries'),
  resCandies: document.getElementById('match-res-candies'),
  btnNextQuest: document.getElementById('btn-match-next-quest'),
  btnRetry: document.getElementById('btn-match-retry')
};

function stopMatchGame() {
  if (matchState.timerId) {
    clearInterval(matchState.timerId);
    matchState.timerId = null;
  }
  if (matchState.actionTimerId) {
    clearTimeout(matchState.actionTimerId);
    matchState.actionTimerId = null;
  }
  matchState.running = false;
  matchState.locked = false;
}

function generateUniquePairs(dans, count) {
  const pool = [];
  dans.forEach((d) => {
    for (let b = 1; b <= 9; b++) {
      pool.push({ dan: d, b, ans: d * b });
    }
  });
  const shuffled = shuffle(pool);
  const picked = [];
  const usedAns = new Set();
  for (const item of shuffled) {
    if (!usedAns.has(item.ans)) {
      usedAns.add(item.ans);
      picked.push(item);
      if (picked.length >= count) break;
    }
  }
  return picked;
}

function renderMatchSetup() {
  stopMatchGame();
  matchEl.bestLabel.textContent = String(progress.matchBestCleared || 0);
  matchEl.setup.style.display = 'block';
  matchEl.play.style.display = 'none';
  matchEl.result.style.display = 'none';

  document.querySelectorAll('.match-mode-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mmode === matchState.mode);
  });
  document.querySelectorAll('.match-pairs-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.mpairs) === matchState.pairs);
  });

  matchEl.danChips.innerHTML = '';
  [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((dan) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `dan-chip ${matchState.dans.has(dan) ? 'selected' : ''}`;
    btn.textContent = `${dan}단`;
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      if (matchState.dans.has(dan)) {
        if (matchState.dans.size > 1) matchState.dans.delete(dan);
      } else {
        matchState.dans.add(dan);
      }
      renderMatchSetup();
    });
    matchEl.danChips.appendChild(btn);
  });
}

function renderMatchBoard(wrongIndices = []) {
  matchEl.grid.className = `match-grid pairs-${matchState.pairs}`;
  matchEl.grid.innerHTML = '';
  const wrongSet = new Set(wrongIndices);

  matchState.cards.forEach((card, idx) => {
    const isRevealed =
      matchState.mode === 'open' ||
      card.matched ||
      idx === matchState.firstPickIdx ||
      idx === matchState.secondPickIdx;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'match-card';
    if (card.matched) {
      btn.classList.add('matched');
      btn.disabled = true;
    } else if (!isRevealed) {
      btn.classList.add('face-down');
      btn.textContent = '🐾';
    } else {
      btn.classList.add(card.kind === 'expr' ? 'kind-expr' : 'kind-ans');
      if (idx === matchState.firstPickIdx || idx === matchState.secondPickIdx) {
        btn.classList.add('selected');
      }
      if (wrongSet.has(idx)) {
        btn.classList.add('wrong');
      }
      btn.innerHTML =
        card.kind === 'expr'
          ? `<small>식</small><span>${card.label}</span>`
          : `<small>답</small><span>${card.label}</span>`;
    }

    btn.addEventListener('click', () => handleMatchCardTap(idx));
    matchEl.grid.appendChild(btn);
  });
}

function handleMatchCardTap(idx) {
  if (!matchState.running || matchState.locked) return;
  const card = matchState.cards[idx];
  if (!card || card.matched || idx === matchState.firstPickIdx) return;

  if (matchState.firstPickIdx === null) {
    playTap(progress.settings.sfx);
    matchState.firstPickIdx = idx;
    renderMatchBoard();
    if (progress.settings.voice && card.kind === 'expr') {
      speakKorean(getGugudanPromptSpeech(card.dan, card.b), true);
    }
    return;
  }

  matchState.secondPickIdx = idx;
  matchState.tries += 1;
  const first = matchState.cards[matchState.firstPickIdx];
  const second = card;

  if (first.pairKey === second.pairKey && first.kind !== second.kind) {
    // Match!
    matchState.locked = true;
    first.matched = true;
    second.matched = true;
    matchState.leftPairs -= 1;
    matchState.combo += 1;

    matchState.earnedCandies += 2;
    progress.candies += 2;
    persistProgress();

    matchEl.left.textContent = String(matchState.leftPairs);
    if (matchState.combo >= 2) {
      matchEl.combo.textContent = `🔥 ${matchState.combo}콤보`;
      matchEl.combo.classList.add('show');
    }

    playCorrect(matchState.combo, progress.settings.sfx);
    spawnConfetti(['⭐', '✨', 'HACHI']);
    const chant = getGugudanChant(first.dan, first.b);
    matchEl.status.innerHTML = `짝꿍 성공! ${chant}! (+${HACHI_IMG}2)`;
    if (progress.settings.voice) {
      speakKorean(chant, true);
    }

    renderMatchBoard();
    if (matchState.actionTimerId) clearTimeout(matchState.actionTimerId);
    matchState.actionTimerId = setTimeout(() => {
      matchState.actionTimerId = null;
      if (!matchState.running) return;
      matchState.firstPickIdx = null;
      matchState.secondPickIdx = null;
      matchState.locked = false;
      if (matchState.leftPairs <= 0) {
        finishMatchGame();
      } else {
        renderMatchBoard();
      }
    }, 360);
  } else {
    // Mismatch
    matchState.locked = true;
    matchState.combo = 0;
    matchEl.combo.classList.remove('show');
    playWrong(progress.settings.sfx);
    matchEl.status.textContent = '아깝다! 짝꿍이 아니에요. 다시 찾아보자!';
    renderMatchBoard([matchState.firstPickIdx, matchState.secondPickIdx]);

    if (matchState.actionTimerId) clearTimeout(matchState.actionTimerId);
    matchState.actionTimerId = setTimeout(() => {
      matchState.actionTimerId = null;
      if (!matchState.running) return;
      matchState.firstPickIdx = null;
      matchState.secondPickIdx = null;
      matchState.locked = false;
      renderMatchBoard();
    }, 650);
  }
}

function finishMatchGame() {
  stopMatchGame();
  const th = matchState.pairs >= 6 ? STAR_THRESHOLDS.match6 : STAR_THRESHOLDS.match4;
  const stars = calcTimeStars(matchState.elapsed || 0, th.s3, th.s2);
  const banner = getTimeStarBannerData(matchState.elapsed || 0, stars, th);

  progress.matchBestCleared = (progress.matchBestCleared || 0) + 1;
  progress.candies += 5;
  matchState.earnedCandies += 5;
  if (matchState.questCtx) {
    recordQuestStars(matchState.questCtx.dan, matchState.questCtx.step, stars);
  } else {
    persistProgress();
  }

  playFanfare(progress.settings.sfx);
  spawnConfetti(['🃏', '🎉', 'HACHI', '⭐']);

  matchEl.bestLabel.textContent = String(progress.matchBestCleared);
  matchEl.play.style.display = 'none';
  matchEl.result.style.display = 'block';
  if (matchEl.resStars) matchEl.resStars.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  if (matchEl.resTimeBanner) {
    matchEl.resTimeBanner.className = `result-time-banner ${banner.tier}`;
    matchEl.resTimeBanner.textContent = banner.text;
  }
  matchEl.resTime.textContent = `${matchState.elapsed}초`;
  matchEl.resTries.textContent = `${matchState.tries}번`;
  matchEl.resCandies.innerHTML = `${HACHI_IMG} +${matchState.earnedCandies}`;

  if (matchEl.btnRetry) {
    matchEl.btnRetry.textContent = stars < 3 ? '🔄 별 3개 다시 도전!' : '🔄 다음 판 도전!';
  }
  if (matchEl.btnNextQuest) {
    if (matchState.questCtx) {
      matchEl.btnNextQuest.style.display = 'inline-flex';
      matchEl.btnNextQuest.textContent = `➡️ 4단계: ${matchState.questCtx.dan}단 보스 구출!`;
      const qDan = matchState.questCtx.dan;
      matchEl.btnNextQuest.onclick = () => {
        playTap(progress.settings.sfx);
        launchQuestStep(qDan, 4);
      };
      maybeTriggerDanClear(qDan);
    } else {
      matchEl.btnNextQuest.style.display = 'none';
    }
  }
}

function startMatchGame(questCtx = null) {
  stopMatchGame();
  matchState.questCtx = questCtx;
  const pairs = generateUniquePairs([...matchState.dans], matchState.pairs);
  const deck = [];
  pairs.forEach((p, idx) => {
    const key = `p_${idx}`;
    deck.push({ pairKey: key, kind: 'expr', label: `${p.dan} × ${p.b}`, dan: p.dan, b: p.b, ans: p.ans, matched: false });
    deck.push({ pairKey: key, kind: 'ans', label: `${p.ans}`, dan: p.dan, b: p.b, ans: p.ans, matched: false });
  });

  matchState.cards = shuffle(deck);
  matchState.running = true;
  matchState.locked = false;
  matchState.firstPickIdx = null;
  matchState.secondPickIdx = null;
  matchState.leftPairs = pairs.length;
  matchState.tries = 0;
  matchState.combo = 0;
  matchState.earnedCandies = 0;
  matchState.elapsed = 0;

  matchEl.setup.style.display = 'none';
  matchEl.result.style.display = 'none';
  matchEl.play.style.display = 'flex';
  matchEl.left.textContent = String(matchState.leftPairs);
  matchEl.time.textContent = '0';
  matchEl.combo.classList.remove('show');
  matchEl.status.textContent =
    matchState.mode === 'open'
      ? '식 카드와 정답 카드를 차례대로 톡! 눌러봐!'
      : '카드를 2장 뒤집어 식과 정답 짝꿍을 찾아봐!';

  renderMatchBoard();

  matchState.timerId = setInterval(() => {
    if (!matchState.running || document.hidden) return;
    matchState.elapsed += 1;
    matchEl.time.textContent = String(matchState.elapsed);
  }, 1000);
}

document.getElementById('btn-open-match').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  matchState.questCtx = null;
  renderMatchSetup();
  showView('match');
});

document.getElementById('btn-match-back').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  stopMatchGame();
  goHomeFromUi();
});

document.querySelectorAll('.match-mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    matchState.mode = btn.dataset.mmode;
    renderMatchSetup();
  });
});

document.querySelectorAll('.match-pairs-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    matchState.pairs = Number(btn.dataset.mpairs);
    renderMatchSetup();
  });
});

document.getElementById('btn-match-start').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  startMatchGame();
});

document.getElementById('btn-match-retry').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  startMatchGame(matchState.questCtx);
});

document.getElementById('btn-match-setup').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  renderMatchSetup();
});

// ==================== 13. CLOCK EXPLORER ====================
const clockState = {
  tab: 'quiz', // 'quiz' | 'mission' | 'free'
  diff: 'easy',
  hour: 3,
  minute: 0,
  isNight: false,
  showHints: true,
  quiz: null,
  quizLocked: false,
  missionLocked: false,
  timerId: null,
  missionIdx: 0,
  dragging: false
};

const clockEl = {
  stageCard: document.getElementById('clock-stage-card'),
  dayNight: document.getElementById('clock-daynight'),
  btnHint: document.getElementById('btn-clock-hint'),
  svg: document.getElementById('clock-svg'),
  prompt: document.getElementById('clock-prompt'),
  quizPanel: document.getElementById('clock-quiz-panel'),
  choices: document.getElementById('clock-choices'),
  dialPanel: document.getElementById('clock-dial-panel'),
  freeReadout: document.getElementById('clock-free-readout'),
  btnCheck: document.getElementById('btn-clock-check')
};

function updateClockFace() {
  renderClockSvg(clockEl.svg, clockState.hour, clockState.minute, clockState.showHints);
  clockEl.stageCard.classList.toggle('night', clockState.isNight);
  clockEl.dayNight.textContent = clockState.isNight ? '🌙 밤' : '☀️ 낮';
  clockEl.btnHint.textContent = clockState.showHints ? '💡 5단 눈금 ON' : '💡 5단 눈금 OFF';
  clockEl.freeReadout.textContent = formatKoreanTime(clockState.hour, clockState.minute);
}

function dealClockQuiz() {
  clockState.quizLocked = false;
  clockState.quiz = generateClockQuiz(clockState.diff);
  clockState.hour = clockState.quiz.hour;
  clockState.minute = clockState.quiz.minute;
  clockState.isNight = false;
  clockEl.prompt.textContent = clockState.quiz.prompt;
  updateClockFace();

  clockEl.choices.innerHTML = '';
  clockState.quiz.choices.forEach((choiceTxt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'clock-choice-btn';
    btn.textContent = choiceTxt;
    btn.addEventListener('click', () => {
      if (clockState.quizLocked) return;
      if (choiceTxt === clockState.quiz.answerText) {
        clockState.quizLocked = true;
        btn.classList.add('correct-flash');
        progress.candies += 2;
        progress.clockSolved = (progress.clockSolved || 0) + 1;
        persistProgress();
        playCorrect(2, progress.settings.sfx);
        spawnConfetti(['🕐', '⭐', 'HACHI']);
        clockEl.prompt.innerHTML = `정답! ${choiceTxt}! (+${HACHI_IMG}2)`;
        if (progress.settings.voice) {
          speakKorean(`정답! ${choiceTxt}!`, true);
        }
        if (clockState.timerId) clearTimeout(clockState.timerId);
        clockState.timerId = setTimeout(() => {
          clockState.timerId = null;
          if (currentView === 'clock' && clockState.tab === 'quiz') {
            dealClockQuiz();
          }
        }, 1050);
      } else {
        btn.classList.add('wrong-flash');
        playWrong(progress.settings.sfx);
        clockEl.prompt.textContent = `아깝다! ${clockState.quiz.hintText}`;
      }
    });
    clockEl.choices.appendChild(btn);
  });
}

function loadClockMission() {
  clockState.missionLocked = false;
  const m = CLOCK_DAILY_MISSIONS[clockState.missionIdx % CLOCK_DAILY_MISSIONS.length];
  clockState.hour = 12;
  clockState.minute = 0;
  clockState.isNight = m.isNight;
  clockEl.prompt.textContent = `${m.title} (바늘을 돌리거나 버튼을 눌러봐!)`;
  updateClockFace();
}

function renderClockView() {
  if (clockState.timerId) {
    clearTimeout(clockState.timerId);
    clockState.timerId = null;
  }
  clockState.missionLocked = false;
  document.querySelectorAll('.clock-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.ctab === clockState.tab);
  });
  document.querySelectorAll('.clock-diff-btn').forEach((b) => {
    b.classList.toggle('active-pill', b.dataset.cdiff === clockState.diff);
  });

  if (clockState.tab === 'quiz') {
    clockEl.quizPanel.style.display = 'block';
    clockEl.dialPanel.style.display = 'none';
    dealClockQuiz();
  } else if (clockState.tab === 'mission') {
    clockEl.quizPanel.style.display = 'none';
    clockEl.dialPanel.style.display = 'block';
    clockEl.freeReadout.style.display = 'none';
    clockEl.btnCheck.style.display = 'block';
    loadClockMission();
  } else {
    clockEl.quizPanel.style.display = 'none';
    clockEl.dialPanel.style.display = 'block';
    clockEl.freeReadout.style.display = 'block';
    clockEl.btnCheck.style.display = 'none';
    clockState.isNight = false;
    clockEl.prompt.textContent = '시계 바늘을 손가락으로 돌리거나 버튼으로 움직여 봐!';
    updateClockFace();
  }
}

function adjustClockMinutes(delta) {
  let total = ((clockState.hour % 12) * 60 + clockState.minute + delta) % 720;
  if (total < 0) total += 720;
  const newH = Math.floor(total / 60);
  clockState.hour = newH === 0 ? 12 : newH;
  clockState.minute = total % 60;
  updateClockFace();
}

function updateClockFromPointer(e) {
  if (clockState.tab === 'quiz') return;
  const rect = clockEl.svg.getBoundingClientRect();
  const dx = e.clientX - (rect.left + rect.width / 2);
  const dy = e.clientY - (rect.top + rect.height / 2);
  let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  if (deg < 0) deg += 360;
  const snappedMin = (Math.round(deg / 30) * 5) % 60;
  const prevMin = clockState.minute;
  if (prevMin >= 45 && snappedMin <= 15) {
    clockState.hour = (clockState.hour % 12) + 1;
  } else if (prevMin <= 15 && snappedMin >= 45) {
    clockState.hour = ((clockState.hour - 2 + 12) % 12) + 1;
  }
  clockState.minute = snappedMin;
  updateClockFace();
}

clockEl.svg.addEventListener('pointerdown', (e) => {
  if (clockState.tab === 'quiz') return;
  e.preventDefault();
  clockState.dragging = true;
  clockEl.svg.setPointerCapture(e.pointerId);
  updateClockFromPointer(e);
});
clockEl.svg.addEventListener('pointermove', (e) => {
  if (!clockState.dragging) return;
  e.preventDefault();
  updateClockFromPointer(e);
});
clockEl.svg.addEventListener('pointerup', () => { clockState.dragging = false; });
clockEl.svg.addEventListener('pointercancel', () => { clockState.dragging = false; });

document.getElementById('btn-go-clock').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  renderClockView();
  showView('clock');
});
document.getElementById('btn-clock-back').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  goMathHubFromUi();
});
document.querySelectorAll('.clock-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    clockState.tab = btn.dataset.ctab;
    renderClockView();
  });
});
document.querySelectorAll('.clock-diff-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    clockState.diff = btn.dataset.cdiff;
    renderClockView();
  });
});
clockEl.btnHint.addEventListener('click', () => {
  playTap(progress.settings.sfx);
  clockState.showHints = !clockState.showHints;
  updateClockFace();
});
document.getElementById('btn-clock-h-minus').addEventListener('click', () => { playTap(progress.settings.sfx); adjustClockMinutes(-60); });
document.getElementById('btn-clock-h-plus').addEventListener('click', () => { playTap(progress.settings.sfx); adjustClockMinutes(60); });
document.getElementById('btn-clock-m-minus').addEventListener('click', () => { playTap(progress.settings.sfx); adjustClockMinutes(-5); });
document.getElementById('btn-clock-m-plus').addEventListener('click', () => { playTap(progress.settings.sfx); adjustClockMinutes(5); });

clockEl.btnCheck.addEventListener('click', () => {
  if (clockState.missionLocked) return;
  const m = CLOCK_DAILY_MISSIONS[clockState.missionIdx % CLOCK_DAILY_MISSIONS.length];
  if (clockState.hour === m.hour && clockState.minute === m.minute) {
    clockState.missionLocked = true;
    progress.candies += 3;
    progress.clockSolved = (progress.clockSolved || 0) + 1;
    persistProgress();
    playFanfare(progress.settings.sfx);
    spawnConfetti(['🕐', '🎉', 'HACHI', '⭐']);
    clockEl.prompt.innerHTML = `와! 정확하게 맞췄어! (+${HACHI_IMG}3)`;
    if (progress.settings.voice) {
      speakKorean(`잘했어! ${formatKoreanTime(m.hour, m.minute)}!`, true);
    }
    clockState.missionIdx = (clockState.missionIdx + 1) % CLOCK_DAILY_MISSIONS.length;
    if (clockState.timerId) clearTimeout(clockState.timerId);
    clockState.timerId = setTimeout(() => {
      clockState.timerId = null;
      if (currentView === 'clock' && clockState.tab === 'mission') {
        loadClockMission();
      }
    }, 1200);
  } else {
    playWrong(progress.settings.sfx);
    clockEl.prompt.textContent = `지금은 ${formatKoreanTime(clockState.hour, clockState.minute)}이에요! ${formatKoreanTime(m.hour, m.minute)}으로 맞춰보자!`;
  }
});

// ==================== 14. RHYTHM PIANO ====================
const pianoState = {
  tab: 'song', // 'song' | 'free'
  songId: 'star',
  instrument: 'piano',
  noteIdx: 0,
  demoTimer: null,
  celebrating: false,
  celebrateTimerId: null
};

const pianoEl = {
  songBar: document.getElementById('piano-song-bar'),
  ribbon: document.getElementById('piano-ribbon'),
  status: document.getElementById('piano-status'),
  keyboard: document.getElementById('piano-keyboard'),
  btnDemo: document.getElementById('btn-piano-demo'),
  dancers: [
    document.getElementById('piano-dancer-0'),
    document.getElementById('piano-dancer-1'),
    document.getElementById('piano-dancer-2')
  ]
};

function stopPianoDemo() {
  if (pianoState.demoTimer) {
    clearInterval(pianoState.demoTimer);
    pianoState.demoTimer = null;
  }
  if (pianoState.celebrateTimerId) {
    clearTimeout(pianoState.celebrateTimerId);
    pianoState.celebrateTimerId = null;
  }
  pianoState.celebrating = false;
  if (pianoEl.btnDemo) pianoEl.btnDemo.textContent = '▶️ 미리 듣기';
}

function bouncePianoDancers() {
  pianoEl.dancers.forEach((d, idx) => {
    if (!d) return;
    d.classList.remove('bounce');
    setTimeout(() => {
      d.classList.add('bounce');
      setTimeout(() => d.classList.remove('bounce'), 160);
    }, idx * 45);
  });
}

function renderPianoView() {
  document.querySelectorAll('.piano-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.ptab === pianoState.tab);
  });
  document.querySelectorAll('.piano-inst-btn').forEach((b) => {
    b.classList.toggle('active-pill', b.dataset.pinst === pianoState.instrument);
  });

  const isSong = pianoState.tab === 'song';
  pianoEl.songBar.style.display = isSong ? 'flex' : 'none';
  pianoEl.btnDemo.style.display = isSong ? 'inline-flex' : 'none';
  pianoEl.ribbon.style.display = isSong ? 'flex' : 'none';

  pianoEl.songBar.innerHTML = '';
  PIANO_SONGS.forEach((s) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `draw-chip ${pianoState.songId === s.id ? 'active' : ''}`;
    btn.textContent = s.title;
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      stopPianoDemo();
      pianoState.songId = s.id;
      pianoState.noteIdx = 0;
      renderPianoView();
    });
    pianoEl.songBar.appendChild(btn);
  });

  const song = PIANO_SONGS.find((s) => s.id === pianoState.songId) || PIANO_SONGS[0];
  let targetKey = -1;

  if (isSong) {
    const start = Math.max(0, pianoState.noteIdx - 1);
    const slice = song.notes.slice(start, start + 5);
    pianoEl.ribbon.innerHTML = '';
    slice.forEach((n, i) => {
      const realIdx = start + i;
      const chip = document.createElement('span');
      chip.className = `piano-note-chip ${realIdx === pianoState.noteIdx ? 'current' : ''}`;
      chip.textContent = `${PIANO_KEYS[n.k].label}(${n.l})`;
      pianoEl.ribbon.appendChild(chip);
    });
    if (pianoState.noteIdx < song.notes.length) {
      targetKey = song.notes[pianoState.noteIdx].k;
      pianoEl.status.textContent = `반짝이는 "${PIANO_KEYS[targetKey].label}" 건반을 눌러봐! (${pianoState.noteIdx + 1}/${song.notes.length})`;
    }
  } else {
    pianoEl.status.textContent = '마음대로 건반을 눌러 예쁜 음악을 만들어 봐!';
  }

  pianoEl.keyboard.innerHTML = '';
  PIANO_KEYS.forEach((keyObj) => {
    const kBtn = document.createElement('button');
    kBtn.type = 'button';
    kBtn.className = `piano-key ${keyObj.idx === targetKey ? 'target' : ''}`;
    kBtn.style.background = keyObj.color;
    kBtn.style.boxShadow = `0 6px 0 ${keyObj.dark}`;
    kBtn.textContent = keyObj.label;

    kBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      unlockAudio();
      playPianoNote(keyObj.freq, pianoState.instrument, progress.settings.sfx);
      bouncePianoDancers();
      kBtn.classList.add('pressed');
      setTimeout(() => kBtn.classList.remove('pressed'), 140);

      if (pianoState.tab === 'song') {
        if (pianoState.celebrating) return;
        if (pianoState.demoTimer) stopPianoDemo();
        const curSong = PIANO_SONGS.find((s) => s.id === pianoState.songId) || PIANO_SONGS[0];
        if (pianoState.noteIdx < curSong.notes.length && keyObj.idx === curSong.notes[pianoState.noteIdx].k) {
          pianoState.noteIdx += 1;
          if (pianoState.noteIdx >= curSong.notes.length) {
            pianoState.celebrating = true;
            progress.candies += 5;
            progress.pianoCleared = (progress.pianoCleared || 0) + 1;
            persistProgress();
            playFanfare(progress.settings.sfx);
            spawnConfetti(['🎹', '🎵', 'HACHI', '⭐']);
            pianoEl.status.innerHTML = `🎉 ${curSong.title} 연주 완성! (+${HACHI_IMG}5)`;
            pianoState.noteIdx = 0;
            pianoState.celebrateTimerId = setTimeout(() => {
              pianoState.celebrateTimerId = null;
              pianoState.celebrating = false;
              if (currentView === 'piano' && pianoState.tab === 'song') renderPianoView();
            }, 1300);
          } else {
            renderPianoView();
          }
        }
      }
    });

    pianoEl.keyboard.appendChild(kBtn);
  });
}

document.getElementById('btn-go-piano').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  pianoState.noteIdx = 0;
  renderPianoView();
  showView('piano');
});
document.getElementById('btn-piano-back').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  stopPianoDemo();
  goArtHubFromUi();
});
document.querySelectorAll('.piano-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    stopPianoDemo();
    pianoState.tab = btn.dataset.ptab;
    pianoState.noteIdx = 0;
    renderPianoView();
  });
});
document.querySelectorAll('.piano-inst-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    pianoState.instrument = btn.dataset.pinst;
    renderPianoView();
  });
});
pianoEl.btnDemo.addEventListener('click', () => {
  unlockAudio();
  if (pianoState.demoTimer) {
    stopPianoDemo();
    return;
  }
  const song = PIANO_SONGS.find((s) => s.id === pianoState.songId) || PIANO_SONGS[0];
  let idx = 0;
  pianoEl.btnDemo.textContent = '⏹️ 멈춤';
  const playNext = () => {
    if (idx >= song.notes.length || currentView !== 'piano') {
      stopPianoDemo();
      return;
    }
    const n = song.notes[idx];
    playPianoNote(PIANO_KEYS[n.k].freq, pianoState.instrument, progress.settings.sfx);
    bouncePianoDancers();
    pianoEl.status.textContent = `🎵 미리 듣기 중: ${PIANO_KEYS[n.k].label} (${n.l})`;
    idx += 1;
  };
  playNext();
  pianoState.demoTimer = setInterval(playNext, 440);
});

// ==================== 15. KOREAN WORD CHAIN & DICTATION ====================
const korState = {
  tab: 'chain', // 'chain' | 'dictation'
  chainLog: [],
  usedWords: new Set(),
  lastWord: '사과',
  lastStarter: '',
  chainLocked: false,
  chainOver: false,
  chainTimerId: null,
  dictLevel: 'easy',
  dictIdx: 0,
  dictSlow: false,
  dictItem: null,
  dictBlocks: [],
  dictPickedIndices: [],
  dictLocked: false,
  dictTimerId: null
};

const dictationAudio = typeof Audio !== 'undefined' ? new Audio() : null;
if (dictationAudio) {
  dictationAudio.preload = 'auto';
}

function stopDictationAudio() {
  if (!dictationAudio) return;
  dictationAudio.onerror = null;
  try {
    if (!dictationAudio.paused) dictationAudio.pause();
  } catch {
    // ignore
  }
}

function playDictationVoice(item, slow = false) {
  if (!item) return;
  stopDictationAudio();
  stopKoreanSpeech();

  const btnSpeak = document.getElementById('btn-kor-dict-speak');
  if (btnSpeak) {
    btnSpeak.textContent = slow ? '🐢 천천히 재생 중...' : '🔊 소리 재생 중...';
    setTimeout(() => {
      if (btnSpeak.textContent.includes('재생 중')) {
        btnSpeak.textContent = '🔊 소리 듣기';
      }
    }, 1100);
  }

  const fallbackTts = () => {
    speakKorean(item.text, true, { rate: slow ? 0.72 : 0.95 });
  };

  if (dictationAudio && item.audio) {
    const targetSrc = `${item.audio}?v=34`;
    const isSame = dictationAudio.src.endsWith(targetSrc.replace(/^\.\//, ''));
    const applyRate = () => {
      dictationAudio.playbackRate = slow ? 0.75 : 1.0;
      try {
        dictationAudio.currentTime = 0;
      } catch {
        // ignore seek before ready
      }
    };
    if (!isSame) {
      dictationAudio.src = targetSrc;
    }
    dictationAudio.volume = 1.0;
    dictationAudio.muted = false;
    if (dictationAudio.readyState >= 1) {
      applyRate();
    } else {
      dictationAudio.addEventListener('loadedmetadata', applyRate, { once: true });
    }
    dictationAudio.onerror = () => {
      fallbackTts();
    };
    const p = dictationAudio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        dictationAudio.playbackRate = slow ? 0.75 : 1.0;
      }).catch(() => {
        fallbackTts();
      });
    }
    return;
  }

  fallbackTts();
}

const korEl = {
  chainPanel: document.getElementById('kor-chain-panel'),
  dictPanel: document.getElementById('kor-dict-panel'),
  chainCount: document.getElementById('kor-chain-count'),
  chainLog: document.getElementById('kor-chain-log'),
  chainHints: document.getElementById('kor-chain-hints'),
  chainInput: document.getElementById('kor-chain-input'),
  dictEmoji: document.getElementById('kor-dict-emoji'),
  dictSlots: document.getElementById('kor-dict-slots'),
  dictMsg: document.getElementById('kor-dict-msg'),
  dictTiles: document.getElementById('kor-dict-tiles'),
  btnDictSlow: document.getElementById('btn-kor-dict-slow')
};

function startNewWordChain() {
  if (korState.chainTimerId) {
    clearTimeout(korState.chainTimerId);
    korState.chainTimerId = null;
  }
  korState.chainLocked = false;
  korState.chainOver = false;
  const starters = WORD_CHAIN_STARTERS.filter((w) => w !== korState.lastStarter);
  const first = starters[Math.floor(Math.random() * starters.length)] || WORD_CHAIN_STARTERS[0];
  korState.lastStarter = first;
  korState.lastWord = first;
  korState.usedWords = new Set([first]);
  korState.chainLog = [
    { who: 'ai', text: `치이카와: 안녕! 내가 먼저 "${first}" 할게! "${first[first.length - 1]}"(으)로 시작하는 말을 이어봐!` }
  ];
  korEl.chainHints.innerHTML = '';
  renderWordChain();
}

function renderWordChain() {
  korEl.chainCount.textContent = String(korState.usedWords.size);
  korEl.chainLog.innerHTML = '';
  korState.chainLog.forEach((m) => {
    const div = document.createElement('div');
    div.className = `kor-msg ${m.who}`;
    div.textContent = m.text;
    korEl.chainLog.appendChild(div);
  });
  korEl.chainLog.scrollTop = korEl.chainLog.scrollHeight;
}

function submitChainWord(rawWord) {
  if (korState.chainLocked) return;
  if (korState.chainOver) {
    startNewWordChain();
    return;
  }
  const word = (rawWord || '').trim();
  if (!isValidHangulWord(word)) {
    playWrong(progress.settings.sfx);
    korState.chainLog.push({ who: 'ai', text: '치이카와: 두 글자 이상의 예쁜 한글 낱말을 써줘!' });
    renderWordChain();
    return;
  }
  if (korState.usedWords.has(word)) {
    playWrong(progress.settings.sfx);
    korState.chainLog.push({ who: 'ai', text: `치이카와: "${word}"(은)는 아까 나온 말이에요! 다른 걸 써보자!` });
    renderWordChain();
    return;
  }
  if (!matchesChainChar(korState.lastWord, word)) {
    playWrong(progress.settings.sfx);
    const need = korState.lastWord[korState.lastWord.length - 1];
    korState.chainLog.push({ who: 'ai', text: `치이카와: "${need}"(으)로 시작하는 단어여야 해요!` });
    renderWordChain();
    return;
  }

  korState.chainLocked = true;
  korState.usedWords.add(word);
  korState.lastWord = word;
  korState.chainLog.push({ who: 'user', text: word });
  korEl.chainInput.value = '';
  korEl.chainHints.innerHTML = '';

  progress.candies += 2;
  progress.koreanSolved = (progress.koreanSolved || 0) + 1;
  persistProgress();
  playCorrect(2, progress.settings.sfx);
  spawnConfetti(['📝', '⭐', 'HACHI']);
  renderWordChain();

  if (korState.chainTimerId) clearTimeout(korState.chainTimerId);
  korState.chainTimerId = setTimeout(() => {
    korState.chainTimerId = null;
    korState.chainLocked = false;
    if (currentView !== 'korean' || korState.tab !== 'chain') return;
    const lastCh = word[word.length - 1];
    const aiReply = findAiChainWord(lastCh, korState.usedWords);
    if (!aiReply) {
      korState.chainOver = true;
      progress.candies += 5;
      persistProgress();
      playFanfare(progress.settings.sfx);
      spawnConfetti(['🏆', '🎉', 'HACHI']);
      korState.chainLog.push({ who: 'ai', text: `치이카와: 앗! 내가 생각나는 단어가 없어~ 네가 이겼어! (보너스 +5) 새 게임을 눌러 다시 해보자!` });
      renderWordChain();
      return;
    }
    korState.usedWords.add(aiReply);
    korState.lastWord = aiReply;
    const nextCh = aiReply[aiReply.length - 1];
    korState.chainLog.push({ who: 'ai', text: `치이카와: "${aiReply}"! 다음은 "${nextCh}"!` });
    if (progress.settings.voice) {
      speakKorean(aiReply, true);
    }
    renderWordChain();
  }, 420);
}

function loadDictationQuestion() {
  if (korState.dictTimerId) {
    clearTimeout(korState.dictTimerId);
    korState.dictTimerId = null;
  }
  const list = DICTATION_LEVELS[korState.dictLevel] || DICTATION_LEVELS.easy;
  const item = list[korState.dictIdx % list.length];
  korState.dictItem = item;
  korState.dictBlocks = buildSyllableBlocks(item);
  korState.dictPickedIndices = [];
  korState.dictLocked = false;
  korEl.dictEmoji.textContent = item.emoji;
  korEl.dictMsg.textContent = '소리를 듣고 아래 글자 블록을 순서대로 눌러봐!';
  renderDictation();
  playDictationVoice(item, korState.dictSlow);
}

function renderDictation() {
  const targetChars = korState.dictItem.text.replace(/\s+/g, '').split('');
  korEl.dictSlots.innerHTML = '';
  targetChars.forEach((_, idx) => {
    const slot = document.createElement('span');
    const pickedTileIdx = korState.dictPickedIndices[idx];
    const hasVal = typeof pickedTileIdx === 'number';
    slot.className = `kor-slot ${hasVal ? 'filled' : ''}`;
    slot.textContent = hasVal ? korState.dictBlocks[pickedTileIdx] : '';
    korEl.dictSlots.appendChild(slot);
  });

  korEl.dictTiles.innerHTML = '';
  korState.dictBlocks.forEach((ch, idx) => {
    const used = korState.dictPickedIndices.includes(idx);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `kor-tile-btn ${used ? 'used' : ''}`;
    btn.textContent = ch;
    btn.addEventListener('click', () => {
      if (korState.dictLocked || used) return;
      playTap(progress.settings.sfx);
      korState.dictPickedIndices.push(idx);
      renderDictation();

      if (korState.dictPickedIndices.length === targetChars.length) {
        const built = korState.dictPickedIndices.map((ti) => korState.dictBlocks[ti]).join('');
        const expected = targetChars.join('');
        if (built === expected) {
          korState.dictLocked = true;
          progress.candies += 2;
          progress.koreanSolved = (progress.koreanSolved || 0) + 1;
          persistProgress();
          playCorrect(2, progress.settings.sfx);
          spawnConfetti(['✍️', '⭐', 'HACHI']);
          korEl.dictMsg.innerHTML = `정답! "${korState.dictItem.text}" 정말 잘 썼어! (+${HACHI_IMG}2)`;
          if (progress.settings.voice) {
            speakKorean(`정답! ${korState.dictItem.text}!`, true);
          }
          if (korState.dictTimerId) clearTimeout(korState.dictTimerId);
          korState.dictTimerId = setTimeout(() => {
            korState.dictTimerId = null;
            if (currentView === 'korean' && korState.tab === 'dictation') {
              korState.dictIdx += 1;
              loadDictationQuestion();
            }
          }, 1250);
        } else {
          korState.dictLocked = true;
          playWrong(progress.settings.sfx);
          korEl.dictMsg.textContent = '아깝다! 다시 소리를 듣고 글자를 맞춰보자!';
          if (korState.dictTimerId) clearTimeout(korState.dictTimerId);
          korState.dictTimerId = setTimeout(() => {
            korState.dictTimerId = null;
            korState.dictLocked = false;
            korState.dictPickedIndices = [];
            renderDictation();
          }, 600);
        }
      }
    });
    korEl.dictTiles.appendChild(btn);
  });
}

function renderKoreanView() {
  document.querySelectorAll('.kor-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.ktab === korState.tab);
  });
  document.querySelectorAll('.kor-dlv-btn').forEach((b) => {
    b.classList.toggle('active-pill', b.dataset.dlv === korState.dictLevel);
  });

  if (korState.tab === 'chain') {
    stopDictationAudio();
    korEl.chainPanel.style.display = 'flex';
    korEl.dictPanel.style.display = 'none';
    if (korState.chainLog.length === 0) startNewWordChain();
    else renderWordChain();
  } else {
    korEl.chainPanel.style.display = 'none';
    korEl.dictPanel.style.display = 'flex';
    loadDictationQuestion();
  }
}

document.getElementById('btn-go-korean').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  showView('korean');
  renderKoreanView();
});
document.getElementById('btn-korean-back').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  goLandingFromUi();
});
document.querySelectorAll('.kor-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    korState.tab = btn.dataset.ktab;
    renderKoreanView();
  });
});
document.getElementById('btn-kor-chain-reset').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  startNewWordChain();
});
document.getElementById('btn-kor-chain-send').addEventListener('click', () => {
  submitChainWord(korEl.chainInput.value);
});
korEl.chainInput.addEventListener('keydown', (e) => {
  if (e.isComposing) return;
  if (e.key === 'Enter') submitChainWord(korEl.chainInput.value);
});
document.getElementById('btn-kor-chain-hint').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  const lastCh = korState.lastWord[korState.lastWord.length - 1];
  const hints = getChainHints(lastCh, korState.usedWords, 3);
  korEl.chainHints.innerHTML = '';
  if (hints.length === 0) {
    korEl.chainHints.innerHTML = '<span class="badge-pill">사전에 힌트가 없어요! 새 게임을 눌러보세요</span>';
    return;
  }
  hints.forEach((hw) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'icon-pill-btn active-pill';
    btn.textContent = `💡 ${hw}`;
    btn.addEventListener('click', () => submitChainWord(hw));
    korEl.chainHints.appendChild(btn);
  });
});

document.querySelectorAll('.kor-dlv-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    korState.dictLevel = btn.dataset.dlv;
    korState.dictIdx = 0;
    renderKoreanView();
  });
});
document.getElementById('btn-kor-dict-speak').addEventListener('click', () => {
  unlockAudio();
  if (korState.dictItem) {
    playDictationVoice(korState.dictItem, korState.dictSlow);
  }
});
korEl.btnDictSlow.addEventListener('click', () => {
  unlockAudio();
  playTap(progress.settings.sfx);
  korState.dictSlow = !korState.dictSlow;
  korEl.btnDictSlow.classList.toggle('active-pill', korState.dictSlow);
  if (korState.dictItem) {
    playDictationVoice(korState.dictItem, korState.dictSlow);
  }
});
document.getElementById('btn-kor-dict-del').addEventListener('click', () => {
  if (korState.dictLocked) return;
  playTap(progress.settings.sfx);
  korState.dictPickedIndices.pop();
  renderDictation();
});
document.getElementById('btn-kor-dict-next').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  korState.dictIdx += 1;
  loadDictationQuestion();
});

// Landing study/game tabs (v42)
const tabLandingStudy = document.getElementById('tab-landing-study');
const tabLandingGame = document.getElementById('tab-landing-game');
if (tabLandingStudy) {
  tabLandingStudy.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    setLandingTab('study');
  });
}
if (tabLandingGame) {
  tabLandingGame.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    setLandingTab('game');
  });
}

// Subject hubs (v39)
const btnSubjectMath = document.getElementById('btn-subject-math');
if (btnSubjectMath) {
  btnSubjectMath.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    selectedLandingTab = 'study';
    renderLanding();
    showView('mathHub');
  });
}
const btnSubjectArt = document.getElementById('btn-subject-art');
if (btnSubjectArt) {
  btnSubjectArt.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    goLandingFromUi('game');
  });
}
const btnMathHubBack = document.getElementById('btn-math-hub-back');
if (btnMathHubBack) {
  btnMathHubBack.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    goLandingFromUi('study');
  });
}
const btnArtHubBack = document.getElementById('btn-art-hub-back');
if (btnArtHubBack) {
  btnArtHubBack.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    goLandingFromUi('game');
  });
}

// =========================================================
// v39: VERTICAL MATH GAME (세로셈 놀이)
// =========================================================
const vertState = {
  level: 'grade1_easy',
  opMode: 'add',
  total: 5,
  index: 0,
  problems: [],
  current: null,
  step: 'ones', // 'ones' | 'tens'
  enteredOnes: null,
  enteredTens: null,
  borrowed: false,
  showHint: false,
  missesOnProb: 0,
  totalMistakes: 0,
  locked: false,
  startedAt: 0,
  timerId: null,
  nextTimerId: null,
  roundCandies: 0
};

const vertEl = {
  playArea: document.getElementById('vert-play-area'),
  resultCard: document.getElementById('vert-result-card'),
  progress: document.getElementById('vert-progress'),
  timer: document.getElementById('vert-timer'),
  starPreview: document.getElementById('vert-star-preview'),
  stepBadge: document.getElementById('vert-step-badge'),
  btnSpeak: document.getElementById('btn-vert-speak'),
  btnHint: document.getElementById('btn-vert-hint'),
  btnBorrow: document.getElementById('btn-vert-borrow'),
  grid: document.getElementById('vert-grid'),
  carryTens: document.getElementById('vert-carry-tens'),
  carryOnes: document.getElementById('vert-carry-ones'),
  aTens: document.getElementById('vert-a-tens'),
  aOnes: document.getElementById('vert-a-ones'),
  opSign: document.getElementById('vert-op-sign'),
  bTens: document.getElementById('vert-b-tens'),
  bOnes: document.getElementById('vert-b-ones'),
  ansTens: document.getElementById('vert-ans-tens'),
  ansOnes: document.getElementById('vert-ans-ones'),
  visualHint: document.getElementById('vert-visual-hint'),
  feedback: document.getElementById('vert-feedback'),
  feedbackText: document.getElementById('vert-feedback-text'),
  resStars: document.getElementById('vert-res-stars'),
  resTitle: document.getElementById('vert-res-title'),
  resSummary: document.getElementById('vert-res-summary')
};

function stopVerticalTimers() {
  if (vertState.timerId) {
    clearInterval(vertState.timerId);
    vertState.timerId = null;
  }
  if (vertState.nextTimerId) {
    clearTimeout(vertState.nextTimerId);
    vertState.nextTimerId = null;
  }
  stopKoreanSpeech();
}

function updateVerticalTimerUi() {
  const lv = VERTICAL_LEVELS[vertState.level] || VERTICAL_LEVELS.grade1_easy;
  const elapsed = Math.max(0, Math.floor((Date.now() - vertState.startedAt) / 1000));
  if (vertEl.timer) vertEl.timer.textContent = `⏱️ ${elapsed}초`;
  const stars = calcTimeStars(elapsed, lv.s3, lv.s2);
  if (vertEl.starPreview) {
    vertEl.starPreview.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  }
}

function setVerticalFeedback(text, tone = '') {
  if (vertEl.feedbackText) vertEl.feedbackText.textContent = text;
  if (vertEl.feedback) {
    vertEl.feedback.classList.remove('good', 'warn');
    if (tone) vertEl.feedback.classList.add(tone);
  }
}

function buildHintRowHtml(num, tens, ones, emoji) {
  const rods = Array.from({ length: tens }, () => '<span class="vert-ten-rod">10</span>').join('');
  const dots = Array.from({ length: ones }, () => `<span class="vert-one-dot">${emoji}</span>`).join('');
  return `<div class="vert-hint-row"><span class="vert-hint-num">${num}</span>${rods}${dots}</div>`;
}

function renderVerticalHint() {
  const prob = vertState.current;
  if (!vertEl.visualHint || !prob) return;
  if (!vertState.showHint) {
    vertEl.visualHint.style.display = 'none';
    vertEl.visualHint.innerHTML = '';
    return;
  }
  const rowA = buildHintRowHtml(prob.a, prob.aTens, prob.aOnes, prob.hintEmoji);
  const rowB = buildHintRowHtml(prob.b, prob.bTens, prob.bOnes, prob.hintEmoji);
  let tip = getVerticalStepHint(prob, vertState.step, vertState.borrowed);
  if (prob.hasCarry && prob.op === '+') {
    tip = `${prob.hintEmoji} 낱개가 ${prob.aOnes + prob.bOnes}개! 10개를 묶어서 십의 자리 ①로 올려줘!`;
  } else if (prob.hasBorrow && prob.op === '-') {
    tip = `낱개가 모자랄 땐 파란 10막대 1개를 풀어 낱개 10개로 빌려와!`;
  }
  vertEl.visualHint.innerHTML = `${rowA}<div class="vert-hint-row"><span class="vert-hint-num">${prob.op}</span><span style="color:#6B7280;font-weight:700;">${prob.op === '+' ? '모아 보면?' : '덜어내면?'}</span></div>${rowB}<div class="vert-hint-tip">💡 ${tip}</div>`;
  vertEl.visualHint.style.display = 'flex';
}

function updateVerticalControlPills() {
  document.querySelectorAll('.vert-lv-btn').forEach((btn) => {
    btn.classList.toggle('active-pill', btn.dataset.vlv === vertState.level);
  });
  document.querySelectorAll('.vert-op-btn').forEach((btn) => {
    btn.classList.toggle('active-pill', btn.dataset.vop === vertState.opMode);
  });
}

function renderVerticalProblem(speakNow = true) {
  const prob = vertState.current;
  if (!prob || !vertEl.grid) return;

  vertEl.progress.textContent = `문제 ${vertState.index + 1} / ${vertState.total}`;
  vertEl.grid.classList.toggle('one-digit', !prob.isTwoDigit);

  vertEl.aTens.classList.remove('borrowed-strike');
  vertEl.aTens.textContent = prob.isTwoDigit ? String(prob.aTens) : '';
  vertEl.aOnes.textContent = String(prob.aOnes);
  vertEl.opSign.textContent = prob.op;
  vertEl.bTens.textContent = prob.isTwoDigit && prob.bTens > 0 ? String(prob.bTens) : '';
  vertEl.bOnes.textContent = String(prob.bOnes);

  vertEl.carryTens.innerHTML = '';
  vertEl.carryOnes.innerHTML = '';

  if (vertState.borrowed && prob.hasBorrow) {
    vertEl.aTens.classList.add('borrowed-strike');
    vertEl.carryTens.innerHTML = `<span class="vert-carry-badge borrow-left">${prob.aTens - 1}</span>`;
    vertEl.carryOnes.innerHTML = '<span class="vert-carry-badge borrow-ten">+10</span>';
  } else if (prob.hasCarry && vertState.step === 'tens') {
    vertEl.carryTens.innerHTML = '<span class="vert-carry-badge">①</span>';
  }

  vertEl.ansTens.textContent = vertState.enteredTens !== null ? String(vertState.enteredTens) : '';
  vertEl.ansOnes.textContent = vertState.enteredOnes !== null ? String(vertState.enteredOnes) : '';

  vertEl.ansTens.classList.remove('active-slot', 'done-slot', 'wrong-slot');
  vertEl.ansOnes.classList.remove('active-slot', 'done-slot', 'wrong-slot');

  if (vertState.enteredOnes !== null) {
    vertEl.ansOnes.classList.add('done-slot');
  }
  if (vertState.enteredTens !== null) {
    vertEl.ansTens.classList.add('done-slot');
  }

  if (vertState.step === 'ones') {
    vertEl.ansOnes.classList.add('active-slot');
    vertEl.stepBadge.textContent = prob.isTwoDigit ? '👇 일의 자리 먼저!' : '👇 답을 골라봐!';
    vertEl.stepBadge.classList.remove('tens-step');
  } else {
    vertEl.ansTens.classList.add('active-slot');
    vertEl.stepBadge.textContent = '👈 이제 십의 자리!';
    vertEl.stepBadge.classList.add('tens-step');
  }

  if (vertEl.btnBorrow) {
    vertEl.btnBorrow.style.display = prob.hasBorrow && !vertState.borrowed ? 'inline-flex' : 'none';
  }
  if (vertEl.btnHint) {
    vertEl.btnHint.classList.toggle('active-pill', vertState.showHint);
  }

  renderVerticalHint();

  if (speakNow && progress.settings.voice) {
    speakKorean(getVerticalSpeech(prob), { rate: 0.95 });
  }
}

function activateVerticalBorrow() {
  const prob = vertState.current;
  if (!prob || !prob.hasBorrow || vertState.borrowed || vertState.locked) return;
  vertState.borrowed = true;
  playMagicSparkle(progress.settings.sfx);
  renderVerticalProblem(false);
  setVerticalFeedback(
    `십의 자리에서 10을 빌려왔어! 이제 ${10 + prob.aOnes} - ${prob.bOnes}를 계산해 봐!`,
    'warn'
  );
}

function shakeVerticalSlot(slotEl) {
  if (!slotEl) return;
  slotEl.classList.remove('wrong-slot');
  void slotEl.offsetWidth;
  slotEl.classList.add('wrong-slot');
}

function finishVerticalRound() {
  stopVerticalTimers();
  const lv = VERTICAL_LEVELS[vertState.level] || VERTICAL_LEVELS.grade1_easy;
  const elapsed = Math.max(1, Math.floor((Date.now() - vertState.startedAt) / 1000));
  const stars = calcTimeStars(elapsed, lv.s3, lv.s2);
  const bonus = 5;
  progress.candies = (Number(progress.candies) || 0) + bonus;
  vertState.roundCandies += bonus;
  persistProgress();

  playFanfare(progress.settings.sfx);
  if (vertEl.playArea) vertEl.playArea.style.display = 'none';
  if (vertEl.resultCard) vertEl.resultCard.style.display = 'block';
  if (vertEl.resStars) vertEl.resStars.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  if (vertEl.resTitle) {
    vertEl.resTitle.textContent = stars === 3 ? '완벽해! 세로셈 천재!' : stars === 2 ? '멋져! 아주 잘했어!' : '끝까지 완주 성공!';
  }
  if (vertEl.resSummary) {
    vertEl.resSummary.innerHTML =
      `${lv.label} · ${vertState.total}문제 모두 해결!<br>` +
      `⏱️ 걸린 시간: <b>${elapsed}초</b> · 실수: <b>${vertState.totalMistakes}번</b><br>` +
      `🎁 보너스 포함 하치와레 <b>+${vertState.roundCandies}</b>개 획득!`;
  }
}

function completeVerticalProblem() {
  const prob = vertState.current;
  vertState.locked = true;
  vertState.roundCandies += 2;
  progress.candies = (Number(progress.candies) || 0) + 2;
  progress.verticalSolved = (Number(progress.verticalSolved) || 0) + 1;
  persistProgress();

  playCorrect(progress.settings.sfx);
  setVerticalFeedback(`정답! ${prob.a} ${prob.op} ${prob.b} = ${prob.answer} 🎉 하치와레 +2`, 'good');

  vertState.nextTimerId = setTimeout(() => {
    vertState.nextTimerId = null;
    vertState.index += 1;
    if (vertState.index >= vertState.total) {
      finishVerticalRound();
      return;
    }
    vertState.current = vertState.problems[vertState.index];
    vertState.step = 'ones';
    vertState.enteredOnes = null;
    vertState.enteredTens = null;
    vertState.borrowed = false;
    vertState.showHint = false;
    vertState.missesOnProb = 0;
    vertState.locked = false;
    renderVerticalProblem(true);
    setVerticalFeedback(
      vertState.current.isTwoDigit
        ? '오른쪽 주황색 일의 자리부터 눌러봐!'
        : '정답 숫자를 아래에서 톡! 눌러봐!'
    );
  }, 950);
}

function handleVerticalDigit(digit) {
  const prob = vertState.current;
  if (!prob || vertState.locked) return;

  if (vertState.step === 'ones') {
    if (digit === prob.ansOnes) {
      vertState.enteredOnes = digit;
      vertEl.ansOnes.textContent = String(digit);
      vertEl.ansOnes.classList.remove('active-slot', 'wrong-slot');
      vertEl.ansOnes.classList.add('done-slot');

      if (!prob.isTwoDigit || prob.ansTens === 0) {
        if (prob.isTwoDigit && prob.ansTens === 0) {
          vertEl.ansTens.textContent = '';
          vertEl.ansTens.classList.remove('active-slot');
        }
        completeVerticalProblem();
        return;
      }

      vertState.step = 'tens';
      playMagicSparkle(progress.settings.sfx);
      renderVerticalProblem(false);
      if (prob.hasCarry) {
        setVerticalFeedback(`받아올림! 10이 십의 자리 ①로 올라갔어! 이제 ① + ${prob.aTens} + ${prob.bTens}를 더해 봐!`, 'good');
      } else if (prob.hasBorrow && vertState.borrowed) {
        setVerticalFeedback(`일의 자리 성공! 십의 자리는 ${prob.aTens - 1} - ${prob.bTens} = 얼마일까?`, 'good');
      } else {
        setVerticalFeedback(`좋아! 이제 파란색 십의 자리를 눌러봐!`, 'good');
      }
      return;
    }

    vertState.missesOnProb += 1;
    vertState.totalMistakes += 1;
    playWrong(progress.settings.sfx);
    shakeVerticalSlot(vertEl.ansOnes);
    if (prob.hasBorrow && !vertState.borrowed) {
      activateVerticalBorrow();
      return;
    }
    if (vertState.missesOnProb >= 2) {
      vertState.showHint = true;
      renderVerticalHint();
    }
    setVerticalFeedback(getVerticalStepHint(prob, 'ones', vertState.borrowed), 'warn');
    return;
  }

  // tens step
  if (digit === prob.ansTens) {
    vertState.enteredTens = digit;
    vertEl.ansTens.textContent = String(digit);
    vertEl.ansTens.classList.remove('active-slot', 'wrong-slot');
    vertEl.ansTens.classList.add('done-slot');
    completeVerticalProblem();
    return;
  }

  vertState.missesOnProb += 1;
  vertState.totalMistakes += 1;
  playWrong(progress.settings.sfx);
  shakeVerticalSlot(vertEl.ansTens);
  if (vertState.missesOnProb >= 2) {
    vertState.showHint = true;
    renderVerticalHint();
  }
  setVerticalFeedback(getVerticalStepHint(prob, 'tens', vertState.borrowed), 'warn');
}

function startVerticalRound(speakFirst = true) {
  stopVerticalTimers();
  const seen = new Set();
  const problems = [];
  for (let i = 0; i < vertState.total; i++) {
    let p = generateVerticalProblem(vertState.level, vertState.opMode);
    let guard = 0;
    while (seen.has(`${p.a}${p.op}${p.b}`) && guard < 20) {
      p = generateVerticalProblem(vertState.level, vertState.opMode);
      guard += 1;
    }
    seen.add(`${p.a}${p.op}${p.b}`);
    problems.push(p);
  }

  vertState.problems = problems;
  vertState.index = 0;
  vertState.current = problems[0];
  vertState.step = 'ones';
  vertState.enteredOnes = null;
  vertState.enteredTens = null;
  vertState.borrowed = false;
  vertState.showHint = false;
  vertState.missesOnProb = 0;
  vertState.totalMistakes = 0;
  vertState.locked = false;
  vertState.roundCandies = 0;
  vertState.startedAt = Date.now();

  updateVerticalControlPills();
  if (vertEl.resultCard) vertEl.resultCard.style.display = 'none';
  if (vertEl.playArea) vertEl.playArea.style.display = 'block';

  updateVerticalTimerUi();
  vertState.timerId = setInterval(updateVerticalTimerUi, 1000);
  renderVerticalProblem(speakFirst);
  setVerticalFeedback(
    vertState.current.isTwoDigit
      ? '오른쪽 주황색 일의 자리부터 눌러봐!'
      : '정답 숫자를 아래에서 톡! 눌러봐!'
  );
}

const btnGoVertical = document.getElementById('btn-go-vertical');
if (btnGoVertical) {
  btnGoVertical.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    showView('vertical');
    startVerticalRound(true);
  });
}
const btnVerticalBack = document.getElementById('btn-vertical-back');
if (btnVerticalBack) {
  btnVerticalBack.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    stopVerticalTimers();
    goMathHubFromUi();
  });
}
document.querySelectorAll('.vert-lv-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    vertState.level = btn.dataset.vlv;
    startVerticalRound(true);
  });
});
document.querySelectorAll('.vert-op-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    vertState.opMode = btn.dataset.vop;
    startVerticalRound(true);
  });
});
if (vertEl.btnSpeak) {
  vertEl.btnSpeak.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    if (vertState.current) speakKorean(getVerticalSpeech(vertState.current), { rate: 0.92 });
  });
}
if (vertEl.btnHint) {
  vertEl.btnHint.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    vertState.showHint = !vertState.showHint;
    vertEl.btnHint.classList.toggle('active-pill', vertState.showHint);
    renderVerticalHint();
  });
}
if (vertEl.btnBorrow) {
  vertEl.btnBorrow.addEventListener('click', () => {
    activateVerticalBorrow();
  });
}
document.querySelectorAll('.vert-key').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    handleVerticalDigit(Number(btn.dataset.vdigit));
  });
});
const btnVertAgain = document.getElementById('btn-vert-again');
if (btnVertAgain) {
  btnVertAgain.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    startVerticalRound(true);
  });
}
const btnVertDone = document.getElementById('btn-vert-done');
if (btnVertDone) {
  btnVertDone.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    stopVerticalTimers();
    goMathHubFromUi();
  });
}

// =========================================================
// v40: HAIR SALON GAME (치이카와 반짝 미용실)
// =========================================================
const salonCanvas = document.getElementById('salon-canvas');
const salonCtx = salonCanvas ? salonCanvas.getContext('2d') : null;

const salonEl = {
  guestStrip: document.getElementById('salon-guest-strip'),
  missionBar: document.getElementById('salon-mission-bar'),
  btnMission: document.getElementById('btn-salon-mode-mission'),
  btnFree: document.getElementById('btn-salon-mode-free'),
  toolTray: document.getElementById('salon-tool-tray'),
  flash: document.getElementById('salon-flash'),
  toast: document.getElementById('salon-toast')
};

const salonState = {
  mode: 'mission', // 'mission' | 'free'
  guestId: 'chiikawa',
  station: 'shampoo', // 'shampoo' | 'hair' | 'makeup' | 'style' | 'photo'
  tool: 'shampoo',
  selectedDye: '#F472B6',
  selectedSticker: '💖',
  blush: 'none',
  eyeshadow: 'none',
  lipstick: 'none',
  stickers: [],
  headAcc: 'none',
  glasses: 'none',
  outfit: 'none',
  background: 'salon',
  pose: 'happy',
  expression: 'happy',
  exprResetAt: 0,
  hair: [],
  dirtSpots: [],
  shampooTouched: false,
  mission: null,
  snappedThisGuest: false,
  particles: [],
  pointerDown: false,
  pointer: null,
  rafId: null,
  lastSfxAt: 0,
  toastTimerId: null
};

function showSalonToast(msg) {
  if (!salonEl.toast) return;
  salonEl.toast.textContent = msg;
  salonEl.toast.classList.add('show');
  if (salonState.toastTimerId) clearTimeout(salonState.toastTimerId);
  salonState.toastTimerId = setTimeout(() => {
    salonEl.toast.classList.remove('show');
    salonState.toastTimerId = null;
  }, 1900);
}

function setSalonExpression(expr, ms = 700) {
  salonState.expression = expr;
  salonState.exprResetAt = performance.now() + ms;
}

function spawnSalonParticle(kind, x, y, opts = {}) {
  if (salonState.particles.length > 70) salonState.particles.shift();
  salonState.particles.push({
    kind,
    x,
    y,
    vx: opts.vx ?? (Math.random() - 0.5) * 1.4,
    vy: opts.vy ?? -1.0,
    size: opts.size ?? 8,
    color: opts.color || '#FBBF24',
    emoji: opts.emoji || '✨',
    life: 1.0,
    decay: opts.decay ?? 0.025
  });
}

function resetSalonGuest(guestId = salonState.guestId, speakGreeting = false) {
  const guest = SALON_GUEST_MAP[guestId] || SALON_GUESTS[0];
  const isMission = salonState.mode === 'mission';
  salonState.guestId = guest.id;
  salonState.hair = createSalonHair(guest, isMission);
  salonState.dirtSpots = createDirtSpots(isMission);
  salonState.shampooTouched = false;
  salonState.blush = 'none';
  salonState.eyeshadow = 'none';
  salonState.lipstick = 'none';
  salonState.stickers = [];
  salonState.headAcc = 'none';
  salonState.glasses = 'none';
  salonState.outfit = 'none';
  salonState.background = salonState.station === 'photo' ? 'sakura' : 'salon';
  salonState.pose = 'happy';
  salonState.expression = 'happy';
  salonState.snappedThisGuest = false;
  salonState.particles = [];
  salonState.mission = isMission ? generateSalonMission(guest) : null;

  renderSalonGuests();
  renderSalonMissionBar();
  renderSalonToolTray();
  if (speakGreeting && progress.settings.voice) {
    speakKorean(
      isMission
        ? `${guest.name} 왔어! 예쁘게 꾸며줘!`
        : `${guest.name} 머리를 마음대로 꾸며봐!`,
      { rate: 1.0 }
    );
  }
}

function renderSalonGuests() {
  if (!salonEl.guestStrip) return;
  salonEl.guestStrip.innerHTML = SALON_GUESTS.map(
    (g) =>
      `<button type="button" class="salon-guest-btn ${g.id === salonState.guestId ? 'active' : ''}" data-sguest="${g.id}">` +
      `<img src="${g.icon}" alt="${g.name}" /><span>${g.name.replace('공주 ', '')}</span></button>`
  ).join('');
  salonEl.guestStrip.querySelectorAll('.salon-guest-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      resetSalonGuest(btn.dataset.sguest, true);
      showSalonToast(`${SALON_GUEST_MAP[btn.dataset.sguest]?.name || '손님'} 입장! ✨`);
    });
  });
}

function renderSalonMissionBar() {
  if (!salonEl.missionBar) return;
  if (salonState.mode !== 'mission' || !salonState.mission) {
    salonEl.missionBar.innerHTML = '<span class="salon-order-pill done">✨ 자유 꾸미기 중! 가위·염색·화장을 마음껏 해봐!</span>';
    return;
  }
  const ev = evaluateSalonMission(salonState);
  const pills = ev.items
    .map((it) => `<span class="salon-order-pill ${it.done ? 'done' : ''}">${it.done ? '✅' : '⬜'} ${it.label}</span>`)
    .join('');

  if (salonState.mission.claimed) {
    salonEl.missionBar.innerHTML =
      `${pills}<button type="button" id="btn-salon-next-guest" class="salon-claim-btn">🎉 완성! ➡️ 다음 손님 부르기</button>`;
    const nextBtn = document.getElementById('btn-salon-next-guest');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        playTap(progress.settings.sfx);
        const idx = SALON_GUESTS.findIndex((g) => g.id === salonState.guestId);
        const nextGuest = SALON_GUESTS[(idx + 1) % SALON_GUESTS.length];
        salonState.station = 'shampoo';
        salonState.tool = 'shampoo';
        updateSalonStationTabs();
        resetSalonGuest(nextGuest.id, true);
      });
    }
    return;
  }

  if (ev.allDone) {
    salonEl.missionBar.innerHTML =
      `${pills}<button type="button" id="btn-salon-claim" class="salon-claim-btn">🎁 주문 완성! 하치와레 +10 받기!</button>`;
    const claimBtn = document.getElementById('btn-salon-claim');
    if (claimBtn) {
      claimBtn.addEventListener('click', () => {
        if (!salonState.mission || salonState.mission.claimed) return;
        salonState.mission.claimed = true;
        progress.candies = (Number(progress.candies) || 0) + 10;
        progress.salonCompleted = (Number(progress.salonCompleted) || 0) + 1;
        persistProgress();
        playFanfare(progress.settings.sfx);
        setSalonExpression('sparkle', 2400);
        for (let i = 0; i < 16; i++) {
          spawnSalonParticle('emoji', 170 + (Math.random() - 0.5) * 140, 120 + (Math.random() - 0.5) * 80, {
            emoji: ['💖', '⭐', '✨', '🌸'][i % 4],
            size: 16 + Math.random() * 10,
            vx: (Math.random() - 0.5) * 2.8,
            vy: -1.8 - Math.random() * 1.5,
            decay: 0.015
          });
        }
        if (progress.settings.voice) {
          speakKorean('우와! 너무 예뻐졌어! 고마워!', { rate: 1.0 });
        }
        showSalonToast('주문 완성! 하치와레 +10 획득! 🎉');
        renderSalonMissionBar();
      });
    }
    return;
  }

  salonEl.missionBar.innerHTML = pills;
}

function updateSalonStationTabs() {
  document.querySelectorAll('.salon-station-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.sstation === salonState.station);
  });
}

function renderSalonToolTray() {
  if (!salonEl.toolTray) return;
  const st = salonState.station;
  let html = '';

  if (st === 'shampoo') {
    html =
      `<div class="salon-tool-row">` +
      `<button type="button" class="salon-tool-btn ${salonState.tool === 'shampoo' ? 'active' : ''}" data-stool="shampoo">🧴 샴푸 거품</button>` +
      `<button type="button" class="salon-tool-btn ${salonState.tool === 'shower' ? 'active' : ''}" data-stool="shower">🚿 샤워 헹구기</button>` +
      `<button type="button" class="salon-tool-btn ${salonState.tool === 'dryer' ? 'active' : ''}" data-stool="dryer">💨 드라이기</button>` +
      `</div>` +
      `<div class="salon-sub-label" style="text-align:center;">손가락으로 머리 위를 문지르면 거품·물·바람이 나와요!</div>`;
  } else if (st === 'hair') {
    const swatches = SALON_DYES.map(
      (d) =>
        `<button type="button" class="salon-swatch ${d.hex === 'rainbow' ? 'rainbow' : ''} ${salonState.selectedDye === d.hex ? 'active' : ''}" ` +
        `data-sdye="${d.hex}" title="${d.name}" style="${d.hex !== 'rainbow' ? `background:${d.hex};` : ''}"></button>`
    ).join('');
    html =
      `<div class="salon-tool-row">` +
      `<button type="button" class="salon-tool-btn ${salonState.tool === 'scissors' ? 'active' : ''}" data-stool="scissors">✂️ 가위</button>` +
      `<button type="button" class="salon-tool-btn ${salonState.tool === 'grow' ? 'active' : ''}" data-stool="grow">🧪 자라기</button>` +
      `<button type="button" class="salon-tool-btn ${salonState.tool === 'curl' ? 'active' : ''}" data-stool="curl">🌀 파마</button>` +
      `<button type="button" class="salon-tool-btn ${salonState.tool === 'straight' ? 'active' : ''}" data-stool="straight">📏 펴기</button>` +
      `<button type="button" class="salon-tool-btn ${salonState.tool === 'dye' ? 'active' : ''}" data-stool="dye">🎨 염색</button>` +
      `</div>` +
      `<div class="salon-swatch-row">${swatches}</div>` +
      `<div class="salon-tool-row">` +
      `<button type="button" id="btn-salon-dye-all" class="salon-chip">🎨 전체 염색</button>` +
      `<button type="button" id="btn-salon-curl-all" class="salon-chip">🌀 전체 파마</button>` +
      `<button type="button" id="btn-salon-reset-hair" class="salon-chip">🔄 머리 초기화</button>` +
      `</div>`;
  } else if (st === 'makeup') {
    const blushSwatches = SALON_BLUSH_COLORS.map(
      (c) =>
        `<button type="button" class="salon-swatch ${salonState.blush === c.hex ? 'active' : ''}" data-sblush="${c.hex}" title="볼터치 ${c.name}" style="${c.hex !== 'none' ? `background:${c.hex};` : ''}">${c.hex === 'none' ? '🚫' : ''}</button>`
    ).join('');
    const shadowSwatches = SALON_SHADOW_COLORS.map(
      (c) =>
        `<button type="button" class="salon-swatch ${salonState.eyeshadow === c.hex ? 'active' : ''}" data-sshadow="${c.hex}" title="섀도 ${c.name}" style="${c.hex !== 'none' ? `background:${c.hex};` : ''}">${c.hex === 'none' ? '🚫' : ''}</button>`
    ).join('');
    const lipSwatches = SALON_LIP_COLORS.map(
      (c) =>
        `<button type="button" class="salon-swatch ${salonState.lipstick === c.hex ? 'active' : ''}" data-slip="${c.hex}" title="립스틱 ${c.name}" style="${c.hex !== 'none' ? `background:${c.hex};` : ''}">${c.hex === 'none' ? '🚫' : ''}</button>`
    ).join('');
    const stickerBtns = SALON_STICKERS.map(
      (em) =>
        `<button type="button" class="salon-chip ${salonState.tool === 'sticker' && salonState.selectedSticker === em ? 'active' : ''}" data-ssticker="${em}">${em}</button>`
    ).join('');
    html =
      `<div class="salon-swatch-row"><span class="salon-sub-label">볼터치</span>${blushSwatches}</div>` +
      `<div class="salon-swatch-row"><span class="salon-sub-label">섀도</span>${shadowSwatches}</div>` +
      `<div class="salon-swatch-row"><span class="salon-sub-label">립</span>${lipSwatches}</div>` +
      `<div class="salon-chip-row"><span class="salon-sub-label" style="align-self:center;">스티커(얼굴 톡!)</span>${stickerBtns}` +
      `<button type="button" id="btn-salon-clear-makeup" class="salon-chip">🧽 지우기</button></div>`;
  } else if (st === 'style') {
    const headBtns = SALON_HEAD_ACCS.map(
      (a) =>
        `<button type="button" class="salon-chip ${salonState.headAcc === a.id ? 'active' : ''}" data-shead="${a.id}">${a.emoji} ${a.name}</button>`
    ).join('');
    const glassBtns = SALON_GLASSES.map(
      (g) =>
        `<button type="button" class="salon-chip ${salonState.glasses === g.id ? 'active' : ''}" data-sglass="${g.id}">${g.emoji} ${g.name}</button>`
    ).join('');
    const outfitBtns = SALON_OUTFITS.map(
      (o) =>
        `<button type="button" class="salon-chip ${salonState.outfit === o.id ? 'active' : ''}" data-soutfit="${o.id}">${o.emoji} ${o.name}</button>`
    ).join('');
    html =
      `<div class="salon-chip-row"><span class="salon-sub-label" style="align-self:center;">머리</span>${headBtns}</div>` +
      `<div class="salon-chip-row"><span class="salon-sub-label" style="align-self:center;">안경</span>${glassBtns}</div>` +
      `<div class="salon-chip-row"><span class="salon-sub-label" style="align-self:center;">옷</span>${outfitBtns}</div>`;
  } else if (st === 'photo') {
    const bgBtns = SALON_BACKGROUNDS.map(
      (b) =>
        `<button type="button" class="salon-chip ${salonState.background === b.id ? 'active' : ''}" data-sbg="${b.id}">${b.motif} ${b.name}</button>`
    ).join('');
    const poses = [
      { id: 'happy', label: '😊 활짝' },
      { id: 'wink', label: '😉 윙크' },
      { id: 'heart', label: '💖 하트' },
      { id: 'cheer', label: '🎉 만세' }
    ];
    const poseBtns = poses
      .map((p) => `<button type="button" class="salon-chip ${salonState.pose === p.id ? 'active' : ''}" data-spose="${p.id}">${p.label}</button>`)
      .join('');
    const photos = progress.salonPhotos || [];
    const albumHtml =
      photos.length > 0
        ? `<div class="salon-album-grid">${photos
            .map(
              (p, i) =>
                `<div class="salon-album-item"><img src="${p.dataUrl}" alt="${p.guestName || '미용실 사진'}" />` +
                `<button type="button" class="salon-album-del" data-sdelphoto="${i}" aria-label="사진 삭제">×</button></div>`
            )
            .join('')}</div>`
        : `<div class="salon-sub-label" style="text-align:center;">아직 사진이 없어요! 찰칵 찍어 앨범에 모아봐!</div>`;
    html =
      `<div class="salon-chip-row">${bgBtns}</div>` +
      `<div class="salon-chip-row">${poseBtns}</div>` +
      `<button type="button" id="btn-salon-snap" class="btn-chunky green" style="width:100%; padding:10px; font-size:0.92rem;">📸 찰칵! 화보 앨범에 저장하기</button>` +
      albumHtml;
  }

  salonEl.toolTray.innerHTML = html;

  // Bind dynamic tray buttons
  salonEl.toolTray.querySelectorAll('[data-stool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      salonState.tool = btn.dataset.stool;
      renderSalonToolTray();
    });
  });
  salonEl.toolTray.querySelectorAll('[data-sdye]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      salonState.selectedDye = btn.dataset.sdye;
      salonState.tool = 'dye';
      renderSalonToolTray();
    });
  });
  const btnDyeAll = document.getElementById('btn-salon-dye-all');
  if (btnDyeAll) {
    btnDyeAll.addEventListener('click', () => {
      playSpray(progress.settings.sfx);
      salonState.hair.forEach((h) => {
        h.color = salonState.selectedDye;
      });
      setSalonExpression('sparkle', 900);
      showSalonToast('전체 염색 완료! 🎨');
      renderSalonMissionBar();
    });
  }
  const btnCurlAll = document.getElementById('btn-salon-curl-all');
  if (btnCurlAll) {
    btnCurlAll.addEventListener('click', () => {
      playMagicSparkle(progress.settings.sfx);
      salonState.hair.forEach((h) => {
        h.curl = 1.6;
      });
      setSalonExpression('sparkle', 900);
      showSalonToast('몽글몽글 전체 파마 완료! 🌀');
      renderSalonMissionBar();
    });
  }
  const btnResetHair = document.getElementById('btn-salon-reset-hair');
  if (btnResetHair) {
    btnResetHair.addEventListener('click', () => {
      playMagicSparkle(progress.settings.sfx);
      const guest = SALON_GUEST_MAP[salonState.guestId] || SALON_GUESTS[0];
      salonState.hair = createSalonHair(guest, false);
      showSalonToast('머리를 원래대로 돌렸어요! 🔄');
      renderSalonMissionBar();
    });
  }
  salonEl.toolTray.querySelectorAll('[data-sblush]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      salonState.blush = btn.dataset.sblush;
      setSalonExpression('happy', 600);
      renderSalonToolTray();
    });
  });
  salonEl.toolTray.querySelectorAll('[data-sshadow]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      salonState.eyeshadow = btn.dataset.sshadow;
      setSalonExpression('sparkle', 700);
      renderSalonToolTray();
    });
  });
  salonEl.toolTray.querySelectorAll('[data-slip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playHeart(progress.settings.sfx);
      salonState.lipstick = btn.dataset.slip;
      setSalonExpression('giggle', 700);
      renderSalonToolTray();
    });
  });
  salonEl.toolTray.querySelectorAll('[data-ssticker]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      salonState.selectedSticker = btn.dataset.ssticker;
      salonState.tool = 'sticker';
      renderSalonToolTray();
      showSalonToast(`얼굴을 톡 눌러 ${salonState.selectedSticker} 스티커를 붙여봐!`);
    });
  });
  const btnClearMakeup = document.getElementById('btn-salon-clear-makeup');
  if (btnClearMakeup) {
    btnClearMakeup.addEventListener('click', () => {
      playSpray(progress.settings.sfx);
      salonState.blush = 'none';
      salonState.eyeshadow = 'none';
      salonState.lipstick = 'none';
      salonState.stickers = [];
      showSalonToast('화장을 깨끗이 지웠어요! 🧽');
      renderSalonToolTray();
    });
  }
  salonEl.toolTray.querySelectorAll('[data-shead]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playMagicSparkle(progress.settings.sfx);
      salonState.headAcc = btn.dataset.shead;
      setSalonExpression('sparkle', 800);
      renderSalonToolTray();
      renderSalonMissionBar();
    });
  });
  salonEl.toolTray.querySelectorAll('[data-sglass]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      salonState.glasses = btn.dataset.sglass;
      setSalonExpression('giggle', 700);
      renderSalonToolTray();
    });
  });
  salonEl.toolTray.querySelectorAll('[data-soutfit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playMagicSparkle(progress.settings.sfx);
      salonState.outfit = btn.dataset.soutfit;
      setSalonExpression('sparkle', 700);
      renderSalonToolTray();
    });
  });
  salonEl.toolTray.querySelectorAll('[data-sbg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      salonState.background = btn.dataset.sbg;
      renderSalonToolTray();
    });
  });
  salonEl.toolTray.querySelectorAll('[data-spose]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playHeart(progress.settings.sfx);
      salonState.pose = btn.dataset.spose;
      renderSalonToolTray();
    });
  });
  const btnSnap = document.getElementById('btn-salon-snap');
  if (btnSnap) {
    btnSnap.addEventListener('click', captureSalonPhoto);
  }
  salonEl.toolTray.querySelectorAll('[data-sdelphoto]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      const idx = Number(btn.dataset.sdelphoto);
      if (Array.isArray(progress.salonPhotos) && idx >= 0 && idx < progress.salonPhotos.length) {
        progress.salonPhotos.splice(idx, 1);
        persistProgress();
        renderSalonToolTray();
      }
    });
  });
}

function captureSalonPhoto() {
  if (!salonCanvas || !salonCtx) return;
  playShutter(progress.settings.sfx);
  if (salonEl.flash) {
    salonEl.flash.classList.remove('active');
    void salonEl.flash.offsetWidth;
    salonEl.flash.classList.add('active');
  }
  // Draw clean frame without cursor
  drawSalonScene(salonCtx, salonCanvas.width, salonCanvas.height, salonState, performance.now(), false);
  // Save compact JPEG thumbnail to keep localStorage fast & under quota
  const thumb = document.createElement('canvas');
  thumb.width = 240;
  thumb.height = 198;
  const tctx = thumb.getContext('2d');
  tctx.drawImage(salonCanvas, 0, 0, thumb.width, thumb.height);
  const dataUrl = thumb.toDataURL('image/jpeg', 0.76);
  const guest = SALON_GUEST_MAP[salonState.guestId] || SALON_GUESTS[0];
  if (!Array.isArray(progress.salonPhotos)) progress.salonPhotos = [];
  progress.salonPhotos.unshift({ guestId: guest.id, guestName: guest.name, dataUrl, ts: Date.now() });
  if (progress.salonPhotos.length > 12) progress.salonPhotos = progress.salonPhotos.slice(0, 12);

  if (!salonState.snappedThisGuest) {
    salonState.snappedThisGuest = true;
    progress.candies = (Number(progress.candies) || 0) + 2;
    showSalonToast('찰칵! 앨범 저장 완료! 하치와레 +2 📸');
  } else {
    showSalonToast('찰칵! 앨범에 예쁘게 저장했어요! 📸');
  }
  persistProgress();
  renderSalonToolTray();
}

function getSalonCanvasPoint(e) {
  const rect = salonCanvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * salonCanvas.width,
    y: ((e.clientY - rect.top) / rect.height) * salonCanvas.height
  };
}

function playThrottledSalonSfx(fn, intervalMs = 150) {
  const now = performance.now();
  if (now - salonState.lastSfxAt < intervalMs) return;
  salonState.lastSfxAt = now;
  fn(progress.settings.sfx);
}

function applySalonToolAt(x, y, isClick = false) {
  const tool = salonState.tool;
  if (tool === 'sticker') {
    if (!isClick) return;
    if (salonState.stickers.length >= 6) salonState.stickers.shift();
    salonState.stickers.push({ x, y, emoji: salonState.selectedSticker });
    playHeart(progress.settings.sfx);
    setSalonExpression('sparkle', 700);
    return;
  }

  let missionChanged = false;
  const hitRadius = tool === 'scissors' ? 38 : 50;

  salonState.hair.forEach((h) => {
    const midX = h.rootX + h.endOffsetX * 0.5;
    const midY = h.rootY + h.baseLen * h.length * 0.48;
    const dx = x - midX;
    const dy = y - midY;
    const rootDist = Math.hypot(x - h.rootX, y - h.rootY);
    const dist = Math.min(Math.hypot(dx, dy), rootDist);
    if (dist > hitRadius) return;

    if (tool === 'shampoo') {
      h.foam = Math.min(1, h.foam + 0.14);
      h.wet = Math.min(1, h.wet + 0.08);
      salonState.shampooTouched = true;
      missionChanged = true;
    } else if (tool === 'shower') {
      h.foam = Math.max(0, h.foam - 0.22);
      h.wet = Math.min(1, h.wet + 0.12);
      missionChanged = true;
    } else if (tool === 'dryer') {
      h.wet = Math.max(0, h.wet - 0.2);
      h.foam = Math.max(0, h.foam - 0.1);
      h.swayVel += (x < 170 ? 2.4 : -2.4);
      missionChanged = true;
    } else if (tool === 'scissors') {
      if (h.length > 0.2) {
        h.length = Math.max(0.2, h.length - 0.075);
        spawnSalonParticle('hair', h.rootX + (Math.random() - 0.5) * 14, y, {
          color: h.color === 'rainbow' ? '#F472B6' : h.color,
          size: 8 + Math.random() * 6,
          vx: (Math.random() - 0.5) * 2.5,
          vy: 1.5 + Math.random() * 2.2,
          decay: 0.025
        });
        missionChanged = true;
      }
    } else if (tool === 'grow') {
      if (h.length < 1.15) {
        h.length = Math.min(1.15, h.length + 0.075);
        missionChanged = true;
      }
    } else if (tool === 'curl') {
      if (h.curl < 2.0) {
        h.curl = Math.min(2.0, h.curl + 0.22);
        missionChanged = true;
      }
    } else if (tool === 'straight') {
      if (h.curl > 0) {
        h.curl = Math.max(0, h.curl - 0.25);
        missionChanged = true;
      }
    } else if (tool === 'dye') {
      if (h.color !== salonState.selectedDye) {
        h.color = salonState.selectedDye;
        missionChanged = true;
      }
    }
  });

  if (tool === 'shampoo' || tool === 'shower') {
    salonState.dirtSpots.forEach((d) => {
      if (!d.cleaned && Math.hypot(x - d.x, y - d.y) < 38) {
        d.cleaned = true;
        salonState.shampooTouched = true;
        missionChanged = true;
        spawnSalonParticle('emoji', d.x, d.y, { emoji: '✨', size: 18, vy: -1.4, decay: 0.03 });
      }
    });
  }

  // Tool particles + SFX + expression
  if (tool === 'shampoo') {
    spawnSalonParticle('bubble', x + (Math.random() - 0.5) * 24, y + (Math.random() - 0.5) * 16, {
      size: 5 + Math.random() * 6,
      vy: -0.9 - Math.random() * 0.8
    });
    setSalonExpression('giggle', 450);
    playThrottledSalonSfx(playBubble, 150);
  } else if (tool === 'shower') {
    spawnSalonParticle('drop', x + (Math.random() - 0.5) * 28, y + (Math.random() - 0.5) * 10, {
      vy: 3.4 + Math.random() * 1.4,
      decay: 0.04
    });
    playThrottledSalonSfx(playSpray, 140);
  } else if (tool === 'dryer') {
    spawnSalonParticle('wind', x + (Math.random() - 0.5) * 14, y + (Math.random() - 0.5) * 24, {
      vx: x < 170 ? 4.5 : -4.5,
      vy: (Math.random() - 0.5) * 0.6,
      decay: 0.045
    });
    setSalonExpression('breeze', 450);
    playThrottledSalonSfx(playSpray, 180);
  } else if (tool === 'scissors') {
    setSalonExpression('surprised', 500);
    playThrottledSalonSfx(playSnip, 160);
  } else if (tool === 'grow') {
    spawnSalonParticle('emoji', x + (Math.random() - 0.5) * 18, y, { emoji: '✨', size: 16, vy: -1.4 });
    setSalonExpression('sparkle', 600);
    playThrottledSalonSfx(playMagicSparkle, 220);
  } else if (tool === 'curl') {
    spawnSalonParticle('emoji', x + (Math.random() - 0.5) * 18, y, { emoji: '🌀', size: 15, vy: -0.9 });
    setSalonExpression('sparkle', 500);
    playThrottledSalonSfx(playMagicSparkle, 250);
  } else if (tool === 'straight') {
    playThrottledSalonSfx(playTap, 180);
  } else if (tool === 'dye') {
    spawnSalonParticle('emoji', x + (Math.random() - 0.5) * 18, y, {
      emoji: salonState.selectedDye === 'rainbow' ? '🌈' : '🎨',
      size: 16,
      vy: -1.2
    });
    setSalonExpression('sparkle', 550);
    playThrottledSalonSfx(playSpray, 160);
  }

  if (missionChanged && salonState.mode === 'mission') {
    renderSalonMissionBar();
  }
}

function tickSalonLoop(now) {
  if (!salonCtx || !salonCanvas || currentView !== 'salon') {
    salonState.rafId = null;
    return;
  }

  if (salonState.exprResetAt && now > salonState.exprResetAt && salonState.expression !== 'happy') {
    salonState.expression = 'happy';
    salonState.exprResetAt = 0;
  }

  // Strand spring sway physics
  salonState.hair.forEach((h) => {
    const k = 0.08;
    const damp = 0.84;
    h.swayVel += -h.sway * k;
    h.swayVel *= damp;
    h.sway += h.swayVel;
  });

  // Update particles
  for (let i = salonState.particles.length - 1; i >= 0; i--) {
    const p = salonState.particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;
    if (p.life <= 0) salonState.particles.splice(i, 1);
  }

  drawSalonScene(salonCtx, salonCanvas.width, salonCanvas.height, salonState, now, true);
  salonState.rafId = requestAnimationFrame(tickSalonLoop);
}

function startSalonLoop() {
  if (salonState.rafId) cancelAnimationFrame(salonState.rafId);
  salonState.rafId = requestAnimationFrame(tickSalonLoop);
}

function stopSalonLoop() {
  if (salonState.rafId) {
    cancelAnimationFrame(salonState.rafId);
    salonState.rafId = null;
  }
  salonState.pointerDown = false;
  stopKoreanSpeech();
}

function openSalonView(speakGreeting = true) {
  salonState.station = 'shampoo';
  salonState.tool = 'shampoo';
  updateSalonStationTabs();
  if (salonEl.btnMission) salonEl.btnMission.classList.toggle('active-pill', salonState.mode === 'mission');
  if (salonEl.btnFree) salonEl.btnFree.classList.toggle('active-pill', salonState.mode === 'free');
  if (!salonState.hair || salonState.hair.length === 0) {
    resetSalonGuest(salonState.guestId, speakGreeting);
  } else {
    renderSalonGuests();
    renderSalonMissionBar();
    renderSalonToolTray();
  }
  startSalonLoop();
}

if (salonCanvas) {
  salonCanvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    salonCanvas.setPointerCapture?.(e.pointerId);
    salonState.pointerDown = true;
    const pt = getSalonCanvasPoint(e);
    salonState.pointer = pt;
    applySalonToolAt(pt.x, pt.y, true);
  });
  salonCanvas.addEventListener('pointermove', (e) => {
    if (!salonState.pointerDown) return;
    const pt = getSalonCanvasPoint(e);
    salonState.pointer = pt;
    applySalonToolAt(pt.x, pt.y, false);
  });
  const endSalonPtr = () => {
    salonState.pointerDown = false;
  };
  salonCanvas.addEventListener('pointerup', endSalonPtr);
  salonCanvas.addEventListener('pointercancel', endSalonPtr);
}

const btnGoSalon = document.getElementById('btn-go-salon');
if (btnGoSalon) {
  btnGoSalon.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    showView('salon');
    openSalonView(true);
  });
}
const btnSalonBack = document.getElementById('btn-salon-back');
if (btnSalonBack) {
  btnSalonBack.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    stopSalonLoop();
    goArtHubFromUi();
  });
}
if (salonEl.btnMission) {
  salonEl.btnMission.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    salonState.mode = 'mission';
    salonEl.btnMission.classList.add('active-pill');
    salonEl.btnFree?.classList.remove('active-pill');
    resetSalonGuest(salonState.guestId, true);
  });
}
if (salonEl.btnFree) {
  salonEl.btnFree.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    salonState.mode = 'free';
    salonEl.btnFree.classList.add('active-pill');
    salonEl.btnMission?.classList.remove('active-pill');
    resetSalonGuest(salonState.guestId, true);
  });
}
document.querySelectorAll('.salon-station-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    playTap(progress.settings.sfx);
    const st = btn.dataset.sstation;
    salonState.station = st;
    if (st === 'shampoo') salonState.tool = 'shampoo';
    else if (st === 'hair') salonState.tool = 'scissors';
    else if (st === 'makeup') salonState.tool = 'sticker';
    else if (st === 'photo' && salonState.background === 'salon') salonState.background = 'sakura';
    updateSalonStationTabs();
    renderSalonToolTray();
  });
});

const btnLandingRefresh = document.getElementById('btn-landing-refresh');
if (btnLandingRefresh) {
  btnLandingRefresh.addEventListener('click', async () => {
    playTap(progress.settings.sfx);
    btnLandingRefresh.disabled = true;
    btnLandingRefresh.textContent = '⏳';
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) await reg.update().catch(() => {});
      }
    } catch {
      // Ignore cache/sw errors and still reload
    }
    const url = new URL(window.location.href);
    url.searchParams.set('sync', String(Date.now()));
    window.location.replace(url.toString());
  });
}

if ('serviceWorker' in navigator) {
  const SW_CHECK_KEY = 'gugudan_sw_last_check_v1';
  const SW_CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000; // Check at most once every 6 hours to save requests
  const hadController = Boolean(navigator.serviceWorker.controller);
  let swReloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || swReloading) return;
    swReloading = true;
    window.location.reload();
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { updateViaCache: 'all' })
      .then((reg) => {
        if (reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
        reg.addEventListener('updatefound', () => {
          const worker = reg.installing;
          if (!worker) return;
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              worker.postMessage({ type: 'SKIP_WAITING' });
            }
          });
        });
        try {
          const lastCheck = Number(localStorage.getItem(SW_CHECK_KEY) || 0);
          if (Date.now() - lastCheck > SW_CHECK_INTERVAL_MS) {
            localStorage.setItem(SW_CHECK_KEY, String(Date.now()));
            reg.update().catch(() => {});
          }
        } catch {
          // Ignore storage errors
        }
      })
      .catch(() => {});
  });
}

setLandingTab('study');
renderLanding();
renderHome();
