// 치이카와 반짝 미용실 (5-Station Hair Salon Module)

export const SALON_GUESTS = [
  {
    id: 'chiikawa',
    name: '치이카와',
    emoji: '🐻',
    icon: './icons/pet-1.svg',
    faceColor: '#FFFDF9',
    earOuter: '#FFFDF9',
    earInner: '#FBCFE8',
    outline: '#5B4636',
    cheekColor: '#FDA4AF',
    defaultHair: '#FBBF24',
    shirtColor: '#FBCFE8',
    earStyle: 'bear',
    defaultBlush: '#FDA4AF'
  },
  {
    id: 'hachiware',
    name: '하치와레',
    emoji: '🐱',
    icon: './icons/hachiware.svg',
    faceColor: '#FFFFFF',
    earOuter: '#60A5FA',
    earInner: '#FBCFE8',
    outline: '#334155',
    cheekColor: '#F9A8D4',
    defaultHair: '#60A5FA',
    shirtColor: '#BFDBFE',
    earStyle: 'cat',
    defaultBlush: '#F9A8D4'
  },
  {
    id: 'usagi',
    name: '우사기',
    emoji: '🐰',
    icon: './icons/pet-5.svg',
    faceColor: '#FEF9C3',
    earOuter: '#FEF08A',
    earInner: '#FBCFE8',
    outline: '#5B4636',
    cheekColor: '#FDA4AF',
    defaultHair: '#F59E0B',
    shirtColor: '#FDE68A',
    earStyle: 'bunny',
    defaultBlush: '#FDA4AF'
  },
  {
    id: 'mymelody',
    name: '마이멜로디',
    emoji: '🎀',
    icon: './icons/pet-6.svg',
    faceColor: '#FFFFFF',
    earOuter: '#F472B6',
    earInner: '#FCE7F3',
    outline: '#831843',
    cheekColor: '#F9A8D4',
    defaultHair: '#F472B6',
    shirtColor: '#FCE7F3',
    earStyle: 'melody',
    defaultBlush: '#F9A8D4'
  },
  {
    id: 'princess',
    name: '공주 미미',
    emoji: '👸',
    icon: './icons/pet-4.svg',
    faceColor: '#FFE4D6',
    earOuter: '#FFE4D6',
    earInner: '#FBCFE8',
    outline: '#6B4423',
    cheekColor: '#FDA4AF',
    defaultHair: '#92400E',
    shirtColor: '#DDD6FE',
    earStyle: 'human',
    defaultBlush: '#FDA4AF'
  }
];

export const SALON_GUEST_MAP = Object.fromEntries(SALON_GUESTS.map((g) => [g.id, g]));

export const SALON_DYES = [
  { id: 'blonde', name: '황금빛', hex: '#FBBF24' },
  { id: 'pink', name: '딸기핑크', hex: '#F472B6' },
  { id: 'sky', name: '하늘빛', hex: '#38BDF8' },
  { id: 'purple', name: '보라빛', hex: '#A855F7' },
  { id: 'mint', name: '민트', hex: '#34D399' },
  { id: 'coral', name: '복숭아', hex: '#FB7185' },
  { id: 'brown', name: '초코', hex: '#92400E' },
  { id: 'black', name: '까망', hex: '#1F2937' },
  { id: 'rainbow', name: '무지개', hex: 'rainbow' }
];

export const SALON_BLUSH_COLORS = [
  { id: 'none', name: '없음', hex: 'none' },
  { id: 'peach', name: '살구', hex: '#FDA4AF' },
  { id: 'pink', name: '핑크', hex: '#F472B6' },
  { id: 'apricot', name: '오렌지', hex: '#FDBA74' },
  { id: 'rose', name: '장미', hex: '#FB7185' }
];

export const SALON_SHADOW_COLORS = [
  { id: 'none', name: '없음', hex: 'none' },
  { id: 'pink', name: '핑크', hex: '#F9A8D4' },
  { id: 'sky', name: '하늘', hex: '#93C5FD' },
  { id: 'lavender', name: '보라', hex: '#C4B5FD' },
  { id: 'mint', name: '민트', hex: '#6EE7B7' },
  { id: 'gold', name: '골드', hex: '#FDE047' }
];

