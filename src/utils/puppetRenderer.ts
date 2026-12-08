import {
  HeadShapeId,
  PuppetConfig,
  StageBackdropId,
  THEME_CONFIGS,
} from '../types/puppet';

export interface PuppetAnimState {
  x: number;
  y: number;
  scale: number;
  tilt: number; // radians
  mouthOpen: number; // 0..1
  lookX: number; // -1..1
  lookY: number; // -1..1
  blink: number; // 0..1 (1 = closed)
  squish: number; // 0..1 bounce impulse
  tentacleWiggle: number; // 0..1 impulse
  wingFlap: number; // 0..1 impulse
  time: number; // seconds
}

function traceHeadPath(ctx: CanvasRenderingContext2D, shape: HeadShapeId) {
  ctx.beginPath();
  if (shape === 'sock-classic') {
    // Classic curved sock-puppet head facing left
    ctx.moveTo(-102, 4);
    ctx.bezierCurveTo(-112, -32, -72, -52, -32, -50);
    ctx.bezierCurveTo(6, -50, 26, -86, 68, -82);
    ctx.bezierCurveTo(108, -78, 122, -38, 114, 10);
    ctx.bezierCurveTo(106, 54, 72, 74, 24, 66);
    ctx.bezierCurveTo(-24, 58, -56, 48, -86, 34);
    ctx.bezierCurveTo(-102, 26, -100, 14, -102, 4);
    ctx.closePath();
  } else if (shape === 'sock-long') {
    // Long elongated banana-curved sock puppet
    ctx.moveTo(-124, 16);
    ctx.bezierCurveTo(-132, -16, -92, -36, -42, -34);
    ctx.bezierCurveTo(10, -32, 36, -84, 80, -82);
    ctx.bezierCurveTo(114, -80, 124, -44, 110, -8);
    ctx.bezierCurveTo(96, 28, 54, 58, -14, 54);
    ctx.bezierCurveTo(-68, 52, -118, 42, -124, 16);
    ctx.closePath();
  } else {
    // Tall boot/sock puppet with wider vertical neck base
    ctx.moveTo(-98, 2);
    ctx.bezierCurveTo(-106, -34, -64, -50, -24, -48);
    ctx.bezierCurveTo(16, -46, 36, -86, 78, -82);
    ctx.bezierCurveTo(116, -78, 122, -26, 116, 42);
    ctx.bezierCurveTo(114, 72, 92, 86, 44, 84);
    ctx.bezierCurveTo(-6, 82, -54, 62, -84, 38);
    ctx.bezierCurveTo(-96, 28, -96, 14, -98, 2);
    ctx.closePath();
  }
}

function getMouthAnchor(shape: HeadShapeId): { x: number; y: number; angle: number } {
  if (shape === 'sock-long') return { x: -74, y: 20, angle: -0.08 };
  if (shape === 'sock-boot') return { x: -56, y: 18, angle: -0.05 };
  return { x: -62, y: 18, angle: -0.06 };
}

function getEyeAnchors(shape: HeadShapeId): [
  { x: number; y: number; r: number },
  { x: number; y: number; r: number }
] {
  if (shape === 'sock-long') {
    return [
      { x: 16, y: -38, r: 21 },
      { x: -24, y: -32, r: 17 },
    ];
  }
  if (shape === 'sock-boot') {
    return [
      { x: 24, y: -42, r: 22 },
      { x: -18, y: -38, r: 18 },
    ];
  }
  return [
    { x: 18, y: -40, r: 22 },
    { x: -24, y: -36, r: 18 },
  ];
}

