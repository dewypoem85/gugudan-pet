import {
  TABLES,
  TABLE_MAP,
  ACCESSORIES,
  ACCESSORY_MAP,
  getGugudanPromptSpeech,
  getGugudanChant,
  getRepeatedAdditionText,
  getLogicTip,
  getPetLevelInfo,
  generateChoices,
  loadProgress,
  saveProgress
} from './data.js';
import {
  unlockAudio,
  playTap,
  playCorrect,
  playWrong,
  playFanfare,
  playChestTap,
  playFever,
  playHeart,
  speakKorean
} from './audio.js';

const progress = loadProgress();
let selectedHomeMode = 'battle'; // 'jump' | 'battle'
let selectedMixDans = new Set([2, 3, 4, 5]);
let selectedPlaygroundDan = null;
let session = null;
let chestState = { taps: 0, opened: false, baseEarned: 0, bonus: 0 };

const views = {
  home: document.getElementById('view-home'),
  mix: document.getElementById('view-mix'),
  play: document.getElementById('view-play'),
  result: document.getElementById('view-result'),
  collection: document.getElementById('view-collection')
};

const el = {
  totalStars: document.getElementById('total-stars'),
  totalCandies: document.getElementById('total-candies'),
  petCount: document.getElementById('pet-count'),
  btnToggleSfx: document.getElementById('btn-toggle-sfx'),
  btnToggleVoice: document.getElementById('btn-toggle-voice'),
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
  resultTitle: document.getElementById('result-title'),
  resultCheer: document.getElementById('result-cheer'),
  btnChestTap: document.getElementById('btn-chest-tap'),
  chestMsg: document.getElementById('chest-msg'),
  resultScore: document.getElementById('result-score'),
  resultCombo: document.getElementById('result-combo'),
  resultCandies: document.getElementById('result-candies'),
  resultReviewBox: document.getElementById('result-review-box'),
  resultReviewList: document.getElementById('result-review-list'),
  btnResultNext: document.getElementById('btn-result-next'),

  playgroundCandies: document.getElementById('playground-candies'),
  playgroundStage: document.getElementById('playground-stage'),
  collectionCount: document.getElementById('collection-count'),
  collectionGrid: document.getElementById('collection-grid')
};