export const SALON_LIP_COLORS = [
  { id: 'none', name: '없음', hex: 'none' },
  { id: 'coral', name: '코랄', hex: '#FB7185' },
  { id: 'berry', name: '베리', hex: '#EC4899' },
  { id: 'cherry', name: '체리', hex: '#EF4444' },
  { id: 'orange', name: '오렌지', hex: '#F97316' }
];

export const SALON_STICKERS = ['💖', '⭐', '🌸', '🦋', '🌈', '🩹'];

export const SALON_HEAD_ACCS = [
  { id: 'none', name: '없음', emoji: '🚫' },
  { id: 'ribbon', name: '리본', emoji: '🎀' },
  { id: 'crown', name: '왕관', emoji: '👑' },
  { id: 'flower', name: '꽃화관', emoji: '🌺' },
  { id: 'bunny', name: '토끼띠', emoji: '🐰' },
  { id: 'hat', name: '마법모자', emoji: '🎩' },
  { id: 'star', name: '별핀', emoji: '⭐' }
];

export const SALON_GLASSES = [
  { id: 'none', name: '없음', emoji: '🚫' },
  { id: 'heart', name: '하트', emoji: '🕶️' },
  { id: 'round', name: '동글', emoji: '👓' },
  { id: 'star', name: '별', emoji: '🌟' }
];

export const SALON_OUTFITS = [
  { id: 'none', name: '기본옷', emoji: '👕' },
  { id: 'princess', name: '공주드레스', emoji: '👗' },
  { id: 'cape', name: '마법망토', emoji: '🦸' },
  { id: 'sailor', name: '세일러', emoji: '🎀' },
  { id: 'scarf', name: '무지개스카프', emoji: '🌈' }
];

export const SALON_BACKGROUNDS = [
  { id: 'salon', name: '미용실', top: '#FFF1F2', bottom: '#FFE4E6', motif: '✨' },
  { id: 'sakura', name: '벚꽃정원', top: '#FCE7F3', bottom: '#FBCFE8', motif: '🌸' },
  { id: 'rainbow', name: '무지개구름', top: '#E0F2FE', bottom: '#FEF9C3', motif: '🌈' },
  { id: 'stage', name: '반짝무대', top: '#EDE9FE', bottom: '#DDD6FE', motif: '⭐' },
  { id: 'castle', name: '별빛성', top: '#312E81', bottom: '#6D28D9', motif: '🌟' },
  { id: 'ocean', name: '민트바다', top: '#CCFBF1', bottom: '#BAE6FD', motif: '🫧' }
];

export const SALON_TOOL_CURSORS = {
  shampoo: '🧴',
  shower: '🚿',
  dryer: '💨',
  scissors: '✂️',
  grow: '🧪',
  curl: '🌀',
  straight: '📏',
  dye: '🎨',
  sticker: '💖'
};

export const HEAD_CENTER_X = 170;
export const HEAD_CENTER_Y = 148;
export const HEAD_RX = 64;
export const HEAD_RY = 56;

const RAINBOW_HEXES = ['#FB7185', '#FBBF24', '#34D399', '#38BDF8', '#A78BFA', '#F472B6'];

