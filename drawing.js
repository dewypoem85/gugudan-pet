export const DRAW_COLORS = [
  '#2C3E50', // 검정
  '#EF4444', // 빨강
  '#FF8A4C', // 주황
  '#FACC15', // 노랑
  '#22C55E', // 초록
  '#38BDF8', // 하늘
  '#3B82F6', // 파랑
  '#A855F7', // 보라
  '#EC4899', // 분홍
  '#FDA4AF', // 연분홍
  '#92400E', // 갈색
  '#FFFFFF'  // 하양
];

export const DRAW_MISSIONS = [
  { text: '👑 왕관 쓴 하치와레 그리기!', dan: 2 },
  { text: '🌈 무지개 아래 치이카와 그리기!', dan: 1 },
  { text: '🍎 맛있는 사과와 헬로키티 그리기!', dan: 7 },
  { text: '☁️ 푹신한 구름 위 시나모롤 그리기!', dan: 4 },
  { text: '🍮 달콤한 푸딩과 우사기 그리기!', dan: 5 },
  { text: '🎀 꽃밭에서 노는 마이멜로디 그리기!', dan: 6 },
  { text: '⭐ 반짝이는 별밤의 민트 그리기!', dan: 9 },
  { text: '🦀 바다로 놀러 간 카니 그리기!', dan: 3 }
];

export const DRAW_STAMPS = [
  { id: 'pet1', type: 'img', src: './icons/pet-1.svg', label: '치이카와' },
  { id: 'pet2', type: 'img', src: './icons/hachiware.svg', label: '하치와레' },
  { id: 'pet5', type: 'img', src: './icons/pet-5.svg', label: '우사기' },
  { id: 'star', type: 'emoji', emoji: '⭐', label: '별' },
  { id: 'heart', type: 'emoji', emoji: '💖', label: '하트' },
  { id: 'crown', type: 'emoji', emoji: '👑', label: '왕관' },
  { id: 'flower', type: 'emoji', emoji: '🌸', label: '꽃' }
];

export const GALLERY_VISITORS = [
  { name: '치이카와', icon: './icons/pet-1.svg', cheers: ['우와~ 정말 멋지다! 👏', '색깔이 너무 예뻐! ✨', '최고의 화가야! 🎨'] },
  { name: '하치와레', icon: './icons/hachiware.svg', cheers: ['내가 본 그림 중 최고야! 💙', '이야~ 정말 잘 그렸다! 🌟', '계속 보고 싶어져! 💕'] },
  { name: '우사기', icon: './icons/pet-5.svg', cheers: ['야하~! 대단해! 🎉', '우라~! 반짝반짝해! ✨', '정말 신나는 그림이야! 🍮'] },
  { name: '시나모롤', icon: './icons/pet-4.svg', cheers: ['구름처럼 포근한 그림이야! ☁️', '너무 귀여워서 기분 좋아! 💙', '전시관에 딱 어울려! 🏛️'] },
  { name: '마이멜로디', icon: './icons/pet-6.svg', cheers: ['리본처럼 사랑스러워! 🎀', '예쁘게 칠했구나! 🌸', '친구들한테 자랑하고 싶어! 💖'] }
];

export const COLORING_TEMPLATES = [
  { dan: 1, name: '치이카와' },
  { dan: 2, name: '하치와레' },
  { dan: 3, name: '카니' },
  { dan: 4, name: '시나모롤' },
  { dan: 5, name: '우사기' },
  { dan: 6, name: '마이멜로디' },
  { dan: 7, name: '헬로키티' },
  { dan: 8, name: '피짱즈' },
  { dan: 9, name: '민트' }
];