function drawPattern(
  ctx: CanvasRenderingContext2D,
  config: PuppetConfig
) {
  if (config.pattern === 'none') return;

  ctx.save();
  traceHeadPath(ctx, config.headShape);
  ctx.clip();

  if (config.pattern === 'spots') {
    ctx.fillStyle = config.accentColor;
    ctx.globalAlpha = 0.62;
    const spots = [
      { x: 76, y: -58, rx: 22, ry: 16, rot: 0.3 },
      { x: 96, y: 18, rx: 26, ry: 20, rot: -0.2 },
      { x: 38, y: 42, rx: 16, ry: 12, rot: 0.5 },
      { x: -62, y: -34, rx: 14, ry: 10, rot: -0.3 },
      { x: 52, y: -12, rx: 12, ry: 10, rot: 0.1 },
    ];
    for (const s of spots) {
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, s.rx, s.ry, s.rot, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (config.pattern === 'stripes') {
    ctx.strokeStyle = config.accentColor;
    ctx.globalAlpha = 0.58;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    for (let x = -70; x <= 125; x += 34) {
      ctx.beginPath();
      ctx.moveTo(x, -100);
      ctx.quadraticCurveTo(x + 18, 0, x - 8, 105);
      ctx.stroke();
    }
  } else if (config.pattern === 'stitched') {
    ctx.strokeStyle = config.accentColor;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.82;
    // Main curved patch seam
    ctx.beginPath();
    ctx.moveTo(-40, -68);
    ctx.quadraticCurveTo(22, -6, 98, 32);
    ctx.stroke();

    // Cross-stitches along the seam
    const pts = [
      { x: -12, y: -42, a: 0.65 },
      { x: 14, y: -18, a: 0.6 },
      { x: 42, y: 4, a: 0.5 },
      { x: 70, y: 20, a: 0.45 },
    ];
    for (const p of pts) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 8);
      ctx.stroke();
      ctx.restore();
    }

    // Secondary forehead seam
    ctx.beginPath();
    ctx.moveTo(48, -88);
    ctx.quadraticCurveTo(64, -44, 118, -32);
    ctx.stroke();
  }

  ctx.restore();
}