export function createSalonHair(guest, messy = false) {
  const baseColor = guest?.defaultHair || '#FBBF24';
  const strands = [];

  // 12 back strands giving a lush hair silhouette behind head/shoulders
  for (let i = 0; i < 12; i++) {
    const t = i / 11; // 0..1 left to right
    const rootX = HEAD_CENTER_X + (t - 0.5) * 116;
    const arch = Math.cos((t - 0.5) * Math.PI);
    const rootY = HEAD_CENTER_Y - 38 - arch * 18;
    const spread = (t - 0.5) * 34;
    const randLen = messy ? 0.68 + Math.random() * 0.36 : 0.85;
    strands.push({
      id: `b_${i}`,
      layer: 'back',
      rootX,
      rootY,
      endOffsetX: spread,
      baseLen: 112 + (1 - Math.abs(t - 0.5) * 1.4) * 20,
      length: randLen,
      curl: messy ? (i % 3 === 0 ? 0.7 : 0.25) : 0.15,
      color: baseColor,
      foam: 0,
      wet: 0,
      sway: 0,
      swayVel: 0,
      width: 17
    });
  }

  // 10 front bangs & side locks framing the forehead/cheeks
  for (let i = 0; i < 10; i++) {
    const t = i / 9;
    const isSide = i <= 1 || i >= 8;
    const rootX = HEAD_CENTER_X + (t - 0.5) * 102;
    const arch = Math.cos((t - 0.5) * Math.PI);
    const rootY = HEAD_CENTER_Y - 46 - arch * 13;
    const randLen = messy ? (isSide ? 0.78 : 0.44) + Math.random() * 0.22 : isSide ? 0.86 : 0.5;
    strands.push({
      id: `f_${i}`,
      layer: 'front',
      rootX,
      rootY,
      endOffsetX: (t - 0.5) * (isSide ? 24 : 10),
      baseLen: isSide ? 92 : 48,
      length: randLen,
      curl: messy ? 0.35 : 0.1,
      color: baseColor,
      foam: 0,
      wet: 0,
      sway: 0,
      swayVel: 0,
      width: isSide ? 14 : 12
    });
  }

  return strands;
}

