import {
  TABLES,
  TABLE_MAP,
  getGugudanPromptSpeech,
  getGugudanChant,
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
  speakKorean
} from './audio.js';

const progress = loadProgress();
let selectedHomeMode = 'battle'; // 'practice' | 'battle'
let selectedMixDans = new Set([2, 3, 4, 5]);
let session = null;

// DOM references
const views = {
  home: document.getElementById('view-home'),
  mix: document.getElementById('view-mix'),
  play: document.getElementById('view-play'),
  result: document.getElementById('view-result'),
  collection: document.getElementById('view-collection')
};

const el = {
  totalStars: document.getElementById('total-stars'),
  petCount: document.getElementById('pet-count'),
  btnToggleSfx: document.getElementById('btn-toggle-sfx'),
  btnToggleVoice: document.getElementById('btn-toggle-voice'),
  tabPractice: document.getElementById('tab-practice'),
  tabBattle: document.getElementById('tab-battle'),
  islandGrid: document.getElementById('island-grid'),

  mixBestLabel: document.getElementById('mix-best-label'),
  mixDanChips: document.getElementById('mix-dan-chips'),

  playTitleBadge: document.getElementById('play-title-badge'),
  playProgressBadge: document.getElementById('play-progress-badge'),
  playComboBadge: document.getElementById('play-combo-badge'),
  playProgressFill: document.getElementById('play-progress-fill'),
  btnToggleInput: document.getElementById('btn-toggle-input'),
  playPetAvatar: document.getElementById('play-pet-avatar'),
  playSpeech: document.getElementById('play-speech'),
  playEquation: document.getElementById('play-equation'),
  btnToggleHint: document.getElementById('btn-toggle-hint'),
  playHintBox: document.getElementById('play-hint-box'),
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
  resultScore: document.getElementById('result-score'),
  resultCombo: document.getElementById('result-combo'),
  resultReviewBox: document.getElementById('result-review-box'),
  resultReviewList: document.getElementById('result-review-list'),
  btnResultNext: document.getElementById('btn-result-next'),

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

function renderHome() {
  const totalStars = Object.values(progress.starsByDan).reduce((a, b) => a + (Number(b) || 0), 0);
  el.totalStars.textContent = String(totalStars);
  el.petCount.textContent = String(progress.rescuedPets.length);
  updateAudioButtons();

  el.tabPractice.classList.toggle('active', selectedHomeMode === 'practice');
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
  const bs = mode === 'practice'
    ? [1, 2, 3, 4, 5, 6, 7, 8, 9]
    : shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);

  const queue = bs.map((b, idx) => ({
    id: `${dan}x${b}_${idx}`,
    dan,
    b,
    requeuedCount: 0
  }));

  session = {
    mode, // 'practice' | 'battle' | 'mix'
    dan,
    queue,
    initialTotal: queue.length,
    completedUnique: 0,
    combo: 0,
    maxCombo: 0,
    mistakes: 0,
    mistakeMap: new Map(), // key: "a×b", value: { dan, b, ans }
    firstTryCorrect: 0,
    hintOpen: mode === 'practice',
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

function renderHint(dan, b) {
  const info = TABLE_MAP[dan] || TABLES[0];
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

function spawnConfetti() {
  const icons = ['⭐', '✨', '🎉', '💛', '🌟'];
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

function renderCurrentQuestion() {
  if (!session || session.queue.length === 0) {
    finishSession();
    return;
  }

  session.locked = false;
  const q = session.queue[0];
  const info = TABLE_MAP[q.dan] || TABLES[0];

  const modeLabel = session.mode === 'practice' ? '연습' : session.mode === 'battle' ? '배틀' : '섞어 풀기';
  el.playTitleBadge.textContent = session.dan ? `${session.dan}단 ${modeLabel}` : modeLabel;

  const doneCount = Math.min(session.completedUnique + 1, session.initialTotal);
  el.playProgressBadge.textContent = `${doneCount} / ${session.initialTotal}`;
  const pct = Math.round((session.completedUnique / session.initialTotal) * 100);
  el.playProgressFill.style.width = `${pct}%`;

  if (session.combo >= 2) {
    el.playComboBadge.textContent = `🔥 ${session.combo}콤보`;
    el.playComboBadge.classList.add('show');
  } else {
    el.playComboBadge.classList.remove('show');
  }

  el.playPetAvatar.textContent = info.petEmoji;
  el.playEquation.textContent = `${q.dan} × ${q.b} = ?`;

  if (q.requeuedCount > 0) {
    el.playSpeech.textContent = `아까 만났던 문제야! ${q.dan}개씩 ${q.b}묶음, 천천히 생각해 보자!`;
  } else if (session.mode === 'practice') {
    el.playSpeech.textContent = `${info.hintEmoji} ${q.dan}개씩 ${q.b}묶음은 모두 몇 개일까?`;
  } else {
    el.playSpeech.textContent = `${info.petName}: ${q.dan} × ${q.b} 의 정답을 맞혀줘!`;
  }

  if (session.mode === 'practice') {
    session.hintOpen = true;
  }
  renderHint(q.dan, q.b);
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

    if (clickedBtn) clickedBtn.classList.add('correct-flash');
    playCorrect(session.combo, progress.settings.sfx);
    triggerPetAnim('jump');
    spawnConfetti();

    const chant = getGugudanChant(q.dan, q.b);
    el.playEquation.textContent = `${q.dan} × ${q.b} = ${ans}`;
    el.playSpeech.textContent = `정답! ${chant}! 정말 잘했어! 🌟`;

    if (progress.settings.voice) {
      speakKorean(`${chant}! 정답!`, true);
    }

    session.queue.shift();
    if (q.requeuedCount === 0) {
      session.completedUnique += 1;
    }

    setTimeout(() => {
      if (session) renderCurrentQuestion();
    }, 850);
  } else {
    // Gentle mistake feedback + visual hint + re-queue in battle/mix
    session.locked = true;
    session.combo = 0;
    session.mistakes += 1;
    el.playComboBadge.classList.remove('show');

    if (clickedBtn) clickedBtn.classList.add('wrong-flash');
    playWrong(progress.settings.sfx);
    triggerPetAnim('shake');

    const key = `${q.dan}×${q.b}`;
    if (!session.mistakeMap.has(key)) {
      session.mistakeMap.set(key, { dan: q.dan, b: q.b, ans });
    }

    session.hintOpen = true;
    renderHint(q.dan, q.b);
    el.playSpeech.textContent = `아깝다! ${q.dan}개씩 ${q.b}묶음은 ${ans}야. 눈으로 세어보고 다시 해보자!`;

    if (progress.settings.voice) {
      speakKorean(`아깝다! ${getGugudanChant(q.dan, q.b)}!`, true);
    }

    if (session.mode !== 'practice' && q.requeuedCount < 2) {
      const current = session.queue.shift();
      if (current.requeuedCount === 0) {
        session.completedUnique += 1;
      }
      current.requeuedCount += 1;
      const insertAt = Math.min(2, session.queue.length);
      session.queue.splice(insertAt, 0, current);

      setTimeout(() => {
        if (session) renderCurrentQuestion();
      }, 1500);
    } else {
      // In practice mode or after 2 retries, let the child tap the right answer right away
      setTimeout(() => {
        if (!session) return;
        session.locked = false;
        if (clickedBtn) clickedBtn.classList.remove('wrong-flash');
        session.keypadValue = '';
        updateKeypadDisplay();
      }, 650);
    }
  }
}

function finishSession() {
  if (!session) return;
  const finished = session;
  session = null;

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

  el.resultNewBadge.style.display = isNewPet ? 'inline-block' : 'none';
  el.resultPetEmoji.textContent = finished.dan ? info.petEmoji : '🏆';
  el.resultStars.textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);

  if (finished.mode === 'practice') {
    el.resultTitle.textContent = `${finished.dan}단 연습 완료!`;
    el.resultCheer.textContent = `이제 ${info.petName}와 모험 배틀에 도전해 볼까?`;
  } else if (finished.mode === 'battle') {
    el.resultTitle.textContent = `${finished.dan}단 클리어!`;
    el.resultCheer.textContent = info.cheer;
  } else {
    el.resultTitle.textContent = '섞어 풀기 도전 완료!';
    el.resultCheer.textContent = `여러 단을 섞어도 척척 풀어내는구나!`;
  }

  el.resultScore.textContent = `${finished.firstTryCorrect} / ${finished.initialTotal}`;
  el.resultCombo.textContent = `🔥 ${finished.maxCombo}`;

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

  // Next dan button logic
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

function renderCollection() {
  el.collectionCount.textContent = String(progress.rescuedPets.length);
  el.collectionGrid.innerHTML = '';

  TABLES.forEach((t) => {
    const unlocked = progress.rescuedPets.includes(t.dan);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `pet-card ${unlocked ? '' : 'locked'}`;
    if (unlocked) card.style.background = t.color;

    card.innerHTML = `
      <div class="pet-card-emoji">${t.petEmoji}</div>
      <div style="font-size:1.15rem; margin-top:4px;">${unlocked ? t.petName : '???'}</div>
      <div style="font-size:0.82rem; color: var(--text-sub); margin-top:2px;">
        ${unlocked ? `${t.dan}단 · ${t.islandName}` : `${t.dan}단 배틀로 구출하기`}
      </div>
    `;

    card.addEventListener('click', () => {
      if (unlocked) {
        playCorrect(2, progress.settings.sfx);
        speakKorean(t.cheer, progress.settings.voice);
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

el.tabPractice.addEventListener('click', () => {
  playTap(progress.settings.sfx);
  selectedHomeMode = 'practice';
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
  renderCollection();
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
  renderHome();
  showView('home');
});

document.getElementById('btn-result-home').addEventListener('click', () => {
  playTap(progress.settings.sfx);
  renderHome();
  showView('home');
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
  renderHint(q.dan, q.b);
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

// Bonus desktop keyboard support for keypad mode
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

// Register Service Worker for PWA offline support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Initial render
renderHome();