function drawWings(
  ctx: CanvasRenderingContext2D,
  config: PuppetConfig,
  anim: PuppetAnimState
) {
  const flap = Math.sin(anim.time * 3.5) * 0.14 + Math.sin(anim.wingFlap * Math.PI * 4) * 0.65 * anim.wingFlap;
  const isHorror = config.theme === 'horror';

  ctx.save();
  ctx.translate(72, -16);
  ctx.rotate(-0.2 + flap);

  ctx.fillStyle = isHorror ? '#2B1B24' : config.theme === 'cute' ? '#FFF1F6' : '#F8FAFC';
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';

  ctx.beginPath();
  if (isHorror) {
    // Bat wing
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(46, -64, 96, -42);
    ctx.quadraticCurveTo(72, -14, 86, 12);
    ctx.quadraticCurveTo(54, 4, 52, 28);
    ctx.quadraticCurveTo(28, 14, 0, 26);
    ctx.closePath();
  } else {
    // Feathered wing
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(24, -56, 84, -62, 96, -24);
    ctx.bezierCurveTo(86, -8, 66, 2, 74, 12);
    ctx.bezierCurveTo(56, 22, 42, 16, 48, 28);
    ctx.bezierCurveTo(24, 34, 8, 24, 0, 18);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();

  // Inner feather/bone detail
  ctx.beginPath();
  ctx.strokeStyle = isHorror ? '#7F1D1D' : config.accentColor;
  ctx.lineWidth = 2;
  ctx.moveTo(14, 2);
  ctx.quadraticCurveTo(46, -26, 72, -20);
  ctx.stroke();

  ctx.restore();
}

function drawTentacles(
  ctx: CanvasRenderingContext2D,
  config: PuppetConfig,
  anim: PuppetAnimState
) {
  const wiggleAmp = 1 + anim.tentacleWiggle * 2.4;
  const freq = 3.2 + anim.tentacleWiggle * 7;

  const origins = [
    { x: -18, y: 50, len: 54, baseAng: 1.95 },
    { x: 16, y: 56, len: 64, baseAng: 1.55 },
    { x: 52, y: 60, len: 58, baseAng: 1.2 },
    { x: 84, y: 50, len: 50, baseAng: 0.85 },
  ];

  for (let i = 0; i < origins.length; i++) {
    const o = origins[i];
    const wave = Math.sin(anim.time * freq + i * 1.4) * 0.32 * wiggleAmp;
    const wave2 = Math.cos(anim.time * (freq * 1.2) + i) * 16 * wiggleAmp;

    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(o.baseAng + wave);

    ctx.fillStyle = config.baseColor;
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.quadraticCurveTo(-4 + wave2 * 0.4, o.len * 0.55, 2 + wave2, o.len);
    ctx.quadraticCurveTo(10 + wave2 * 0.4, o.len * 0.55, 9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Little suction cups
    ctx.fillStyle = config.accentColor;
    for (let s = 14; s < o.len - 8; s += 13) {
      const t = s / o.len;
      ctx.beginPath();
      ctx.arc(wave2 * t * 0.65, s, 3.2 * (1 - t * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

function drawFurCollar(ctx: CanvasRenderingContext2D, config: PuppetConfig) {
  ctx.save();
  ctx.fillStyle = config.theme === 'horror' ? '#D6CFC7' : '#FFFDF9';
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';

  // Fluff behind/around neck curve
  ctx.beginPath();
  const puffs = [
    { x: 82, y: -74, r: 20 },
    { x: 106, y: -56, r: 22 },
    { x: 120, y: -26, r: 24 },
    { x: 122, y: 10, r: 24 },
    { x: 112, y: 44, r: 23 },
    { x: 88, y: 68, r: 22 },
    { x: 54, y: 76, r: 20 },
    { x: 20, y: 74, r: 18 },
  ];
  ctx.moveTo(puffs[0].x, puffs[0].y);
  for (let i = 0; i < puffs.length; i++) {
    const p = puffs[i];
    ctx.arc(p.x, p.y, p.r, -Math.PI * 0.6, Math.PI * 0.8);
  }
  ctx.closePath();
  // Clean single-silhouette overlapping puffs
  ctx.beginPath();
  for (const p of puffs) {
    ctx.moveTo(p.x + p.r, p.y);
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.stroke();

  // Soft interior highlight
  ctx.fillStyle = config.theme === 'horror' ? '#A89F96' : '#FCE7F3';
  ctx.globalAlpha = 0.35;
  for (const p of puffs) {
    ctx.beginPath();
    ctx.arc(p.x - 3, p.y - 3, p.r * 0.62, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawEars(ctx: CanvasRenderingContext2D, config: PuppetConfig) {
  ctx.save();
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';

  const earData = [
    { x: 34, y: -64, rot: -0.35, scale: 0.88 },
    { x: 74, y: -74, rot: 0.18, scale: 1.0 },
  ];

  for (const e of earData) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(e.rot);
    ctx.scale(e.scale, e.scale);

    // Outer ear
    ctx.fillStyle = config.baseColor;
    ctx.beginPath();
    ctx.moveTo(-16, 8);
    ctx.quadraticCurveTo(-8, -46, 8, -48);
    ctx.quadraticCurveTo(22, -36, 18, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner ear
    ctx.fillStyle = config.accentColor;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(-7, 4);
    ctx.quadraticCurveTo(-2, -28, 7, -30);
    ctx.quadraticCurveTo(13, -20, 10, 4);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
  ctx.restore();
}

function drawEyes(
  ctx: CanvasRenderingContext2D,
  config: PuppetConfig,
  anim: PuppetAnimState
) {
  const anchors = getEyeAnchors(config.headShape);
  const lookOffsetX = config.movingEyes ? anim.lookX * 6.5 : 0;
  const lookOffsetY = config.movingEyes ? anim.lookY * 5.0 : 0;
  const openScaleY = Math.max(0.08, 1 - anim.blink * 0.92);

  for (let i = 0; i < 2; i++) {
    const eye = anchors[i];
    ctx.save();
    ctx.translate(eye.x, eye.y);
    ctx.scale(1, openScaleY);

    const r = eye.r;

    if (config.eyeStyle === 'spiral') {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Spiral swirl
      ctx.save();
      ctx.translate(lookOffsetX * 0.55, lookOffsetY * 0.55);
      ctx.rotate(anim.time * (config.movingEyes ? 2.4 : 0.8));
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 5.2; a += 0.22) {
        const sr = (a / (Math.PI * 5.2)) * (r * 0.78);
        const sx = Math.cos(a) * sr;
        const sy = Math.sin(a) * sr;
        if (a === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.restore();
    } else if (config.eyeStyle === 'slit') {
      // Reptile/cat eye with vertical slit
      ctx.fillStyle = config.theme === 'horror' ? '#FEF08A' : '#FFFFFF';
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.82, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#18181B';
      ctx.beginPath();
      ctx.ellipse(lookOffsetX, lookOffsetY, r * 0.22, r * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(lookOffsetX - 2, lookOffsetY - 4, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (config.eyeStyle === 'button') {
      // Craft button eye
      ctx.fillStyle = config.theme === 'cute' ? '#27272A' : '#18181B';
      ctx.strokeStyle = '#09090B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner button rim
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();

      // Button thread X / holes
      const bx = lookOffsetX * 0.45;
      const by = lookOffsetY * 0.45;
      ctx.strokeStyle = config.theme === 'horror' ? '#EF4444' : '#F8FAFC';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 6, by - 6);
      ctx.lineTo(bx + 6, by + 6);
      ctx.moveTo(bx + 6, by - 6);
      ctx.lineTo(bx - 6, by + 6);
      ctx.stroke();
    } else if (config.eyeStyle === 'x-stitch') {
      // Bandage / X-stitch eye
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(lookOffsetX * 0.5, lookOffsetY * 0.5);
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      const xr = r * 0.52;
      ctx.beginPath();
      ctx.moveTo(-xr, -xr);
      ctx.lineTo(xr, xr);
      ctx.moveTo(xr, -xr);
      ctx.lineTo(-xr, xr);
      ctx.stroke();
      ctx.restore();
    } else {
      // Triangle eye
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.98, r * 0.82);
      ctx.lineTo(-r * 0.98, r * 0.82);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#18181B';
      ctx.beginPath();
      ctx.arc(lookOffsetX * 0.65, 4 + lookOffsetY * 0.55, r * 0.34, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(lookOffsetX * 0.65 - 2.5, 1 + lookOffsetY * 0.55, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

function drawMouth(
  ctx: CanvasRenderingContext2D,
  config: PuppetConfig,
  anim: PuppetAnimState
) {
  const anchor = getMouthAnchor(config.headShape);
  const open = Math.min(1, Math.max(0, anim.mouthOpen));

  ctx.save();
  ctx.translate(anchor.x, anchor.y);
  ctx.rotate(anchor.angle);

  if (config.fourJawed) {
    // FOUR-JAWED SPECIAL: 4 opening petals / mandibles!
    const spread = open * 26;
    const jawSize = 24;

    // Inner throat cavity
    if (open > 0.04) {
      ctx.fillStyle = config.theme === 'horror' ? '#2A080C' : '#581C2F';
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12 + spread * 0.72, 10 + spread * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner radial glow / tongue core
      ctx.fillStyle = config.theme === 'horror' ? '#991B1B' : '#FB7185';
      ctx.beginPath();
      ctx.arc(0, 0, 4 + open * 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4 articulated triangular mandible petals (Top, Right, Bottom, Left)
    const dirs = [
      { dx: 0, dy: -1, rot: 0 },
      { dx: 1, dy: 0, rot: Math.PI / 2 },
      { dx: 0, dy: 1, rot: Math.PI },
      { dx: -1, dy: 0, rot: -Math.PI / 2 },
    ];

    for (const d of dirs) {
      ctx.save();
      ctx.translate(d.dx * spread * 0.72, d.dy * spread * 0.72);
      ctx.rotate(d.rot);

      ctx.fillStyle = config.baseColor;
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 2.8;
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(-jawSize * 0.72, -jawSize * 0.68);
      ctx.lineTo(jawSize * 0.72, -jawSize * 0.68);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Little teeth along mandible tip when open
      if (open > 0.14) {
        ctx.fillStyle = '#FFFDF7';
        ctx.beginPath();
        ctx.moveTo(-7, -3);
        ctx.lineTo(-3, 4);
        ctx.lineTo(0, -1);
        ctx.lineTo(3, 4);
        ctx.lineTo(7, -3);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }

    ctx.restore();
    return;
  }

  // Standard Mouths: zigzag, smile, idk
  const jawDrop = open * 24;

  if (config.mouthStyle === 'zigzag') {
    if (open > 0.04) {
      ctx.fillStyle = '#3F0E1E';
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-28, -2);
      ctx.lineTo(28, -2);
      ctx.lineTo(22, 6 + jawDrop);
      ctx.lineTo(-22, 6 + jawDrop);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Upper zigzag lip
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.lineTo(-18, -7);
    ctx.lineTo(-8, 3);
    ctx.lineTo(2, -7);
    ctx.lineTo(12, 3);
    ctx.lineTo(22, -6);
    ctx.lineTo(28, 0);
    ctx.stroke();

    // Lower jaw zigzag when talking
    if (open > 0.05) {
      ctx.beginPath();
      ctx.moveTo(-24, 2 + jawDrop * 0.85);
      ctx.lineTo(-12, 8 + jawDrop);
      ctx.lineTo(0, 1 + jawDrop * 0.85);
      ctx.lineTo(12, 8 + jawDrop);
      ctx.lineTo(24, 2 + jawDrop * 0.85);
      ctx.stroke();
    }
  } else if (config.mouthStyle === 'smile') {
    if (open > 0.04) {
      ctx.fillStyle = '#4C0D19';
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-28, -2);
      ctx.quadraticCurveTo(0, 6, 28, -2);
      ctx.quadraticCurveTo(18, 14 + jawDrop * 1.15, 0, 14 + jawDrop * 1.15);
      ctx.quadraticCurveTo(-18, 14 + jawDrop * 1.15, -28, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tongue
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.ellipse(0, 8 + jawDrop * 0.65, 11, 5 + jawDrop * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-26, -3);
      ctx.quadraticCurveTo(0, 12, 26, -4);
      ctx.stroke();
    }
  } else {
    // "idk" tilted wavy smirk
    if (open > 0.04) {
      ctx.fillStyle = '#3B0F1A';
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 4 + jawDrop * 0.45, 22, 4 + jawDrop * 0.55, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = '#18181B';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-24, 5);
    ctx.bezierCurveTo(-10, -7, 8, 9, 25, -6);
    ctx.stroke();
  }

  ctx.restore();
}

function drawNose(ctx: CanvasRenderingContext2D, config: PuppetConfig) {
  const x = config.headShape === 'sock-long' ? -102 : -84;
  const y = -12;
  ctx.save();
  ctx.fillStyle = config.accentColor;
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y, 13, 11, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Felt highlight
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.arc(x - 4, y - 4, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawScars(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.strokeStyle = '#7F1D1D';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';

  // Cheek scar
  ctx.beginPath();
  ctx.moveTo(-2, -4);
  ctx.quadraticCurveTo(18, 12, 38, 18);
  ctx.stroke();

  const ticks = [
    { x: 6, y: 2, a: -1.0 },
    { x: 18, y: 10, a: -1.1 },
    { x: 30, y: 15, a: -1.2 },
  ];
  for (const t of ticks) {
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate(t.a);
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(5, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Brow scar
  ctx.beginPath();
  ctx.moveTo(-36, -64);
  ctx.lineTo(-16, -48);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-30, -52);
  ctx.lineTo(-22, -60);
  ctx.stroke();
  ctx.restore();
}

function drawPiercings(ctx: CanvasRenderingContext2D, config: PuppetConfig) {
  ctx.save();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 3;

  // Snout hoop ring
  const sx = config.headShape === 'sock-long' ? -114 : -92;
  ctx.beginPath();
  ctx.arc(sx, 14, 7.5, 0.3, Math.PI * 1.9);
  ctx.stroke();
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Brow studs
  ctx.fillStyle = '#CBD5E1';
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 1.8;
  for (const p of [
    { x: 12, y: -65 },
    { x: 24, y: -62 },
  ]) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Side cheek/ear double ring
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(82, -52, 8, -0.8, Math.PI * 1.2);
  ctx.stroke();

  ctx.restore();
}

export function drawPuppet(
  ctx: CanvasRenderingContext2D,
  config: PuppetConfig,
  anim: PuppetAnimState
) {
  ctx.save();
  ctx.translate(anim.x, anim.y);
  ctx.rotate(anim.tilt);

  const sx = anim.scale * (1 + anim.squish * 0.14);
  const sy = anim.scale * (1 - anim.squish * 0.12);
  ctx.scale(sx, sy);

  // Subtle floor shadow under puppet
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.beginPath();
  ctx.ellipse(10, 96, 78, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Back layers: Wings & Tentacles
  if (config.accessories.includes('wings')) {
    drawWings(ctx, config, anim);
  }
  if (config.accessories.includes('tentacles')) {
    drawTentacles(ctx, config, anim);
  }

  // Fur collar behind/around neck
  if (config.accessories.includes('fur')) {
    drawFurCollar(ctx, config);
  }

  // Ears behind/on top of head
  if (config.accessories.includes('ears')) {
    drawEars(ctx, config);
  }

  // Main sock-puppet body
  ctx.save();
  traceHeadPath(ctx, config.headShape);
  ctx.fillStyle = config.baseColor;
  ctx.fill();

  // Tactile felt shading inside body
  ctx.save();
  traceHeadPath(ctx, config.headShape);
  ctx.clip();
  const grad = ctx.createRadialGradient(-20, -30, 15, 20, 10, 145);
  grad.addColorStop(0, 'rgba(255,255,255,0.22)');
  grad.addColorStop(0.7, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = grad;
  ctx.fillRect(-160, -140, 320, 280);
  ctx.restore();

  // Pattern layer
  drawPattern(ctx, config);

  // Outer crisp hand-inked outline
  traceHeadPath(ctx, config.headShape);
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();

  // Face details
  if (config.accessories.includes('scars')) {
    drawScars(ctx);
  }
  drawMouth(ctx, config, anim);
  if (config.accessories.includes('nose')) {
    drawNose(ctx, config);
  }
  drawEyes(ctx, config, anim);
  if (config.accessories.includes('piercings')) {
    drawPiercings(ctx, config);
  }

  ctx.restore();
}

export function drawStageBackdrop(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  backdropId: StageBackdropId,
  customImage: HTMLImageElement | null,
  themeId: PuppetConfig['theme'],
  curtainOpenRatio = 1 // 1 = open curtains framing edges, 0 = closed
) {
  const theme = THEME_CONFIGS[themeId];
  ctx.save();

  // 1. Background image or procedural stage
  if (backdropId === 'custom' && customImage && customImage.complete && customImage.naturalWidth > 0) {
    // Cover-fit image
    const imgRatio = customImage.naturalWidth / customImage.naturalHeight;
    const canvasRatio = width / height;
    let drawW = width;
    let drawH = height;
    let offsetX = 0;
    let offsetY = 0;
    if (imgRatio > canvasRatio) {
      drawW = height * imgRatio;
      offsetX = -(drawW - width) / 2;
    } else {
      drawH = width / imgRatio;
      offsetY = -(drawH - height) / 2;
    }
    ctx.drawImage(customImage, offsetX, offsetY, drawW, drawH);
    // Slight warm stage vignette so puppet pops
    const vig = ctx.createRadialGradient(width / 2, height / 2, width * 0.2, width / 2, height / 2, width * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.38)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  } else if (backdropId === 'pastel-toybox') {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#FDF2F8');
    grad.addColorStop(0.65, '#FCE7F3');
    grad.addColorStop(1, '#FBCFE8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Bunting triangles along top
    const colors = ['#F472B6', '#FBBF24', '#60A5FA', '#34D399', '#A78BFA'];
    for (let x = 30, idx = 0; x < width - 30; x += 56, idx++) {
      ctx.fillStyle = colors[idx % colors.length];
      ctx.beginPath();
      ctx.moveTo(x, 22);
      ctx.lineTo(x + 42, 22);
      ctx.lineTo(x + 21, 58);
      ctx.closePath();
      ctx.fill();
    }

    // Soft clouds
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const c of [
      { x: width * 0.24, y: height * 0.3, s: 1 },
      { x: width * 0.75, y: height * 0.25, s: 0.85 },
    ]) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, 28 * c.s, 0, Math.PI * 2);
      ctx.arc(c.x + 26 * c.s, c.y - 8 * c.s, 32 * c.s, 0, Math.PI * 2);
      ctx.arc(c.x + 54 * c.s, c.y, 24 * c.s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (backdropId === 'haunted-attic') {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#0F0B10');
    grad.addColorStop(0.6, '#1D141C');
    grad.addColorStop(1, '#2D1B22');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Eerie moon window
    ctx.fillStyle = '#FEF3C7';
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.36, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Cobweb corners
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.5;
    for (let r = 24; r <= 120; r += 24) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(width, 0, r, Math.PI * 0.5, Math.PI);
      ctx.stroke();
    }
  } else if (backdropId === 'felt-studio') {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#E0F2FE');
    grad.addColorStop(0.65, '#BAE6FD');
    grad.addColorStop(1, '#DCFCE7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Sunburst hill
    ctx.fillStyle = '#86EFAC';
    ctx.beginPath();
    ctx.ellipse(width * 0.5, height * 0.92, width * 0.7, height * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Classic theater spotlight backdrop
    const grad = ctx.createRadialGradient(
      width / 2,
      height * 0.42,
      30,
      width / 2,
      height * 0.5,
      width * 0.65
    );
    grad.addColorStop(0, theme.stageSky);
    grad.addColorStop(1, '#1E1B24');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // 2. Wooden Puppet Stage Ledge at bottom
  const ledgeY = height * 0.8;
  ctx.fillStyle = themeId === 'cute' ? '#F472B6' : themeId === 'horror' ? '#271717' : '#78350F';
  ctx.fillRect(0, ledgeY, width, height - ledgeY);
  ctx.fillStyle = themeId === 'cute' ? '#FBCFE8' : themeId === 'horror' ? '#451A1A' : '#92400E';
  ctx.fillRect(0, ledgeY, width, 12);
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, ledgeY);
  ctx.lineTo(width, ledgeY);
  ctx.stroke();

  // 3. Framing Theater Curtains (left, right, and top valance)
  const curtainW = (width * 0.14) + (1 - curtainOpenRatio) * (width * 0.36);
  const curtainPrimary =
    themeId === 'cute' ? '#DB2777' : themeId === 'horror' ? '#7F1D1D' : '#B91C1C';
  const curtainShadow =
    themeId === 'cute' ? '#9D174D' : themeId === 'horror' ? '#450A0A' : '#7F1D1D';

  // Left & Right curtains with vertical folds
  for (const side of ['left', 'right'] as const) {
    ctx.fillStyle = curtainPrimary;
    ctx.beginPath();
    if (side === 'left') {
      ctx.moveTo(0, 0);
      ctx.lineTo(curtainW, 0);
      ctx.quadraticCurveTo(curtainW * 0.82, height * 0.52, curtainW * 1.05, height);
      ctx.lineTo(0, height);
    } else {
      ctx.moveTo(width, 0);
      ctx.lineTo(width - curtainW, 0);
      ctx.quadraticCurveTo(width - curtainW * 0.82, height * 0.52, width - curtainW * 1.05, height);
      ctx.lineTo(width, height);
    }
    ctx.closePath();
    ctx.fill();

    // Pleat stripes
    ctx.fillStyle = curtainShadow;
    const pleatCount = 4;
    for (let p = 0; p < pleatCount; p++) {
      const px =
        side === 'left'
          ? (p + 0.35) * (curtainW / pleatCount)
          : width - (p + 0.65) * (curtainW / pleatCount);
      ctx.fillRect(px, 0, curtainW / (pleatCount * 2.6), height);
    }
  }

  // Top scalloped valance
  ctx.fillStyle = curtainPrimary;
  const scallops = 7;
  const sw = width / scallops;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width, 0);
  ctx.lineTo(width, 28);
  for (let i = scallops - 1; i >= 0; i--) {
    ctx.quadraticCurveTo(i * sw + sw / 2, 54, i * sw, 28);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#18181B';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.restore();
}