function showView(name) {
  Object.entries(views).forEach(([key, node]) => {
    node.classList.toggle('active', key === name);
  });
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

function renderHome() {
  const totalStars = Object.values(progress.starsByDan).reduce((a, b) => a + (Number(b) || 0), 0);
  el.totalStars.textContent = String(totalStars);
  el.totalCandies.textContent = String(progress.candies);
  el.petCount.textContent = String(progress.rescuedPets.length);
  updateAudioButtons();

  el.tabJump.classList.toggle('active', selectedHomeMode === 'jump');
  el.tabBattle.classList.toggle('active', selectedHomeMode === 'battle');

  el.islandGrid.innerHTML = '';
  TABLES.forEach((t) => {
    const stars = progress.starsByDan[t.dan] || 0;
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
      <div class="island-pet">${t.petEmoji}</div>
      <div class="island-dan">${t.dan}단</div>
      <div class="island-name">${t.islandName} · ${t.petName}</div>
      <div class="island-stars" aria-label="별 ${stars}개">${starsHtml}</div>
    `;

    card.addEventListener('click', () => {
      playTap(progress.settings.sfx);
      startTableSession(t.dan, selectedHomeMode);
    });

    el.islandGrid.appendChild(card);
  });
}

function renderMixSetup() {
  el.mixBestLabel.textContent = String(progress.mixBestScore || 0);
  el.mixDanChips.innerHTML = '';

  [2, 3, 4, 5, 6, 7, 8, 9].forEach((dan) => {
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

function startTableSession(dan, mode) {
  const bs = mode === 'jump'
    ? [1, 2, 3, 4, 5, 6, 7, 8, 9]
    : shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);

  const queue = bs.map((b, idx) => ({
    id: `${dan}x${b}_${idx}`,
    dan,
    b,
    requeuedCount: 0
  }));

  session = {
    mode, // 'jump' | 'battle' | 'mix'
    dan,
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
    currentChoices: []
  };

  showView('play');
  renderCurrentQuestion();
}

function startMixSession() {
  const dans = [...selectedMixDans].sort((a, b) => a - b);
  const pool = [];
  for (const d of dans) {
    for (let b = 1; b <= 9; b++) {
      pool.push({ dan: d, b });
    }
  }
  const picked = shuffle(pool).slice(0, 10).map((item, idx) => ({
    id: `mix_${item.dan}x${item.b}_${idx}`,
    dan: item.dan,
    b: item.b,
    requeuedCount: 0
  }));

  session = {
    mode: 'mix',
    dan: null,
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
    currentChoices: []
  };

  showView('play');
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
    piece.textContent = icons[i % icons.length];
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
    el.playComboBadge.textContent = `🔥 피버! 🍬×2`;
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

  el.playPetEmoji.textContent = info.petEmoji;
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
    saveProgress(progress);

    if (clickedBtn) clickedBtn.classList.add('correct-flash');
    if (session.mode !== 'jump' && session.combo === 3) {
      playFever(progress.settings.sfx);
    } else {
      playCorrect(session.combo, progress.settings.sfx);
    }

    updateComboDisplay();
    triggerPetAnim('jump');
    spawnConfetti(isFeverNow ? ['🔥', '🍬', '⭐', '✨'] : ['⭐', '✨', '🎉', '🍬']);

    renderJumpTrail(q.dan, q.b, true, session.mode === 'jump');
    if (session.hintOpen) {
      renderHint(q.dan, q.b, true);
    }

    const chant = getGugudanChant(q.dan, q.b);
    const tip = getLogicTip(q.dan, q.b);
    el.playEquation.textContent = `${q.dan} × ${q.b} = ${ans}`;
    el.playSpeech.textContent = `정답! ${tip} (+🍬${candyGain})`;

    if (progress.settings.voice) {
      speakKorean(`${chant}! 정답!`, true);
    }

    session.queue.shift();
    if (q.requeuedCount === 0) {
      session.completedUnique += 1;
    }

    setTimeout(() => {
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

    if (session.mode !== 'jump' && q.requeuedCount < 2) {
      const current = session.queue.shift();
      if (current.requeuedCount === 0) {
        session.completedUnique += 1;
      }
      current.requeuedCount += 1;
      const insertAt = Math.min(2, session.queue.length);
      session.queue.splice(insertAt, 0, current);

      setTimeout(() => {
        if (session) renderCurrentQuestion();
      }, 1600);
    } else {
      setTimeout(() => {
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
  const finished = session;
  session = null;
  el.stageCard.classList.remove('fever');

  playFanfare(progress.settings.sfx);
  spawnConfetti();

  let stars = 3;
  if (finished.mistakes >= 4) stars = 1;
  else if (finished.mistakes >= 2) stars = 2;

  let isNewPet = false;
  const info = finished.dan ? TABLE_MAP[finished.dan] : TABLES[0];

  if (finished.mode === 'battle' && finished.dan) {
    const prevStars = progress.starsByDan[finished.dan] || 0;
    if (stars > prevStars) {
      progress.starsByDan[finished.dan] = stars;
    }
    if (!progress.rescuedPets.includes(finished.dan)) {
      progress.rescuedPets.push(finished.dan);
      isNewPet = true;
    }
    saveProgress(progress);
  } else if (finished.mode === 'mix') {
    const score = finished.firstTryCorrect * 10;
    if (score > (progress.mixBestScore || 0)) {
      progress.mixBestScore = score;
      saveProgress(progress);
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
  el.resultPetEmoji.textContent = finished.dan ? info.petEmoji : '🏆';
  el.resultStars.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);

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

  el.resultScore.textContent = `${finished.firstTryCorrect} / ${finished.initialTotal}`;
  el.resultCombo.textContent = `🔥 ${finished.maxCombo}`;
  el.resultCandies.textContent = `🍬 +${finished.earnedCandies}`;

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

  if (finished.dan) {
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

  document.getElementById('btn-result-retry').onclick = () => {
    playTap(progress.settings.sfx);
    if (finished.mode === 'mix') {
      startMixSession();
    } else {
      startTableSession(finished.dan, finished.mode);
    }
  };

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
    const speech = customSpeech || `${pet.petName}: 사탕 간식 줄래? 아니면 쓰다듬어 줘!`;

    el.playgroundStage.innerHTML = `
      <div class="pg-hero">
        <div id="pg-avatar" class="pg-avatar" style="background: ${pet.color};">
          <span class="pet-hat">${hatEmoji}</span>
          <span>${pet.petEmoji}</span>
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
        <button id="btn-pg-feed" class="btn-chunky green" type="button">🍰 간식 주기 (🍬 5)</button>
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
        renderPlayground('사탕이 부족해! 구구단 놀이로 사탕 🍬을 모아보자!');
        return;
      }
      const prevLv = getPetLevelInfo(progress.petLevels[pet.dan] || 0).level;
      progress.candies -= 5;
      progress.petLevels[pet.dan] = (progress.petLevels[pet.dan] || 0) + 1;
      saveProgress(progress);
      const nextLv = getPetLevelInfo(progress.petLevels[pet.dan]).level;

      if (nextLv > prevLv) {
        playFanfare(progress.settings.sfx);
        spawnConfetti(['🎉', '👑', '💖', '⭐']);
        renderPlayground(`축하해! ${pet.petName}가 ${getPetLevelInfo(progress.petLevels[pet.dan]).label}로 자랐어! 🎉`);
      } else {
        playHeart(progress.settings.sfx);
        spawnConfetti(['🍰', '🍬', '💕']);
        renderPlayground(`${pet.petName}: 냠냠! 달콤한 사탕 최고야! 🍬`);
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
        btn.textContent = `${acc.emoji} 🍬${acc.cost}`;
      }

      btn.addEventListener('click', () => {
        if (owned) {
          playTap(progress.settings.sfx);
          progress.equippedAccessory[pet.dan] = isActive ? 'none' : acc.id;
          saveProgress(progress);
          renderPlayground(
            progress.equippedAccessory[pet.dan] === 'none'
              ? `${pet.petName}: 깔끔한 기본 모습도 귀엽지?`
              : `${pet.petName}: 짜잔! ${acc.emoji} 어때, 잘 어울려?`
          );
        } else {
          if (progress.candies < acc.cost) {
            playWrong(progress.settings.sfx);
            renderPlayground(`${acc.emoji} ${acc.name}는 사탕 ${acc.cost}개가 필요해!`);
            return;
          }
          progress.candies -= acc.cost;
          progress.ownedAccessories.push(acc.id);
          progress.equippedAccessory[pet.dan] = acc.id;
          saveProgress(progress);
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
      <div class="pet-card-emoji">${hatEmoji}${t.petEmoji}</div>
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
document.addEventListener('pointerdown', () => unlockAudio(), { once: true });

el.btnToggleSfx.addEventListener('click', () => {
  progress.settings.sfx = !progress.settings.sfx;
  saveProgress(progress);
  updateAudioButtons();
  playTap(progress.settings.sfx);
});

el.btnToggleVoice.addEventListener('click', () => {
  progress.settings.voice = !progress.settings.voice;
  saveProgress(progress);
  updateAudioButtons();
  playTap(progress.settings.sfx);
  if (progress.settings.voice) {
    speakKorean('구구단 소리 켜짐!', true);
  }
});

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
  renderHome();
  showView('home');
});

document.getElementById('btn-preset-easy').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  selectedMixDans = new Set([2, 3, 4, 5]);
  renderMixSetup();
});

document.getElementById('btn-preset-all').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  selectedMixDans = new Set([2, 3, 4, 5, 6, 7, 8, 9]);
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
  renderHome();
  showView('home');
});

document.getElementById('btn-play-back').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  session = null;
  el.stageCard.classList.remove('fever');
  renderHome();
  showView('home');
});

document.getElementById('btn-result-home').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  renderHome();
  showView('home');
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
    saveProgress(progress);
    playFanfare(progress.settings.sfx);
    spawnConfetti(['🍬', '💎', '🎉', '⭐']);
    el.btnChestTap.textContent = '🎊';
    el.btnChestTap.classList.add('opened');
    el.chestMsg.textContent = `와! 보너스 사탕 🍬 +${chestState.bonus}개 발견!`;
    el.resultCandies.textContent = `🍬 +${chestState.baseEarned + chestState.bonus}`;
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
  saveProgress(progress);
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

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

renderHome();