// Draws crisp black-and-white coloring line art directly onto canvas (for flood-fill & coloring)
export function drawColoringLineArt(ctx, w, h, dan, faintGuide = false) {
  ctx.save();
  ctx.strokeStyle = faintGuide ? '#CBD5E1' : '#2C3E50';
  ctx.lineWidth = faintGuide ? 4 : 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (faintGuide) ctx.setLineDash([10, 8]);

  const cx = w / 2;
  const cy = h * 0.54;
  const s = Math.min(w, h) / 400;

  const circle = (x, y, r, fill = '#FFFFFF') => {
    ctx.beginPath();
    ctx.arc(cx + x * s, cy + y * s, r * s, 0, Math.PI * 2);
    if (!faintGuide && fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.stroke();
  };

  const ellipse = (x, y, rx, ry, rot = 0, fill = '#FFFFFF') => {
    ctx.beginPath();
    ctx.ellipse(cx + x * s, cy + y * s, rx * s, ry * s, rot, 0, Math.PI * 2);
    if (!faintGuide && fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.stroke();
  };

  const faceDetails = (eyeY = -6, mouthY = 26) => {
    circle(-46, eyeY, 13, faintGuide ? null : '#2C3E50');
    circle(46, eyeY, 13, faintGuide ? null : '#2C3E50');
    if (!faintGuide) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx - 50 * s, cy + (eyeY - 4) * s, 4.5 * s, 0, Math.PI * 2);
      ctx.arc(cx + 42 * s, cy + (eyeY - 4) * s, 4.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ellipse(-82, eyeY + 24, 20, 12, 0, '#FFFFFF');
    ellipse(82, eyeY + 24, 20, 12, 0, '#FFFFFF');
    ctx.beginPath();
    ctx.moveTo(cx - 22 * s, cy + mouthY * s);
    ctx.quadraticCurveTo(cx - 11 * s, cy + (mouthY + 14) * s, cx, cy + mouthY * s);
    ctx.quadraticCurveTo(cx + 11 * s, cy + (mouthY + 14) * s, cx + 22 * s, cy + mouthY * s);
    ctx.stroke();
  };

  if (dan === 1) {
    circle(-86, -86, 36);
    circle(86, -86, 36);
    ellipse(0, 0, 126, 112);
    faceDetails(-8, 24);
  } else if (dan === 2) {
    ctx.beginPath();
    ctx.moveTo(cx - 108 * s, cy - 42 * s);
    ctx.lineTo(cx - 118 * s, cy - 135 * s);
    ctx.lineTo(cx - 32 * s, cy - 92 * s);
    ctx.closePath();
    if (!faintGuide) { ctx.fillStyle = '#FFFFFF'; ctx.fill(); }
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 108 * s, cy - 42 * s);
    ctx.lineTo(cx + 118 * s, cy - 135 * s);
    ctx.lineTo(cx + 32 * s, cy - 92 * s);
    ctx.closePath();
    if (!faintGuide) { ctx.fillStyle = '#FFFFFF'; ctx.fill(); }
    ctx.stroke();

    ellipse(0, 0, 126, 112);
    ctx.beginPath();
    ctx.moveTo(cx - 116 * s, cy - 34 * s);
    ctx.quadraticCurveTo(cx - 46 * s, cy - 48 * s, cx, cy - 16 * s);
    ctx.quadraticCurveTo(cx + 46 * s, cy - 48 * s, cx + 116 * s, cy - 34 * s);
    ctx.stroke();
    faceDetails(8, 36);
  } else if (dan === 3) {
    circle(-74, -124, 30);
    circle(74, -124, 30);
    ellipse(0, 4, 124, 108);
    ellipse(0, 14, 96, 84);
    faceDetails(4, 34);
  } else if (dan === 4) {
    ellipse(-126, 26, 40, 74, 0.3);
    ellipse(126, 26, 40, 74, -0.3);
    ellipse(0, 0, 112, 96);
    faceDetails(-4, 24);
  } else if (dan === 5) {
    ellipse(-46, -110, 28, 66);
    ellipse(46, -110, 28, 66);
    ellipse(0, 16, 120, 102);
    faceDetails(8, 38);
  } else if (dan === 6) {
    ellipse(-54, -104, 30, 62, -0.18);
    ellipse(58, -98, 30, 60, 0.28);
    ellipse(0, 14, 124, 104);
    ellipse(0, 26, 88, 74);
    circle(72, -46, 22);
    faceDetails(18, 48);
  } else if (dan === 7) {
    ctx.beginPath();
    ctx.moveTo(cx - 104 * s, cy - 42 * s);
    ctx.lineTo(cx - 108 * s, cy - 126 * s);
    ctx.lineTo(cx - 34 * s, cy - 84 * s);
    ctx.closePath();
    if (!faintGuide) { ctx.fillStyle = '#FFFFFF'; ctx.fill(); }
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 104 * s, cy - 42 * s);
    ctx.lineTo(cx + 108 * s, cy - 126 * s);
    ctx.lineTo(cx + 34 * s, cy - 84 * s);
    ctx.closePath();
    if (!faintGuide) { ctx.fillStyle = '#FFFFFF'; ctx.fill(); }
    ctx.stroke();

    ellipse(0, 8, 122, 102);
    circle(64, -76, 22);
    circle(98, -54, 20);
    circle(81, -65, 12);
    faceDetails(8, 38);
    ctx.beginPath();
    ctx.moveTo(cx - 140 * s, cy - 2 * s); ctx.lineTo(cx - 98 * s, cy + 4 * s);
    ctx.moveTo(cx - 144 * s, cy + 22 * s); ctx.lineTo(cx - 98 * s, cy + 22 * s);
    ctx.moveTo(cx + 98 * s, cy + 4 * s); ctx.lineTo(cx + 140 * s, cy - 2 * s);
    ctx.moveTo(cx + 98 * s, cy + 22 * s); ctx.lineTo(cx + 144 * s, cy + 22 * s);
    ctx.stroke();
  } else if (dan === 8) {
    ellipse(0, 12, 120, 108);
    ctx.beginPath();
    ctx.moveTo(cx - 10 * s, cy - 94 * s);
    ctx.quadraticCurveTo(cx, cy - 134 * s, cx + 16 * s, cy - 94 * s);
    ctx.stroke();
    circle(-46, -4, 15, faintGuide ? null : '#2C3E50');
    circle(46, -4, 15, faintGuide ? null : '#2C3E50');
    ellipse(-82, 24, 18, 11);
    ellipse(82, 24, 18, 11);
    ctx.beginPath();
    ctx.moveTo(cx - 22 * s, cy + 22 * s);
    ctx.lineTo(cx + 22 * s, cy + 22 * s);
    ctx.lineTo(cx, cy + 50 * s);
    ctx.closePath();
    if (!faintGuide) { ctx.fillStyle = '#FFFFFF'; ctx.fill(); }
    ctx.stroke();
  } else {
    circle(-84, -84, 34);
    circle(84, -84, 34);
    ellipse(0, 6, 122, 106);
    ellipse(0, 38, 50, 34);
    circle(64, -66, 20);
    faceDetails(-4, 36);
  }

  ctx.restore();
}

