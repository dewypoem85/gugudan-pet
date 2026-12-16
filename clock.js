export const CLOCK_DAILY_MISSIONS = [
  { hour: 7, minute: 30, title: '☀️ 치이카와가 일어날 시간! 7시 30분을 맞춰줘!', isNight: false },
  { hour: 8, minute: 30, title: '🎒 학교 갈 시간! 8시 30분을 맞춰줘!', isNight: false },
  { hour: 12, minute: 0, title: '🍱 맛있는 점심 시간! 12시 정각을 맞춰줘!', isNight: false },
  { hour: 3, minute: 15, title: '🍓 달콤한 간식 시간! 3시 15분을 맞춰줘!', isNight: false },
  { hour: 5, minute: 30, title: '🎨 신나는 그림 그리기 시간! 5시 30분을 맞춰줘!', isNight: false },
  { hour: 9, minute: 0, title: '🌙 코~ 자는 시간! 9시 정각을 맞춰줘!', isNight: true }
];

export function formatKoreanTime(h, m) {
  const hh = ((h - 1 + 12) % 12) + 1;
  if (m === 0) return `${hh}시 정각`;
  return `${hh}시 ${m}분`;
}

export function renderClockSvg(svgEl, hour, minute, showFiveHints = false) {
  if (!svgEl) return;
  const cx = 110;
  const cy = 110;
  const r = 96;

  let parts = [];
  // Outer frame & face
  parts.push(`<circle cx="${cx}" cy="${cy}" r="${r + 6}" fill="#FDE68A" stroke="#D97706" stroke-width="4" />`);
  parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF" stroke="#F59E0B" stroke-width="2.5" />`);

  // Minute ticks
  for (let m = 0; m < 60; m++) {
    const ang = (m * 6 - 90) * (Math.PI / 180);
    const isHourTick = m % 5 === 0;
    const r1 = isHourTick ? r - 11 : r - 6;
    const r2 = r - 2;
    const x1 = (cx + Math.cos(ang) * r1).toFixed(1);
    const y1 = (cy + Math.sin(ang) * r1).toFixed(1);
    const x2 = (cx + Math.cos(ang) * r2).toFixed(1);
    const y2 = (cy + Math.sin(ang) * r2).toFixed(1);
    parts.push(
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isHourTick ? '#D97706' : '#CBD5E1'}" stroke-width="${isHourTick ? 3 : 1.5}" stroke-linecap="round" />`
    );
  }

  // Hour numbers (1..12) and optional 5-minute gugudan-5 hints
  for (let h = 1; h <= 12; h++) {
    const ang = (h * 30 - 90) * (Math.PI / 180);
    const nr = r - 23;
    const nx = (cx + Math.cos(ang) * nr).toFixed(1);
    const ny = (cy + Math.sin(ang) * nr + 5).toFixed(1);
    parts.push(
      `<text x="${nx}" y="${ny}" text-anchor="middle" font-size="16" font-weight="700" fill="#2F241D">${h}</text>`
    );

    if (showFiveHints) {
      const mr = r - 41;
      const mx = (cx + Math.cos(ang) * mr).toFixed(1);
      const my = (cy + Math.sin(ang) * mr + 3.5).toFixed(1);
      const minVal = (h * 5) % 60;
      parts.push(
        `<text x="${mx}" y="${my}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0284C7">${minVal}</text>`
      );
    }
  }

  // Hour hand (short, coral-red)
  const hDeg = ((hour % 12) + minute / 60) * 30 - 90;
  const hRad = hDeg * (Math.PI / 180);
  const hx = (cx + Math.cos(hRad) * 48).toFixed(1);
  const hy = (cy + Math.sin(hRad) * 48).toFixed(1);
  parts.push(
    `<line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" stroke="#EF4444" stroke-width="7" stroke-linecap="round" />`
  );

  // Minute hand (long, sky-blue)
  const mDeg = minute * 6 - 90;
  const mRad = mDeg * (Math.PI / 180);
  const mx = (cx + Math.cos(mRad) * 74).toFixed(1);
  const my = (cy + Math.sin(mRad) * 74).toFixed(1);
  parts.push(
    `<line x1="${cx}" y1="${cy}" x2="${mx}" y2="${my}" stroke="#0EA5E9" stroke-width="4.5" stroke-linecap="round" />`
  );

  // Cute center hub
  parts.push(`<circle cx="${cx}" cy="${cy}" r="7.5" fill="#FF8A4C" stroke="#FFFFFF" stroke-width="2" />`);

  svgEl.innerHTML = parts.join('');
}

export function generateClockQuiz(diff = 'easy') {
  const hour = 1 + Math.floor(Math.random() * 12);
  let minute = 0;
  let plusMode = false;
  let addMin = 0;

  if (diff === 'easy') {
    minute = Math.random() < 0.5 ? 0 : 30;
  } else if (diff === 'normal') {
    minute = Math.floor(Math.random() * 12) * 5;
  } else {
    if (Math.random() < 0.45) {
      plusMode = true;
      minute = Math.random() < 0.5 ? 0 : 30;
      addMin = Math.random() < 0.5 ? 30 : 15;
    } else {
      minute = Math.floor(Math.random() * 60);
    }
  }

  let targetH = hour;
  let targetM = minute;
  let prompt = '지금 몇 시 몇 분일까? (짧은 빨간 바늘 = 시, 긴 파란 바늘 = 분)';

  if (plusMode) {
    const total = hour * 60 + minute + addMin;
    targetH = ((Math.floor(total / 60) - 1) % 12) + 1;
    targetM = total % 60;
    prompt = `지금 시계보다 ${addMin}분 뒤는 몇 시일까?`;
  }

  const answerText = formatKoreanTime(targetH, targetM);
  const distractors = new Set();

  const tryAdd = (dh, dm) => {
    const nh = ((dh - 1 + 12) % 12) + 1;
    const nm = ((dm % 60) + 60) % 60;
    const txt = formatKoreanTime(nh, nm);
    if (txt !== answerText) distractors.add(txt);
  };

  tryAdd(targetH + 1, targetM);
  tryAdd(targetH - 1, targetM);
  tryAdd(targetH, targetM + (diff === 'easy' ? 30 : 5));
  tryAdd(targetH, targetM - (diff === 'easy' ? 30 : 10));
  tryAdd(targetH + 2, targetM === 0 ? 30 : 0);

  const picked = [...distractors].slice(0, 3);
  while (picked.length < 3) {
    tryAdd(targetH + picked.length + 2, targetM);
    const arr = [...distractors];
    if (arr.length > picked.length) picked.push(arr[picked.length]);
    else break;
  }

  const choices = [answerText, ...picked];
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }

  const hintNum = minute === 0 ? 12 : Math.floor(minute / 5);
  const hintText = plusMode
    ? `지금 시계(${formatKoreanTime(hour, minute)})에서 ${addMin}분 뒤를 계산해 봐!`
    : minute % 5 === 0 && minute !== 0
    ? `긴 바늘이 ${hintNum}에 있어요! ${hintNum} × 5 = ${minute}분!`
    : '짧은 바늘(시)과 긴 바늘(분)을 차근차근 읽어보자!';

  return {
    hour,
    minute,
    targetH,
    targetM,
    prompt,
    answerText,
    choices,
    hintText
  };
}