export function createDirtSpots(enabled = true) {
  if (!enabled) return [];
  return [
    { x: HEAD_CENTER_X - 42, y: HEAD_CENTER_Y - 46, emoji: '🍂', cleaned: false },
    { x: HEAD_CENTER_X + 38, y: HEAD_CENTER_Y - 40, emoji: '🍃', cleaned: false },
    { x: HEAD_CENTER_X - 8, y: HEAD_CENTER_Y - 56, emoji: '💫', cleaned: false },
    { x: HEAD_CENTER_X + 18, y: HEAD_CENTER_Y - 52, emoji: '🍂', cleaned: false }
  ];
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function generateSalonMission(guest) {
  const safeGuest = guest || SALON_GUESTS[0];
  const dyeChoices = SALON_DYES.filter((d) => d.hex !== safeGuest.defaultHair);
  const styleRoll = pickRandom(['dye', 'dye', 'curl', 'cut', 'grow']);

  let styleReq;
  if (styleRoll === 'dye') {
    const targetDye = pickRandom(dyeChoices);
    styleReq = {
      id: 'style',
      kind: 'dye',
      target: targetDye.hex,
      label: targetDye.hex === 'rainbow' ? '🌈 무지개 염색!' : `🎨 ${targetDye.name} 염색`
    };
  } else if (styleRoll === 'curl') {
    styleReq = {
      id: 'style',
      kind: 'curl',
      label: '🌀 파마 웨이브'
    };
  } else if (styleRoll === 'cut') {
    styleReq = {
      id: 'style',
      kind: 'cut',
      label: '✂️ 단발로 자르기'
    };
  } else {
    styleReq = {
      id: 'style',
      kind: 'grow',
      label: '🧪 길게 자라나기'
    };
  }

  const accChoices = SALON_HEAD_ACCS.filter((a) => a.id !== 'none');
  const targetAcc = pickRandom(accChoices);

  return {
    guestId: safeGuest.id,
    requirements: [
      { id: 'clean', kind: 'clean', label: '🫧 샴푸·말리기' },
      styleReq,
      {
        id: 'acc',
        kind: 'acc',
        target: targetAcc.id,
        label: `${targetAcc.emoji} ${targetAcc.name} 쓰기`
      }
    ],
    claimed: false
  };
}

export function evaluateSalonMission(state) {
  if (!state || !state.mission || !Array.isArray(state.hair)) {
    return { items: [], allDone: false, doneCount: 0, total: 0 };
  }
  const hair = state.hair;
  const totalHair = Math.max(1, hair.length);
  const avgFoam = hair.reduce((s, h) => s + (h.foam || 0), 0) / totalHair;
  const avgWet = hair.reduce((s, h) => s + (h.wet || 0), 0) / totalHair;
  const avgLen = hair.reduce((s, h) => s + (h.length || 0), 0) / totalHair;
  const allDirtGone = (state.dirtSpots || []).every((d) => d.cleaned);

  const items = state.mission.requirements.map((req) => {
    let done = false;
    if (req.kind === 'clean') {
      done = Boolean(state.shampooTouched && allDirtGone && avgFoam < 0.25 && avgWet < 0.35);
    } else if (req.kind === 'dye') {
      const matched = hair.filter((h) => h.color === req.target).length;
      done = matched / totalHair >= 0.35;
    } else if (req.kind === 'curl') {
      const curled = hair.filter((h) => h.curl >= 1.15).length;
      done = curled / totalHair >= 0.35;
    } else if (req.kind === 'cut') {
      done = avgLen <= 0.62;
    } else if (req.kind === 'grow') {
      done = avgLen >= 0.96;
    } else if (req.kind === 'acc') {
      done = state.headAcc === req.target;
    }
    return { id: req.id, label: req.label, done };
  });

  const doneCount = items.filter((i) => i.done).length;
  return {
    items,
    doneCount,
    total: items.length,
    allDone: items.length > 0 && doneCount === items.length
  };
}

function getStrandStroke(ctx, strand, x1, y1, x2, y2, index) {
  if (strand.color === 'rainbow') {
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    RAINBOW_HEXES.forEach((c, i) => {
      grad.addColorStop(i / (RAINBOW_HEXES.length - 1), c);
    });
    return grad;
  }
  return strand.color || '#FBBF24';
}

function drawSingleStrand(ctx, strand, timeMs, index) {
  const len = Math.max(12, strand.baseLen * strand.length);
  const segments = 6;
  const waveAmp = strand.curl * 8.5;
  const swayPx = strand.sway + Math.sin(timeMs * 0.002 + index * 0.5) * 1.4;

  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const wave = Math.sin(t * Math.PI * (2 + strand.curl * 1.6)) * waveAmp * Math.min(1, t * 1.6);
    const x = strand.rootX + strand.endOffsetX * t + swayPx * t * t + wave;
    const y = strand.rootY + len * t;
    pts.push({ x, y });
  }

  const start = pts[0];
  const end = pts[pts.length - 1];

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft outline for storybook look
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.strokeStyle = 'rgba(71, 45, 30, 0.25)';
  ctx.lineWidth = strand.width + 3;
  ctx.stroke();

  // Main hair stroke
  ctx.strokeStyle = getStrandStroke(ctx, strand, start.x, start.y, end.x, end.y, index);
  ctx.lineWidth = strand.width;
  ctx.stroke();

  // Gloss highlight or wet sheen
  ctx.beginPath();
  ctx.moveTo(start.x - 2, start.y + 4);
  for (let i = 1; i < pts.length - 1; i++) {
    ctx.lineTo(pts[i].x - 2, pts[i].y);
  }
  ctx.strokeStyle = strand.wet > 0.3 ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.28)';
  ctx.lineWidth = Math.max(2, strand.width * 0.24);
  ctx.stroke();

  // Shampoo foam bubbles
  if (strand.foam > 0.2) {
    const count = Math.min(3, Math.ceil(strand.foam * 3));
    for (let b = 0; b < count; b++) {
      const p = pts[Math.min(pts.length - 1, 1 + b * 2)];
      const r = 6 + strand.foam * 4 + (b % 2) * 2;
      ctx.beginPath();
      ctx.arc(p.x + (b % 2 === 0 ? -4 : 5), p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#BAE6FD';
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawBackground(ctx, width, height, state, timeMs) {
  const bgId = state.station === 'photo' ? state.background : state.background || 'salon';
  const bg = SALON_BACKGROUNDS.find((b) => b.id === bgId) || SALON_BACKGROUNDS[0];
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, bg.top);
  grad.addColorStop(1, bg.bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  if (bg.id === 'salon') {
    // Cozy salon mirror arch & bulbs
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.beginPath();
    ctx.roundRect(24, 18, width - 48, height - 34, 34);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#F9A8D4';
    ctx.stroke();

    // Vanity lights along top arch
    for (let i = 0; i < 7; i++) {
      const lx = 58 + i * 37;
      const pulse = 0.65 + 0.35 * Math.sin(timeMs * 0.004 + i * 0.8);
      ctx.beginPath();
      ctx.arc(lx, 28, 5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(254, 240, 138, ${pulse})`;
      ctx.fill();
    }
    ctx.restore();
  } else {
    // Floating themed motifs
    ctx.save();
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const spots = [
      [42, 46], [295, 52], [32, 160], [308, 175], [64, 240], [282, 236]
    ];
    spots.forEach(([sx, sy], i) => {
      const dy = Math.sin(timeMs * 0.002 + i * 1.1) * 5;
      ctx.globalAlpha = bg.id === 'castle' ? 0.85 : 0.65;
      ctx.fillText(bg.motif, sx, sy + dy);
    });
    ctx.restore();
  }
}

function drawOutfit(ctx, guest, outfitId) {
  const cx = HEAD_CENTER_X;
  const topY = HEAD_CENTER_Y + 46;

  ctx.save();
  // Cape behind shoulders
  if (outfitId === 'cape') {
    ctx.beginPath();
    ctx.moveTo(cx - 56, topY + 6);
    ctx.quadraticCurveTo(cx - 88, topY + 60, cx - 76, topY + 95);
    ctx.lineTo(cx + 76, topY + 95);
    ctx.quadraticCurveTo(cx + 88, topY + 60, cx + 56, topY + 6);
    ctx.closePath();
    ctx.fillStyle = '#7C3AED';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#4C1D95';
    ctx.stroke();
  }

  // Shoulders / torso
  ctx.beginPath();
  ctx.moveTo(cx - 58, topY + 92);
  ctx.quadraticCurveTo(cx - 56, topY + 12, cx, topY + 4);
  ctx.quadraticCurveTo(cx + 56, topY + 12, cx + 58, topY + 92);
  ctx.closePath();

  if (outfitId === 'princess') {
    ctx.fillStyle = '#F9A8D4';
  } else if (outfitId === 'sailor') {
    ctx.fillStyle = '#FFFFFF';
  } else {
    ctx.fillStyle = guest.shirtColor || '#FBCFE8';
  }
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = guest.outline;
  ctx.stroke();

  if (outfitId === 'princess') {
    // Puff sleeves & diamond jewel
    ctx.fillStyle = '#FBCFE8';
    ctx.beginPath();
    ctx.arc(cx - 46, topY + 26, 16, 0, Math.PI * 2);
    ctx.arc(cx + 46, topY + 26, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💎', cx, topY + 44);
  } else if (outfitId === 'sailor') {
    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.moveTo(cx - 32, topY + 12);
    ctx.lineTo(cx, topY + 46);
    ctx.lineTo(cx + 32, topY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🎀', cx, topY + 46);
  } else if (outfitId === 'scarf') {
    const scarfGrad = ctx.createLinearGradient(cx - 44, topY, cx + 44, topY + 22);
    RAINBOW_HEXES.forEach((c, i) => scarfGrad.addColorStop(i / (RAINBOW_HEXES.length - 1), c));
    ctx.fillStyle = scarfGrad;
    ctx.beginPath();
    ctx.roundRect(cx - 42, topY + 6, 84, 20, 10);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = guest.outline;
    ctx.stroke();
  }
  ctx.restore();
}

function drawEars(ctx, guest) {
  const cx = HEAD_CENTER_X;
  const cy = HEAD_CENTER_Y;
  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = guest.outline;

  if (guest.earStyle === 'bear') {
    [-44, 44].forEach((dx) => {
      ctx.fillStyle = guest.earOuter;
      ctx.beginPath();
      ctx.arc(cx + dx, cy - 42, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = guest.earInner;
      ctx.beginPath();
      ctx.arc(cx + dx, cy - 42, 9, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (guest.earStyle === 'cat') {
    [-1, 1].forEach((side) => {
      ctx.fillStyle = guest.earOuter;
      ctx.beginPath();
      ctx.moveTo(cx + side * 20, cy - 42);
      ctx.lineTo(cx + side * 52, cy - 72);
      ctx.lineTo(cx + side * 52, cy - 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = guest.earInner;
      ctx.beginPath();
      ctx.moveTo(cx + side * 28, cy - 40);
      ctx.lineTo(cx + side * 46, cy - 58);
      ctx.lineTo(cx + side * 46, cy - 28);
      ctx.closePath();
      ctx.fill();
    });
  } else if (guest.earStyle === 'bunny') {
    [-26, 26].forEach((dx, idx) => {
      ctx.save();
      ctx.translate(cx + dx, cy - 48);
      ctx.rotate(idx === 0 ? -0.14 : 0.14);
      ctx.fillStyle = guest.earOuter;
      ctx.beginPath();
      ctx.ellipse(0, -28, 13, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = guest.earInner;
      ctx.beginPath();
      ctx.ellipse(0, -26, 6, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  } else if (guest.earStyle === 'melody') {
    [-34, 34].forEach((dx, idx) => {
      ctx.save();
      ctx.translate(cx + dx, cy - 44);
      ctx.rotate(idx === 0 ? -0.22 : 0.42);
      ctx.fillStyle = guest.earOuter;
      ctx.beginPath();
      ctx.ellipse(0, -22, 16, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = guest.earInner;
      ctx.beginPath();
      ctx.ellipse(0, -20, 8, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  } else {
    // Human princess ears
    [-60, 60].forEach((dx) => {
      ctx.fillStyle = guest.faceColor;
      ctx.beginPath();
      ctx.arc(cx + dx, cy + 4, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }
  ctx.restore();
}

function drawFace(ctx, guest, state, timeMs) {
  const cx = HEAD_CENTER_X;
  const cy = HEAD_CENTER_Y;

  ctx.save();
  // Head oval
  ctx.fillStyle = guest.faceColor;
  ctx.beginPath();
  ctx.ellipse(cx, cy, HEAD_RX, HEAD_RY, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = guest.outline;
  ctx.stroke();

  // Hachiware cute blue forehead marking
  if (guest.id === 'hachiware') {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, HEAD_RX - 1.5, HEAD_RY - 1.5, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#60A5FA';
    ctx.beginPath();
    ctx.moveTo(cx - 72, cy - 64);
    ctx.lineTo(cx + 72, cy - 64);
    ctx.lineTo(cx + 72, cy - 20);
    ctx.quadraticCurveTo(cx + 24, cy - 12, cx, cy - 34);
    ctx.quadraticCurveTo(cx - 24, cy - 12, cx - 72, cy - 20);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Blush
  const blushHex = state.blush && state.blush !== 'none' ? state.blush : guest.defaultBlush;
  if (blushHex && blushHex !== 'none') {
    ctx.fillStyle = blushHex;
    ctx.globalAlpha = state.blush && state.blush !== 'none' ? 0.62 : 0.35;
    ctx.beginPath();
    ctx.ellipse(cx - 34, cy + 16, 13, 8, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 16, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Eyeshadow
  if (state.eyeshadow && state.eyeshadow !== 'none') {
    ctx.fillStyle = state.eyeshadow;
    ctx.globalAlpha = 0.68;
    ctx.beginPath();
    ctx.ellipse(cx - 24, cy - 7, 13, 6, 0, Math.PI, Math.PI * 2);
    ctx.ellipse(cx + 24, cy - 7, 13, 6, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Eyes (blink cycle + expressions)
  const expr = state.expression || 'happy';
  const blink = timeMs % 3800 > 3660 && expr === 'happy';
  const eyeY = cy + 2;

  ctx.strokeStyle = guest.outline;
  ctx.fillStyle = '#1F2937';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';

  [-24, 24].forEach((dx, idx) => {
    const isWink = state.pose === 'wink' && idx === 1;
    if (expr === 'giggle' || blink || isWink) {
      ctx.beginPath();
      ctx.arc(cx + dx, eyeY + 2, 8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (expr === 'surprised') {
      ctx.beginPath();
      ctx.arc(cx + dx, eyeY, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx + dx - 3, eyeY - 3, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1F2937';
    } else if (expr === 'sparkle' || state.pose === 'heart') {
      ctx.beginPath();
      ctx.ellipse(cx + dx, eyeY, 8.5, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx + dx - 3, eyeY - 3, 3.5, 0, Math.PI * 2);
      ctx.arc(cx + dx + 3, eyeY + 3, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1F2937';
    } else {
      ctx.beginPath();
      ctx.ellipse(cx + dx, eyeY, 7.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx + dx - 2.5, eyeY - 2.5, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1F2937';
    }
  });

  // Mouth + lipstick
  const mouthY = cy + 20;
  if (state.lipstick && state.lipstick !== 'none') {
    ctx.fillStyle = state.lipstick;
    ctx.beginPath();
    ctx.ellipse(cx, mouthY + 3, 12, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(131, 24, 67, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.strokeStyle = guest.outline;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  if (expr === 'surprised') {
    ctx.arc(cx, mouthY + 4, 5.5, 0, Math.PI * 2);
  } else if (expr === 'giggle' || state.pose === 'cheer') {
    ctx.arc(cx, mouthY, 10, 0.1 * Math.PI, 0.9 * Math.PI);
  } else {
    ctx.moveTo(cx - 10, mouthY + 1);
    ctx.quadraticCurveTo(cx - 4, mouthY + 7, cx, mouthY + 2);
    ctx.quadraticCurveTo(cx + 4, mouthY + 7, cx + 10, mouthY + 1);
  }
  ctx.stroke();

  // Face stickers
  if (Array.isArray(state.stickers) && state.stickers.length > 0) {
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    state.stickers.forEach((st) => {
      ctx.fillText(st.emoji, st.x, st.y);
    });
  }

  ctx.restore();
}

function drawGlasses(ctx, glassesId) {
  if (!glassesId || glassesId === 'none') return;
  const cx = HEAD_CENTER_X;
  const eyeY = HEAD_CENTER_Y + 2;
  ctx.save();
  if (glassesId === 'heart') {
    ctx.font = '32px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#EC4899';
    ctx.strokeStyle = '#831843';
    ctx.lineWidth = 2.5;
    ctx.fillText('♥', cx - 24, eyeY + 2);
    ctx.fillText('♥', cx + 24, eyeY + 2);
    ctx.beginPath();
    ctx.moveTo(cx - 10, eyeY);
    ctx.lineTo(cx + 10, eyeY);
    ctx.stroke();
  } else if (glassesId === 'round') {
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3.2;
    ctx.fillStyle = 'rgba(186, 230, 253, 0.3)';
    [-24, 24].forEach((dx) => {
      ctx.beginPath();
      ctx.arc(cx + dx, eyeY, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(cx - 9, eyeY);
    ctx.lineTo(cx + 9, eyeY);
    ctx.stroke();
  } else if (glassesId === 'star') {
    ctx.font = '32px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⭐', cx - 24, eyeY);
    ctx.fillText('⭐', cx + 24, eyeY);
    ctx.strokeStyle = '#CA8A04';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 9, eyeY);
    ctx.lineTo(cx + 9, eyeY);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHeadAccessory(ctx, headAcc) {
  if (!headAcc || headAcc === 'none') return;
  const cx = HEAD_CENTER_X;
  const topY = HEAD_CENTER_Y - 58;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (headAcc === 'crown') {
    ctx.font = '44px sans-serif';
    ctx.fillText('👑', cx, topY - 4);
  } else if (headAcc === 'ribbon') {
    ctx.font = '40px sans-serif';
    ctx.fillText('🎀', cx + 26, topY + 6);
  } else if (headAcc === 'flower') {
    ctx.font = '24px sans-serif';
    ctx.fillText('🌸', cx - 30, topY + 8);
    ctx.fillText('🌺', cx, topY + 2);
    ctx.fillText('🌼', cx + 30, topY + 8);
  } else if (headAcc === 'bunny') {
    ctx.font = '42px sans-serif';
    ctx.fillText('🐰', cx, topY - 8);
  } else if (headAcc === 'hat') {
    ctx.font = '46px sans-serif';
    ctx.fillText('🎩', cx, topY - 10);
  } else if (headAcc === 'star') {
    ctx.font = '30px sans-serif';
    ctx.fillText('⭐', cx - 34, topY + 12);
    ctx.fillText('✨', cx + 34, topY + 12);
  }
  ctx.restore();
}

function drawPoseOverlay(ctx, pose) {
  if (pose === 'heart') {
    ctx.save();
    ctx.font = '28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💖', HEAD_CENTER_X - 78, HEAD_CENTER_Y - 26);
    ctx.fillText('💕', HEAD_CENTER_X + 78, HEAD_CENTER_Y - 20);
    ctx.restore();
  } else if (pose === 'cheer') {
    ctx.save();
    ctx.font = '26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✨', HEAD_CENTER_X - 80, HEAD_CENTER_Y + 6);
    ctx.fillText('✨', HEAD_CENTER_X + 80, HEAD_CENTER_Y + 6);
    ctx.fillText('🎉', HEAD_CENTER_X, 34);
    ctx.restore();
  }
}

export function drawSalonScene(ctx, width, height, state, timeMs = 0, showCursor = true) {
  const guest = SALON_GUEST_MAP[state.guestId] || SALON_GUESTS[0];
  ctx.clearRect(0, 0, width, height);

  drawBackground(ctx, width, height, state, timeMs);
  drawOutfit(ctx, guest, state.outfit);

  // Back hair layer
  (state.hair || []).forEach((strand, idx) => {
    if (strand.layer === 'back') drawSingleStrand(ctx, strand, timeMs, idx);
  });

  // Ears + face
  drawEars(ctx, guest);
  drawFace(ctx, guest, state, timeMs);

  // Front bangs / side locks
  (state.hair || []).forEach((strand, idx) => {
    if (strand.layer === 'front') drawSingleStrand(ctx, strand, timeMs, idx);
  });

  // Messy dirt specks until shampooed off
  if (Array.isArray(state.dirtSpots)) {
    ctx.save();
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    state.dirtSpots.forEach((d) => {
      if (!d.cleaned) ctx.fillText(d.emoji, d.x, d.y);
    });
    ctx.restore();
  }

  drawGlasses(ctx, state.glasses);
  drawHeadAccessory(ctx, state.headAcc);
  if (state.station === 'photo') {
    drawPoseOverlay(ctx, state.pose);
  }

  // Particles
  if (Array.isArray(state.particles)) {
    ctx.save();
    state.particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      if (p.kind === 'bubble') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#7DD3FC';
        ctx.stroke();
      } else if (p.kind === 'drop') {
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 2.5, 6, 0.15, 0, Math.PI * 2);
        ctx.fillStyle = '#38BDF8';
        ctx.fill();
      } else if (p.kind === 'hair') {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.size, p.y + p.size * 0.7);
        ctx.strokeStyle = p.color || '#FBBF24';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.stroke();
      } else if (p.kind === 'wind') {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + 18, p.y - 2);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.stroke();
      } else if (p.kind === 'emoji') {
        ctx.font = `${Math.round(p.size)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.emoji || '✨', p.x, p.y);
      }
    });
    ctx.restore();
  }

  // Active tool cursor when touching/dragging
  if (showCursor && state.pointerDown && state.pointer) {
    const icon = SALON_TOOL_CURSORS[state.tool];
    if (icon) {
      ctx.save();
      ctx.font = '32px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icon, state.pointer.x, state.pointer.y - 10);
      ctx.restore();
    }
  }
}