export function fillBackground(ctx, w, h, bgType) {
  ctx.save();
  if (bgType === 'sky') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#BAE6FD');
    grad.addColorStop(1, '#F0F9FF');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (bgType === 'meadow') {
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(0, 0, w, h * 0.65);
    ctx.fillStyle = '#BBF7D0';
    ctx.fillRect(0, h * 0.65, w, h * 0.35);
  } else if (bgType === 'night') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#1E1B4B');
    grad.addColorStop(1, '#312E81');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FEF08A';
    [[60, 50], [180, 90], [320, 40], [480, 75], [560, 120], [110, 150]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

function hexToRgba(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
}

export function floodFillCanvas(ctx, startX, startY, fillHex) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  if (sx < 0 || sy < 0 || sx >= w || sy >= h) return false;

  const img = ctx.getImageData(0, 0, w, h);
  const data = img.data;
  const baseIdx = (sy * w + sx) * 4;
  const sr = data[baseIdx];
  const sg = data[baseIdx + 1];
  const sb = data[baseIdx + 2];

  if (sr < 80 && sg < 85 && sb < 100) return false;

  const [fr, fg, fb, fa] = hexToRgba(fillHex);
  if (Math.abs(sr - fr) < 12 && Math.abs(sg - fg) < 12 && Math.abs(sb - fb) < 12) {
    return false;
  }

  const tol = 42;
  const visited = new Uint8Array(w * h);
  const stack = [sx, sy];

  while (stack.length > 0) {
    const y = stack.pop();
    const x = stack.pop();
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const p = y * w + x;
    if (visited[p]) continue;
    const idx = p * 4;
    if (
      Math.abs(data[idx] - sr) > tol ||
      Math.abs(data[idx + 1] - sg) > tol ||
      Math.abs(data[idx + 2] - sb) > tol
    ) {
      continue;
    }
    visited[p] = 1;
    data[idx] = fr;
    data[idx + 1] = fg;
    data[idx + 2] = fb;
    data[idx + 3] = fa;

    stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
  }

  ctx.putImageData(img, 0, 0);
  return true;
}
