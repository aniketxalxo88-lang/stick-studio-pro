// Colorful 2D Comedy Cartoon Stickman Rig
// Big skin-toned heads, bold black outlines, expressive white eyes with moving pupils,
// dynamic eyebrows, 6 animated cartoon mouths, colorful shirts/caps/beanies, and slim black stick limbs.

import { getCharacter } from '../data/characters.js';

function getBlinkAmount(time, seed = 0) {
  const period = 3.1 + (seed % 7) * 0.24;
  const phase = (time + seed * 1.17) % period;
  if (phase < 0.14) return Math.sin((phase / 0.14) * Math.PI);
  if (seed % 3 === 0 && phase > 0.22 && phase < 0.34) {
    return Math.sin(((phase - 0.22) / 0.12) * Math.PI);
  }
  return 0;
}

function getPoseAngles(pose, t, speaking) {
  const wave = Math.sin(t * 4.0);
  const fast = Math.sin(t * 9.5);
  const talkPulse = speaking ? Math.sin(t * 9.0) * 0.18 : 0;

  switch (pose) {
    case 'thinking':
      return {
        torsoLean: -0.04,
        headTilt: 0.13 + Math.sin(t * 1.5) * 0.04,
        hipDrop: 0,
        lUpperArm: 0.52,
        lForeArm: -1.1,
        rUpperArm: -1.05,
        rForeArm: -1.55 + Math.sin(t * 2.2) * 0.05,
        lLeg: -0.15,
        lKnee: 0.08,
        rLeg: 0.15,
        rKnee: 0.06,
        defaultExpr: 'neutral',
        pupilX: 0.3,
        pupilY: -0.45,
      };
    case 'pointing':
      return {
        torsoLean: 0.06,
        headTilt: -0.04,
        hipDrop: 0,
        lUpperArm: 0.42,
        lForeArm: 0.35,
        rUpperArm: -1.48 + Math.sin(t * 3.4) * 0.08,
        rForeArm: -0.16 + talkPulse * 0.3,
        lLeg: -0.18,
        lKnee: 0.07,
        rLeg: 0.2,
        rKnee: 0.04,
        defaultExpr: 'smug',
        pupilX: 0.45,
        pupilY: -0.1,
      };
    case 'happy':
      return {
        torsoLean: 0,
        headTilt: Math.sin(t * 4.8) * 0.09,
        hipDrop: Math.abs(Math.sin(t * 5.2)) * -0.055,
        lUpperArm: -2.28 + wave * 0.2,
        lForeArm: -0.32,
        rUpperArm: -2.38 - wave * 0.2,
        rForeArm: -0.32,
        lLeg: -0.22,
        lKnee: 0.08,
        rLeg: 0.22,
        rKnee: 0.08,
        defaultExpr: 'laughing',
        pupilX: 0.12,
        pupilY: -0.1,
      };
    case 'angry':
      return {
        torsoLean: 0.11,
        headTilt: -0.09,
        hipDrop: 0.025,
        lUpperArm: 0.78 + Math.sin(t * 11) * 0.07,
        lForeArm: -1.0,
        rUpperArm: -0.84 - Math.sin(t * 11) * 0.07,
        rForeArm: -0.88 + talkPulse,
        lLeg: -0.26,
        lKnee: 0.12,
        rLeg: 0.24,
        rKnee: 0.08,
        defaultExpr: 'angry',
        pupilX: 0.38,
        pupilY: 0.1,
      };
    case 'sad':
      return {
        torsoLean: 0.05,
        headTilt: 0.16 + Math.sin(t * 1.3) * 0.03,
        hipDrop: 0.04,
        lUpperArm: 0.24,
        lForeArm: 0.12,
        rUpperArm: -0.22,
        rForeArm: 0.18,
        lLeg: -0.14,
        lKnee: 0.08,
        rLeg: 0.14,
        rKnee: 0.08,
        defaultExpr: 'sad',
        pupilX: 0.05,
        pupilY: 0.45,
      };
    case 'shocked':
      return {
        torsoLean: -0.12,
        headTilt: -0.05 + Math.sin(t * 15) * 0.02,
        hipDrop: -0.035,
        lUpperArm: -1.9 + Math.sin(t * 6.5) * 0.09,
        lForeArm: -0.5,
        rUpperArm: -1.95 - Math.sin(t * 6.5) * 0.09,
        rForeArm: -0.45,
        lLeg: -0.28,
        lKnee: 0.14,
        rLeg: 0.28,
        rKnee: 0.14,
        defaultExpr: 'shocked',
        pupilX: 0.0,
        pupilY: 0.0,
      };
    case 'walking': {
      const s = Math.sin(t * 5.2);
      return {
        torsoLean: 0.08,
        headTilt: Math.sin(t * 5.2) * 0.04,
        hipDrop: Math.abs(Math.cos(t * 5.2)) * -0.04,
        lUpperArm: s * 0.56 + 0.1,
        lForeArm: -0.35,
        rUpperArm: -s * 0.56 - 0.1,
        rForeArm: -0.35,
        lLeg: -s * 0.45,
        lKnee: Math.max(0, s * 0.44),
        rLeg: s * 0.45,
        rKnee: Math.max(0, -s * 0.44),
        defaultExpr: 'neutral',
        pupilX: 0.35,
        pupilY: 0.0,
      };
    }
    case 'running':
      return {
        torsoLean: 0.25,
        headTilt: -0.08,
        hipDrop: Math.abs(Math.cos(t * 9.5)) * -0.075,
        lUpperArm: fast * 0.92 + 0.2,
        lForeArm: -1.15,
        rUpperArm: -fast * 0.92 - 0.2,
        rForeArm: -1.15,
        lLeg: -fast * 0.72,
        lKnee: Math.max(0.15, fast * 0.72 + 0.2),
        rLeg: fast * 0.72,
        rKnee: Math.max(0.15, -fast * 0.72 + 0.2),
        defaultExpr: 'shouting',
        pupilX: 0.45,
        pupilY: -0.05,
      };
    case 'explaining':
    default:
      return {
        torsoLean: 0.02,
        headTilt: Math.sin(t * 2.2) * 0.05,
        hipDrop: 0,
        lUpperArm: 0.62 + Math.sin(t * 2.9) * 0.18 + talkPulse,
        lForeArm: -0.78 + Math.cos(t * 3.4) * 0.22,
        rUpperArm: -0.74 - Math.cos(t * 3.1) * 0.22 - talkPulse,
        rForeArm: -0.7 + Math.sin(t * 4.2) * 0.24,
        lLeg: -0.17,
        lKnee: 0.05,
        rLeg: 0.17,
        rKnee: 0.05,
        defaultExpr: 'neutral',
        pupilX: 0.22,
        pupilY: 0.0,
      };
  }
}

// Smooth per-rig pose transition cache (ease-in-out angle interpolation when switching poses)
const poseStateCache = new Map();
const POSE_KEYS = [
  'torsoLean', 'headTilt', 'hipDrop',
  'lUpperArm', 'lForeArm', 'rUpperArm', 'rForeArm',
  'lLeg', 'lKnee', 'rLeg', 'rKnee',
  'pupilX', 'pupilY',
];

function lerpPoseAngles(rigKey, target) {
  if (!rigKey) return target;
  let cur = poseStateCache.get(rigKey);
  if (!cur) {
    cur = { ...target };
    poseStateCache.set(rigKey, cur);
    return target;
  }
  const factor = 0.22; // smooth damped ease-out transition across pose switches
  for (const k of POSE_KEYS) {
    cur[k] += (target[k] - cur[k]) * factor;
  }
  cur.defaultExpr = target.defaultExpr;
  return cur;
}

export function drawStickman(ctx, options) {
  const {
    rigKey = null,
    charId = 'classic-man',
    x = 0,
    y = 0,
    height = 220,
    enterScale = 1,
    pose = 'explaining',
    expression = 'auto',
    time = 0,
    facing = 1,
    inkOverride = 'auto',
    strokeMultiplier = 1.0,
    bgIsDark = false,
    speaking = false,
    mouthLevel = null,
    dimmed = false,
    seed = 1,
  } = options;

  const ch = getCharacter(charId);
  const scaleH = height * (ch.scale || 1.0);
  const u = scaleH / 100;

  // Bold cartoon black outline by default; allows user one-click color switcher
  const outline =
    inkOverride && inkOverride !== 'auto'
      ? inkOverride
      : ch.style === 'neon' && bgIsDark
        ? '#00F0FF'
        : '#111317';

  const limbColor =
    inkOverride && inkOverride !== 'auto'
      ? inkOverride
      : ch.style === 'ghost'
        ? '#334155'
        : '#111317';

  const accent = ch.accent || '#FF6B35';
  const shirtColor = ch.shirtColor || accent;
  const skinTone = ch.skinTone || '#FFD5B4';
  const hairColor = ch.hairColor || '#3E2723';
  const strokeW = Math.max(2.2, u * 3.4 * strokeMultiplier);

  const rawPose = getPoseAngles(pose, time + seed * 0.17, speaking);
  const p = lerpPoseAngles(rigKey, rawPose);

  const activeExpr = expression && expression !== 'auto' ? expression : p.defaultExpr;
  const breath = Math.sin(time * 2.2 + seed) * u * 1.1;
  const ghostFloat = ch.style === 'ghost' ? Math.sin(time * 3.0 + seed) * u * 4.5 : 0;

  // Gentle volume-preserving squash-and-stretch on excited/shocked/happy/angry reactions + entrance
  let reactSy = 1.0;
  if (pose === 'shocked' || activeExpr === 'shocked') {
    reactSy = 1.0 + Math.sin(time * 9.5 + seed) * 0.032;
  } else if (pose === 'happy' || activeExpr === 'laughing') {
    reactSy = 1.0 + Math.sin(time * 10.4 + seed) * 0.038;
  } else if (pose === 'angry' || activeExpr === 'shouting') {
    reactSy = 1.0 + Math.sin(time * 12 + seed) * 0.025;
  } else if (pose === 'running') {
    reactSy = 1.0 + Math.abs(Math.sin(time * 9.5)) * 0.035;
  }
  const sy = reactSy * Math.max(0.75, Math.min(1.12, enterScale));
  const sx = 1 / Math.sqrt(Math.max(0.75, sy));

  ctx.save();
  ctx.translate(x, y + ghostFloat);
  if (dimmed) ctx.globalAlpha = 0.84;

  // Dual-layer Ground Contact Shadow (soft wide ambient + crisp dark contact core)
  ctx.save();
  const shadowRx = (pose === 'running' ? 25 : 19) * u;
  ctx.fillStyle = bgIsDark ? 'rgba(0, 0, 0, 0.28)' : 'rgba(15, 23, 42, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, -ghostFloat + u * 0.4, shadowRx * 1.28, 5.2 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = bgIsDark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(15, 23, 42, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, -ghostFloat, shadowRx * 0.86, 2.8 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.scale(facing * sx, sy);

  if (ch.style === 'neon') {
    ctx.shadowColor = accent;
    ctx.shadowBlur = 10;
  }

  // Storytime proportions: larger round cartoon head + compact colorful torso + slim black stick limbs
  const hipX = 0;
  const hipY = (-31 + p.hipDrop * 100) * u + breath * 0.2;
  const torsoLen = 27 * u;
  const shoulderX = hipX + Math.sin(p.torsoLean) * torsoLen;
  const shoulderY = hipY - Math.cos(p.torsoLean) * torsoLen - breath * 0.55;
  const neckY = shoulderY - 3.5 * u;
  const headR = (ch.id === 'kid' ? 18.8 : 17.6) * u;
  const headX = shoulderX + Math.sin(p.torsoLean + p.headTilt) * (headR + 1.5 * u);
  const headY = neckY - headR + breath * 0.15;

  const upperArmLen = 14.5 * u;
  const foreArmLen = 14.0 * u;
  const thighLen = 16.5 * u;
  const calfLen = 15.5 * u;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Behind-body props
  if (ch.outfit === 'cape') drawCape(ctx, shoulderX, shoulderY, hipY, u, time, accent, outline);
  if (ch.accessory === 'katana') drawKatana(ctx, shoulderX, shoulderY, u, accent, outline);
  if (ch.accessory === 'backpack') drawBackpack(ctx, shoulderX, shoulderY, u, accent, outline);

  if (ch.style === 'ghost') {
    drawGhostBody(ctx, shoulderX, shoulderY, headR, u, time, shirtColor, accent, outline, strokeW);
  } else {
    // Slim black stick legs with chunky cartoon sneakers
    drawLeg(ctx, hipX, hipY, thighLen, calfLen, p.lLeg, p.lKnee, limbColor, strokeW, ch.outfit === 'tshirtShorts', accent);
    drawLeg(ctx, hipX, hipY, thighLen, calfLen, p.rLeg, p.rKnee, limbColor, strokeW, ch.outfit === 'tshirtShorts', accent);

    // Back arm (slim black stick limb + skin/cartoon mitten hand)
    const lHand = drawArm(ctx, shoulderX, shoulderY, upperArmLen, foreArmLen, p.lUpperArm, p.lForeArm, limbColor, strokeW * 0.9, skinTone, outline, false, accent);
    if (ch.accessory === 'caneGlasses') drawCane(ctx, lHand.x, lHand.y, u, '#78350F');

    // Colorful cartoon outfit torso with bold black outline
    drawOutfit(ctx, ch, hipX, hipY, shoulderX, shoulderY, u, shirtColor, accent, outline, strokeW);

    // Front arm
    const rHand = drawArm(ctx, shoulderX, shoulderY, upperArmLen, foreArmLen, p.rUpperArm, p.rForeArm, limbColor, strokeW * 0.9, skinTone, outline, ch.accessory === 'wristbands', accent);
    if (ch.accessory === 'notebook') drawNotebook(ctx, rHand.x, rHand.y, u, accent, outline);
  }

  // Big Expressive Cartoon Head (active speaker gets subtle rhythmic head nod while talking!)
  const headNod = speaking ? Math.sin(time * 9.2 + seed) * 0.052 : Math.sin(time * 1.5 + seed) * 0.015;
  ctx.save();
  ctx.translate(headX, headY + (speaking ? Math.abs(Math.sin(time * 9.2 + seed)) * u * 1.0 : 0));
  ctx.rotate(p.headTilt + headNod + p.torsoLean * 0.42);

  // Subtle drop outline glow off for crisp facial art
  const prevBlur = ctx.shadowBlur;
  if (ch.style !== 'neon') ctx.shadowBlur = 0;

  // Back hair layer for long styles
  if (ch.headgear === 'bobHair') {
    ctx.fillStyle = hairColor;
    ctx.strokeStyle = outline;
    ctx.lineWidth = strokeW * 0.92;
    ctx.beginPath();
    ctx.arc(0, -headR * 0.06, headR * 1.15, Math.PI * 0.72, Math.PI * 2.15);
    ctx.lineTo(headR * 1.08, headR * 0.72);
    ctx.lineTo(-headR * 1.08, headR * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Cute side ear
  if (ch.style !== 'robot' && ch.style !== 'ghost') {
    ctx.fillStyle = skinTone;
    ctx.strokeStyle = outline;
    ctx.lineWidth = strokeW * 0.85;
    ctx.beginPath();
    ctx.arc(-headR * 0.92, headR * 0.08, headR * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Head base shape
  const headFill = ch.style === 'shadow' ? '#1E222E' : skinTone;
  ctx.fillStyle = headFill;
  ctx.strokeStyle = ch.style === 'shadow' ? accent : outline;
  ctx.lineWidth = strokeW * 0.95;

  if (ch.style === 'robot') {
    roundRect(ctx, -headR * 1.04, -headR * 0.88, headR * 2.08, headR * 1.76, headR * 0.4);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, headR, 0, Math.PI * 2);
    ctx.fill();
    // Subtle cel shadow crescent on bottom-left
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.beginPath();
    ctx.arc(headR * 0.3, -headR * 0.16, headR * 1.05, 0, Math.PI * 2);
    ctx.rect(-headR * 2, -headR * 2, headR * 4, headR * 4);
    ctx.fill('evenodd');
    ctx.restore();
    // Crisp bold black outline on top
    ctx.beginPath();
    ctx.arc(0, 0, headR, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Soft rosy cartoon cheeks cleanly between eyes and mouth
  if (ch.style !== 'robot' && ch.style !== 'shadow' && ch.style !== 'stealth') {
    ctx.fillStyle = 'rgba(244, 114, 182, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-headR * 0.34, headR * 0.08, headR * 0.14, headR * 0.075, 0, 0, Math.PI * 2);
    ctx.ellipse(headR * 0.6, headR * 0.08, headR * 0.14, headR * 0.075, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ninja lower face wrap
  if (ch.style === 'stealth') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, headR, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-headR, headR * 0.1, headR * 2, headR);
    ctx.restore();
    ctx.strokeStyle = outline;
    ctx.lineWidth = strokeW * 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, headR, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Expressive Face (Big white eyes + moving pupils + dynamic brows + animated mouths)
  drawFace(ctx, ch, headR, u, activeExpr, time, seed, speaking, outline, accent, p.pupilX, p.pupilY, mouthLevel);

  // Headgear / Hair / Caps / Beanies on top
  drawHeadgear(ctx, ch, headR, u, outline, hairColor, accent, strokeW);

  ctx.shadowBlur = prevBlur;
  ctx.restore();
  ctx.restore();
}

function drawLeg(ctx, hx, hy, thigh, calf, angle, kneeBend, color, lw, hasShorts, accent) {
  const kx = hx + Math.sin(angle) * thigh;
  const ky = hy + Math.cos(angle) * thigh;
  const fx = kx + Math.sin(angle - kneeBend) * calf;
  const fy = ky + Math.cos(angle - kneeBend) * calf;

  // Slim black stick leg
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(kx, ky);
  ctx.lineTo(fx, fy);
  ctx.stroke();

  // Colorful shorts cuff
  if (hasShorts) {
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = lw * 1.9;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + (kx - hx) * 0.45, hy + (ky - hy) * 0.45);
    ctx.stroke();
  }

  // Chunky cartoon sneaker with crisp black outline
  ctx.save();
  ctx.fillStyle = accent;
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = Math.max(1.8, lw * 0.65);
  ctx.beginPath();
  ctx.ellipse(fx + lw * 0.95, fy - lw * 0.15, lw * 1.6, lw * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // White sole strip
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(1, lw * 0.25);
  ctx.beginPath();
  ctx.moveTo(fx - lw * 0.2, fy + lw * 0.3);
  ctx.lineTo(fx + lw * 2.0, fy + lw * 0.3);
  ctx.stroke();
  ctx.restore();
}

function drawArm(ctx, sx, sy, upperLen, foreLen, upperAng, foreDelta, color, lw, skinTone, outline, wristband, accent) {
  const ex = sx + Math.sin(upperAng) * upperLen;
  const ey = sy + Math.cos(upperAng) * upperLen;
  const foreAng = upperAng + foreDelta;
  const hx = ex + Math.sin(foreAng) * foreLen;
  const hy = ey + Math.cos(foreAng) * foreLen;

  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.lineTo(hx, hy);
  ctx.stroke();

  if (wristband) {
    ctx.strokeStyle = accent;
    ctx.lineWidth = lw * 1.6;
    ctx.beginPath();
    ctx.moveTo(ex + (hx - ex) * 0.72, ey + (hy - ey) * 0.72);
    ctx.lineTo(ex + (hx - ex) * 0.9, ey + (hy - ey) * 0.9);
    ctx.stroke();
  }

  // Cute round cartoon hand with bold outline
  ctx.fillStyle = skinTone;
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(1.6, lw * 0.58);
  ctx.beginPath();
  ctx.arc(hx, hy, lw * 0.95, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  return { x: hx, y: hy };
}

function drawOutfit(ctx, ch, hx, hy, sx, sy, u, shirt, accent, outline, sw) {
  const cx = (hx + sx) / 2;
  const cy = (hy + sy) / 2;
  const ang = Math.atan2(sx - hx, hy - sy);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);

  const w = 13.5 * u;
  const h = 28 * u;
  ctx.strokeStyle = outline;
  ctx.lineWidth = sw * 0.78;

  switch (ch.outfit) {
    case 'tshirt':
    case 'tshirtShorts':
      ctx.fillStyle = shirt;
      roundRect(ctx, -w * 0.74, -h * 0.48, w * 1.48, h * 0.94, 4.5 * u);
      ctx.fill();
      ctx.stroke();
      // Fun stripe / collar detail
      ctx.fillStyle = accent;
      ctx.fillRect(-w * 0.68, -h * 0.04, w * 1.36, h * 0.16);
      // Crew neck
      ctx.fillStyle = ch.skinTone || '#FFD5B4';
      ctx.beginPath();
      ctx.arc(0, -h * 0.48, 3.8 * u, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
      break;

    case 'suit':
    case 'tuxedo':
      ctx.fillStyle = shirt;
      roundRect(ctx, -w * 0.78, -h * 0.48, w * 1.56, h * 1.0, 4 * u);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-w * 0.34, -h * 0.48);
      ctx.lineTo(w * 0.34, -h * 0.48);
      ctx.lineTo(0, h * 0.04);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (ch.accessory === 'tie') {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.moveTo(-2 * u, -h * 0.42);
        ctx.lineTo(2 * u, -h * 0.42);
        ctx.lineTo(2.6 * u, h * 0.12);
        ctx.lineTo(0, h * 0.3);
        ctx.lineTo(-2.6 * u, h * 0.12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = accent;
        roundRect(ctx, -3.5 * u, -h * 0.44, 7 * u, 3.2 * u, 1.2 * u);
        ctx.fill();
      }
      break;

    case 'dress':
      ctx.fillStyle = shirt;
      ctx.beginPath();
      ctx.moveTo(-w * 0.58, -h * 0.48);
      ctx.lineTo(w * 0.58, -h * 0.48);
      ctx.lineTo(w * 1.15, h * 0.66);
      ctx.lineTo(-w * 1.15, h * 0.66);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cute belt sash
      ctx.fillStyle = accent;
      ctx.fillRect(-w * 0.7, 0, w * 1.4, 3.8 * u);
      ctx.strokeRect(-w * 0.7, 0, w * 1.4, 3.8 * u);
      break;

    case 'hoodie':
      ctx.fillStyle = shirt;
      roundRect(ctx, -w * 0.78, -h * 0.48, w * 1.56, h * 0.96, 5 * u);
      ctx.fill();
      ctx.stroke();
      // Front pocket
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      roundRect(ctx, -w * 0.45, h * 0.08, w * 0.9, h * 0.32, 2.5 * u);
      ctx.fill();
      // White drawstrings
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1.2, 1.4 * u);
      ctx.beginPath();
      ctx.moveTo(-2.6 * u, -h * 0.44);
      ctx.lineTo(-2.6 * u, -h * 0.08);
      ctx.moveTo(2.6 * u, -h * 0.44);
      ctx.lineTo(2.6 * u, -h * 0.08);
      ctx.stroke();
      break;

    case 'shirt':
    case 'polo':
      ctx.fillStyle = shirt;
      roundRect(ctx, -w * 0.72, -h * 0.46, w * 1.44, h * 0.92, 4 * u);
      ctx.fill();
      ctx.stroke();
      if (ch.accessory === 'lanyard') {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.8 * u;
        ctx.beginPath();
        ctx.moveTo(-3.2 * u, -h * 0.45);
        ctx.lineTo(0, -h * 0.02);
        ctx.lineTo(3.2 * u, -h * 0.45);
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.2 * u;
        ctx.fillRect(-3 * u, -h * 0.02, 6 * u, 6.8 * u);
        ctx.strokeRect(-3 * u, -h * 0.02, 6 * u, 6.8 * u);
      }
      break;

    case 'jersey':
      ctx.fillStyle = shirt;
      roundRect(ctx, -w * 0.76, -h * 0.46, w * 1.52, h * 0.94, 4 * u);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.font = `900 ${Math.round(9.5 * u)}px "Inter", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('10', 0, 1 * u);
      break;

    case 'vest':
    case 'cardigan':
    case 'tweed':
      ctx.fillStyle = shirt;
      roundRect(ctx, -w * 0.74, -h * 0.46, w * 1.48, h * 0.96, 4 * u);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(-2.6 * u, -h * 0.45, 5.2 * u, h * 0.88);
      break;

    case 'apron':
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, -w * 0.7, -h * 0.46, w * 1.4, h * 0.92, 3.5 * u);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = shirt;
      ctx.fillRect(-w * 0.65, -h * 0.1, w * 1.3, h * 0.64);
      ctx.strokeRect(-w * 0.65, -h * 0.1, w * 1.3, h * 0.64);
      ctx.fillStyle = accent;
      ctx.fillRect(-3.4 * u, -h * 0.44, 6.8 * u, 3 * u);
      break;

    case 'labCoat':
    case 'doctorCoat':
    case 'chefCoat':
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, -w * 0.8, -h * 0.48, w * 1.6, h * 1.05, 4 * u);
      ctx.fill();
      ctx.stroke();
      if (ch.accessory === 'stethoscope') {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.0 * u;
        ctx.beginPath();
        ctx.arc(0, -h * 0.25, 4.8 * u, Math.PI, 0, true);
        ctx.stroke();
        ctx.fillStyle = '#94A3B8';
        ctx.beginPath();
        ctx.arc(4.8 * u, -h * 0.06, 2.4 * u, 0, Math.PI * 2);
        ctx.fill();
      } else if (ch.outfit === 'chefCoat') {
        ctx.fillStyle = '#1E293B';
        [-2.8, 2.8].forEach((bx) => {
          [-0.2, 0.08, 0.34].forEach((by) => {
            ctx.beginPath();
            ctx.arc(bx * u, by * h, 1.4 * u, 0, Math.PI * 2);
            ctx.fill();
          });
        });
        ctx.fillStyle = accent;
        ctx.fillRect(-5.5 * u, -h * 0.46, 11 * u, 3.6 * u);
      } else {
        ctx.fillStyle = accent;
        ctx.fillRect(1.8 * u, -h * 0.2, 4.6 * u, 5.5 * u);
      }
      break;

    case 'uniform':
      ctx.fillStyle = shirt;
      roundRect(ctx, -w * 0.78, -h * 0.46, w * 1.56, h * 0.96, 4 * u);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-w * 0.78, h * 0.24, w * 1.56, 4.2 * u);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(4 * u, -h * 0.18, 2.8 * u, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'cape':
      ctx.fillStyle = shirt;
      roundRect(ctx, -w * 0.8, -h * 0.48, w * 1.6, h * 0.96, 4 * u);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.3);
      ctx.lineTo(5.6 * u, -h * 0.1);
      ctx.lineTo(0, h * 0.12);
      ctx.lineTo(-5.6 * u, -h * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'shinobi':
      ctx.fillStyle = shirt;
      roundRect(ctx, -w * 0.74, -h * 0.46, w * 1.48, h * 0.94, 4 * u);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.fillRect(-w * 0.74, h * 0.18, w * 1.48, 4.5 * u);
      ctx.strokeRect(-w * 0.74, h * 0.18, w * 1.48, 4.5 * u);
      break;

    case 'cyberJacket':
      ctx.fillStyle = shirt;
      ctx.strokeStyle = accent;
      roundRect(ctx, -w * 0.82, -h * 0.48, w * 1.64, h * 0.96, 4 * u);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#FF2E93';
      ctx.lineWidth = 2.0 * u;
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.46);
      ctx.lineTo(0, h * 0.46);
      ctx.stroke();
      break;

    case 'trenchCoat':
      ctx.fillStyle = shirt;
      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-w * 0.8, -h * 0.48);
      ctx.lineTo(w * 0.8, -h * 0.48);
      ctx.lineTo(w * 1.08, h * 0.68);
      ctx.lineTo(-w * 1.08, h * 0.68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'chassis':
      ctx.fillStyle = shirt;
      roundRect(ctx, -w * 0.88, -h * 0.48, w * 1.76, h * 0.96, 5 * u);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      roundRect(ctx, -5.8 * u, -h * 0.24, 11.6 * u, 9.6 * u, 2 * u);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(-4 * u, -h * 0.14, 8 * u, 2.4 * u);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-4 * u, 0.4 * u, 5 * u, 2.4 * u);
      break;

    default:
      ctx.fillStyle = shirt;
      roundRect(ctx, -w * 0.72, -h * 0.46, w * 1.44, h * 0.92, 4 * u);
      ctx.fill();
      ctx.stroke();
      break;
  }

  ctx.restore();
}

function drawHeadgear(ctx, ch, r, u, outline, hairColor, accent, sw) {
  ctx.save();
  ctx.strokeStyle = outline;
  ctx.lineWidth = sw * 0.78;

  switch (ch.headgear) {
    case 'shortHair':
    case 'neatPart':
      ctx.fillStyle = hairColor;
      ctx.beginPath();
      ctx.arc(0, -r * 0.14, r * 1.06, Math.PI * 1.0, Math.PI * 1.98);
      ctx.quadraticCurveTo(r * 0.35, -r * 0.68, -r * 1.04, -r * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'slickHair':
      ctx.fillStyle = hairColor;
      ctx.beginPath();
      ctx.moveTo(-r * 1.04, -r * 0.18);
      ctx.quadraticCurveTo(-r * 0.25, -r * 1.45, r * 1.12, -r * 0.56);
      ctx.lineTo(r * 0.92, -r * 0.28);
      ctx.quadraticCurveTo(0, -r * 0.75, -r * 1.04, -r * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'bobHair':
      // Front bangs over forehead
      ctx.fillStyle = hairColor;
      ctx.beginPath();
      ctx.arc(0, -r * 0.15, r * 1.06, Math.PI * 1.0, Math.PI * 2.0);
      ctx.quadraticCurveTo(0, -r * 0.6, -r * 1.04, -r * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'ponytail':
      ctx.fillStyle = hairColor;
      ctx.beginPath();
      ctx.ellipse(-r * 1.12, -r * 0.12, r * 0.45, r * 0.68, 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.18, r * 1.05, Math.PI * 0.98, Math.PI * 2.0);
      ctx.quadraticCurveTo(0, -r * 0.7, -r * 1.05, -r * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'bunGray':
      ctx.fillStyle = hairColor;
      ctx.beginPath();
      ctx.arc(-r * 0.68, -r * 0.92, r * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.15, r * 1.05, Math.PI * 1.0, Math.PI * 2.0);
      ctx.quadraticCurveTo(0, -r * 0.68, -r * 1.05, -r * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'baldGray':
      ctx.fillStyle = hairColor;
      ctx.beginPath();
      ctx.arc(-r * 0.85, -r * 0.08, r * 0.36, Math.PI * 0.5, Math.PI * 1.5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(r * 0.85, -r * 0.08, r * 0.36, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.fill();
      ctx.stroke();
      break;

    case 'curlySide':
      ctx.fillStyle = hairColor;
      [
        [-0.95, -0.18, 0.44],
        [-0.78, -0.68, 0.38],
        [0.95, -0.18, 0.44],
        [0.78, -0.68, 0.38],
      ].forEach(([cx, cy, cr]) => {
        ctx.beginPath();
        ctx.arc(cx * r, cy * r, cr * r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      break;

    case 'messyHair':
    case 'spikyHair':
      ctx.fillStyle = hairColor;
      ctx.beginPath();
      ctx.moveTo(-r * 1.02, -r * 0.22);
      ctx.lineTo(-r * 0.72, -r * 1.28);
      ctx.lineTo(-r * 0.25, -r * 0.9);
      ctx.lineTo(0.1 * r, -r * 1.42);
      ctx.lineTo(r * 0.48, -r * 0.92);
      ctx.lineTo(r * 0.94, -r * 1.2);
      ctx.lineTo(r * 1.02, -r * 0.22);
      ctx.quadraticCurveTo(0, -r * 0.65, -r * 1.02, -r * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'cap':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, -r * 0.44, r * 0.96, Math.PI * 0.98, Math.PI * 2.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cap visor bill
      roundRect(ctx, r * 0.05, -r * 0.62, r * 1.38, r * 0.22, r * 0.11);
      ctx.fill();
      ctx.stroke();
      break;

    case 'beanie':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, -r * 0.48, r * 0.96, Math.PI, 0);
      ctx.quadraticCurveTo(0, -r * 0.38, -r * 0.96, -r * 0.48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Folded knit cuff (clear above -0.38*r eyebrows)
      roundRect(ctx, -r * 1.04, -r * 0.74, r * 2.08, r * 0.28, r * 0.14);
      ctx.fill();
      ctx.stroke();
      // Top pom-pom
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-r * 0.05, -r * 1.46, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;

    case 'headband':
      ctx.fillStyle = accent;
      roundRect(ctx, -r * 1.05, -r * 0.68, r * 2.1, r * 0.32, r * 0.1);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.96, -r * 0.52);
      ctx.lineTo(-r * 1.65, -r * 0.22);
      ctx.lineTo(-r * 1.46, r * 0.1);
      ctx.lineTo(-r * 0.92, -r * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'topHat':
      ctx.fillStyle = '#18181B';
      roundRect(ctx, -r * 1.28, -r * 0.88, r * 2.56, r * 0.28, r * 0.12);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, -r * 0.78, -r * 2.02, r * 1.56, r * 1.24, r * 0.14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.fillRect(-r * 0.76, -r * 1.08, r * 1.52, r * 0.22);
      break;

    case 'policeCap':
      ctx.fillStyle = '#1E3A8A';
      ctx.beginPath();
      ctx.moveTo(-r * 1.1, -r * 0.58);
      ctx.lineTo(r * 1.1, -r * 0.58);
      ctx.lineTo(r * 1.28, -r * 1.16);
      ctx.lineTo(-r * 1.22, -r * 1.16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      roundRect(ctx, -r * 0.65, -r * 0.66, r * 1.85, r * 0.22, r * 0.1);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, -r * 0.92, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'chefHat':
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-r * 0.52, -r * 1.45, r * 0.48, 0, Math.PI * 2);
      ctx.arc(0, -r * 1.65, r * 0.56, 0, Math.PI * 2);
      ctx.arc(r * 0.52, -r * 1.45, r * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, -r * 0.86, -r * 1.38, r * 1.72, r * 0.72, r * 0.14);
      ctx.fill();
      ctx.stroke();
      break;

    case 'headphones':
      ctx.strokeStyle = accent;
      ctx.lineWidth = sw * 1.1;
      ctx.beginPath();
      ctx.arc(0, -r * 0.08, r * 1.18, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = outline;
      ctx.lineWidth = sw * 0.7;
      roundRect(ctx, -r * 1.36, -r * 0.42, r * 0.42, r * 0.8, r * 0.16);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, r * 0.94, -r * 0.42, r * 0.42, r * 0.8, r * 0.16);
      ctx.fill();
      ctx.stroke();
      break;

    case 'heroMask':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, -r * 0.34, r * 1.05, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'ninjaWrap':
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(0, -r * 0.32, r * 1.05, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accent;
      roundRect(ctx, -r * 1.04, -r * 0.68, r * 2.08, r * 0.28, r * 0.08);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.98, -r * 0.56);
      ctx.lineTo(-r * 1.72, -r * 0.78);
      ctx.lineTo(-r * 1.5, -r * 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'mohawk':
      ctx.fillStyle = hairColor;
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, -r * 0.86);
      ctx.lineTo(-r * 0.2, -r * 1.72);
      ctx.lineTo(r * 0.15, -r * 1.18);
      ctx.lineTo(r * 0.48, -r * 1.65);
      ctx.lineTo(r * 0.74, -r * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'horns':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-r * 0.65, -r * 0.64);
      ctx.lineTo(-r * 1.08, -r * 1.65);
      ctx.lineTo(-r * 0.18, -r * 0.92);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.65, -r * 0.64);
      ctx.lineTo(r * 1.08, -r * 1.65);
      ctx.lineTo(r * 0.18, -r * 0.92);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'antenna':
      ctx.strokeStyle = outline;
      ctx.lineWidth = sw * 0.7;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.88);
      ctx.lineTo(0, -r * 1.56);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, -r * 1.66, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;

    default:
      break;
  }

  ctx.restore();
}

function drawFace(ctx, ch, r, u, expr, time, seed, speaking, outline, accent, basePupilX = 0.2, basePupilY = 0, mouthLevel = null) {
  const blink = getBlinkAmount(time, seed);
  const eyeCenterX = r * 0.16;
  const eyeOffsetX = r * 0.32;
  // Strict vertical face coordinates relative to head center (0, 0) and radius r
  const browY = -0.38 * r;
  const eyeY = -0.18 * r;
  const mouthY = 0.26 * r;

  // Crisp expressive cartoon white eyes (strictly bounded above 0.01 * r)
  const eyeRx = expr === 'shocked' || expr === 'shouting' ? r * 0.22 : r * 0.2;
  const baseEyeRy = expr === 'shocked' || expr === 'shouting' ? r * 0.18 : expr === 'smug' ? r * 0.13 : r * 0.16;
  const eyeRy = baseEyeRy * Math.max(0.12, 1 - blink * 0.9);

  // Moving black pupils (subtle natural storytime glancing!)
  const driftX = Math.sin(time * 1.6 + seed * 2.1) * 0.15;
  const driftY = Math.cos(time * 1.1 + seed) * 0.09;
  const px = (basePupilX + driftX) * eyeRx * 0.38;
  const py = (basePupilY + driftY) * eyeRy * 0.28;

  if (ch.accessory === 'cyberVisor' || ch.accessory === 'visor') {
    ctx.fillStyle = accent;
    ctx.strokeStyle = outline;
    ctx.lineWidth = Math.max(1.8, u * 1.6);
    roundRect(ctx, -r * 0.28, eyeY - r * 0.16, r * 1.28, r * 0.32, r * 0.12);
    ctx.fill();
    ctx.stroke();
    // Visor sheen
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(-r * 0.12, eyeY - r * 0.1, r * 0.42, r * 0.08);
  } else {
    [eyeCenterX - eyeOffsetX, eyeCenterX + eyeOffsetX].forEach((ex) => {
      // White sclera
      ctx.fillStyle = ch.style === 'shadow' ? accent : '#FFFFFF';
      ctx.strokeStyle = outline;
      ctx.lineWidth = Math.max(1.6, u * 1.65);
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, eyeRx, eyeRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Smug half-lid cut
      if (expr === 'smug' && blink < 0.35) {
        ctx.fillStyle = ch.skinTone || '#FFD5B4';
        ctx.beginPath();
        ctx.rect(ex - eyeRx * 1.05, eyeY - eyeRy * 1.1, eyeRx * 2.1, eyeRy * 0.6);
        ctx.fill();
        ctx.strokeStyle = outline;
        ctx.beginPath();
        ctx.moveTo(ex - eyeRx * 0.92, eyeY - eyeRy * 0.46);
        ctx.lineTo(ex + eyeRx * 0.92, eyeY - eyeRy * 0.46);
        ctx.stroke();
      }

      if (blink < 0.65) {
        // Black pupil
        const pupilR = Math.min(eyeRy * 0.62, expr === 'shocked' ? eyeRx * 0.28 : eyeRx * 0.44);
        ctx.fillStyle = '#111317';
        ctx.beginPath();
        ctx.arc(ex + px, eyeY + py, pupilR, 0, Math.PI * 2);
        ctx.fill();

        // Glossy cartoon catchlight highlight dot
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex + px - pupilR * 0.3, eyeY + py - pupilR * 0.3, Math.max(0.9, pupilR * 0.34), 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  // Dynamic thick cartoon eyebrows strictly anchored at browY = -0.38 * r
  const browColor = ch.style === 'shadow' ? accent : '#111317';
  ctx.strokeStyle = browColor;
  ctx.lineWidth = Math.max(2.0, u * 2.3);
  ctx.lineCap = 'round';
  ctx.beginPath();
  const lx = eyeCenterX - eyeOffsetX;
  const rx = eyeCenterX + eyeOffsetX;

  if (expr === 'angry' || expr === 'shouting') {
    ctx.moveTo(lx - r * 0.18, browY - r * 0.08);
    ctx.lineTo(lx + r * 0.18, browY + r * 0.08);
    ctx.moveTo(rx - r * 0.18, browY + r * 0.08);
    ctx.lineTo(rx + r * 0.18, browY - r * 0.08);
  } else if (expr === 'sad') {
    // Drooping sad eyebrows (inner edges lifted, outer edges drooping down)
    ctx.moveTo(lx - r * 0.19, browY + r * 0.07);
    ctx.lineTo(lx + r * 0.17, browY - r * 0.07);
    ctx.moveTo(rx - r * 0.17, browY - r * 0.07);
    ctx.lineTo(rx + r * 0.19, browY + r * 0.07);
  } else if (expr === 'shocked') {
    ctx.moveTo(lx - r * 0.18, browY - r * 0.06);
    ctx.quadraticCurveTo(lx, browY - r * 0.18, lx + r * 0.18, browY - r * 0.06);
    ctx.moveTo(rx - r * 0.18, browY - r * 0.06);
    ctx.quadraticCurveTo(rx, browY - r * 0.18, rx + r * 0.18, browY - r * 0.06);
  } else if (expr === 'smug') {
    // Classic smug asymmetric brow: flat left + clearly raised right
    ctx.moveTo(lx - r * 0.17, browY + r * 0.04);
    ctx.lineTo(lx + r * 0.17, browY + r * 0.04);
    ctx.moveTo(rx - r * 0.17, browY - r * 0.04);
    ctx.quadraticCurveTo(rx, browY - r * 0.16, rx + r * 0.18, browY - r * 0.08);
  } else if (expr === 'thinking') {
    ctx.moveTo(lx - r * 0.17, browY - r * 0.02);
    ctx.lineTo(lx + r * 0.17, browY + r * 0.05);
    ctx.moveTo(rx - r * 0.17, browY - r * 0.08);
    ctx.quadraticCurveTo(rx, browY - r * 0.15, rx + r * 0.17, browY - r * 0.06);
  } else if (expr === 'laughing') {
    ctx.moveTo(lx - r * 0.17, browY - r * 0.02);
    ctx.quadraticCurveTo(lx, browY - r * 0.13, lx + r * 0.17, browY - r * 0.02);
    ctx.moveTo(rx - r * 0.17, browY - r * 0.02);
    ctx.quadraticCurveTo(rx, browY - r * 0.13, rx + r * 0.17, browY - r * 0.02);
  } else {
    ctx.moveTo(lx - r * 0.17, browY);
    ctx.lineTo(lx + r * 0.17, browY - r * 0.03);
    ctx.moveTo(rx - r * 0.17, browY - r * 0.03);
    ctx.lineTo(rx + r * 0.17, browY);
  }
  ctx.stroke();

  // Built-in comic temple reaction symbols (anger vein, teardrop, sweat drop)
  if (expr === 'angry' || expr === 'shouting') {
    const pulse = 0.9 + Math.sin(time * 9 + seed) * 0.12;
    const vx = -r * 0.62;
    const vy = -r * 0.56;
    const vr = r * 0.16;
    ctx.save();
    ctx.translate(vx, vy);
    ctx.scale(pulse, pulse);
    const drawVein = (col, width) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(-vr, -vr * 0.3); ctx.quadraticCurveTo(-vr * 0.25, -vr * 0.25, -vr * 0.3, -vr);
      ctx.moveTo(vr * 0.3, -vr); ctx.quadraticCurveTo(vr * 0.25, -vr * 0.25, vr, -vr * 0.3);
      ctx.moveTo(vr, vr * 0.3); ctx.quadraticCurveTo(vr * 0.25, vr * 0.25, vr * 0.3, vr);
      ctx.moveTo(-vr * 0.3, vr); ctx.quadraticCurveTo(-vr * 0.25, vr * 0.25, -vr, vr * 0.3);
      ctx.stroke();
    };
    drawVein('#111317', Math.max(3.6, u * 3.0));
    drawVein('#EF4444', Math.max(1.8, u * 1.5));
    ctx.restore();
  } else if (expr === 'sad') {
    // Animated glossy teardrop falling gently beneath right/outer eye
    const dropPhase = (time * 0.9 + seed * 0.3) % 1;
    const tx = rx + r * 0.04;
    const ty = eyeY + r * (0.14 + dropPhase * 0.42);
    const tr = r * 0.095;
    ctx.save();
    ctx.globalAlpha = 1 - dropPhase * 0.35;
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = '#111317';
    ctx.lineWidth = Math.max(1.2, u * 1.0);
    ctx.beginPath();
    ctx.moveTo(tx, ty - tr * 1.45);
    ctx.quadraticCurveTo(tx + tr * 1.15, ty + tr * 0.1, tx, ty + tr * 0.95);
    ctx.quadraticCurveTo(tx - tr * 1.15, ty + tr * 0.1, tx, ty - tr * 1.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (expr === 'shocked') {
    // Classic anime sweat drop on upper-left temple
    const syOff = Math.sin(time * 5 + seed) * r * 0.03;
    const sx = -r * 0.66;
    const sy = -r * 0.36 + syOff;
    const sr = r * 0.1;
    ctx.save();
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = '#111317';
    ctx.lineWidth = Math.max(1.2, u * 1.0);
    ctx.beginPath();
    ctx.moveTo(sx, sy - sr * 1.5);
    ctx.quadraticCurveTo(sx + sr * 1.1, sy + sr * 0.15, sx, sy + sr);
    ctx.quadraticCurveTo(sx - sr * 1.1, sy + sr * 0.15, sx, sy - sr * 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Glasses / Goggles / Monocle / Headset
  if (ch.accessory === 'glasses' || ch.accessory === 'roundGlasses' || ch.accessory === 'caneGlasses') {
    ctx.strokeStyle = ch.accessory === 'roundGlasses' ? '#78350F' : '#111317';
    ctx.lineWidth = Math.max(1.5, u * 1.45);
    ctx.beginPath();
    ctx.arc(lx, eyeY, r * 0.25, 0, Math.PI * 2);
    ctx.moveTo(lx + r * 0.25, eyeY);
    ctx.lineTo(rx - r * 0.25, eyeY);
    ctx.moveTo(rx + r * 0.25, eyeY);
    ctx.arc(rx, eyeY, r * 0.25, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ch.accessory === 'goggles') {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.strokeStyle = '#111317';
    ctx.lineWidth = Math.max(1.7, u * 1.65);
    ctx.beginPath();
    ctx.arc(lx, eyeY, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx, eyeY, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (ch.accessory === 'monocle') {
    ctx.strokeStyle = '#EAB308';
    ctx.lineWidth = Math.max(1.5, u * 1.45);
    ctx.beginPath();
    ctx.arc(rx, eyeY, r * 0.26, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ch.accessory === 'headset') {
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(1.7, u * 1.55);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.05, Math.PI * 0.9, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, r * 0.16);
    ctx.lineTo(r * 0.24, r * 0.4);
    ctx.stroke();
  }

  // Mustache for Shopkeeper (cleanly between eyes and mouth at +0.10*r)
  if (ch.headgear === 'mustache') {
    ctx.fillStyle = '#27272A';
    ctx.strokeStyle = outline;
    ctx.lineWidth = Math.max(1.1, u * 1.05);
    ctx.beginPath();
    ctx.ellipse(eyeCenterX - r * 0.14, r * 0.1, r * 0.2, r * 0.08, -0.2, 0, Math.PI * 2);
    ctx.ellipse(eyeCenterX + r * 0.18, r * 0.1, r * 0.2, r * 0.08, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Earrings for Woman
  if (ch.accessory === 'earrings') {
    ctx.fillStyle = accent;
    ctx.strokeStyle = outline;
    ctx.lineWidth = Math.max(1.2, u * 1.1);
    ctx.beginPath();
    ctx.arc(-r * 0.92, r * 0.34, r * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (ch.style === 'stealth') return;

  // Animated Cartoon Mouths cleanly anchored at mouthY = +0.26 * r (max height <= 0.16 * r)
  drawCartoonMouth(ctx, eyeCenterX, mouthY, r, u, expr, speaking, time, seed, outline, mouthLevel);
}

function drawCartoonMouth(ctx, mx, my, r, u, expr, speaking, time, seed, outline, mouthLevel = null) {
  const MAX_MOUTH_H = 0.16 * r; // Strict cap so mouth NEVER overlaps eyes (-0.18*r) or chin (+1.0*r)
  const talkWave = speaking
    ? (typeof mouthLevel === 'number' && Number.isFinite(mouthLevel)
        ? Math.max(0.08, Math.min(1, mouthLevel))
        : 0.28 + Math.abs(Math.sin(time * 13.8 + seed)) * 0.72)
    : 0;

  ctx.save();
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(1.8, u * 1.75);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Talking lip-sync: ONLY open/animate neutral mouth when speaking === true
  if (speaking && talkWave > 0.42 && (expr === 'neutral' || expr === 'thinking' || expr === 'smug')) {
    const mw = r * 0.23;
    const mh = Math.min(MAX_MOUTH_H, r * (0.055 + talkWave * 0.105));
    ctx.fillStyle = '#4C0519';
    ctx.beginPath();
    ctx.ellipse(mx, my, mw, mh / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(mx, my + mh * 0.28, mw * 0.78, mh * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(mx, my, mw, mh / 2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  switch (expr) {
    case 'laughing': {
      // Non-speakers keep a warm closed happy smile; speakers open and laugh!
      if (!speaking) {
        ctx.beginPath();
        ctx.moveTo(mx - r * 0.27, my - r * 0.02);
        ctx.quadraticCurveTo(mx, my + r * 0.16, mx + r * 0.27, my - r * 0.02);
        ctx.stroke();
        break;
      }
      const mw = r * 0.3;
      const mh = Math.min(MAX_MOUTH_H, r * (0.09 + talkWave * 0.07));
      const topY = my - mh * 0.5;
      ctx.fillStyle = '#4C0519';
      ctx.beginPath();
      ctx.moveTo(mx - mw, topY);
      ctx.lineTo(mx + mw, topY);
      ctx.quadraticCurveTo(mx + mw * 0.85, topY + mh, mx, topY + mh);
      ctx.quadraticCurveTo(mx - mw * 0.85, topY + mh, mx - mw, topY);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(mx - mw, topY, mw * 2, mh * 0.32);
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.ellipse(mx, topY + mh * 0.85, mw * 0.58, mh * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(mx - mw, topY);
      ctx.lineTo(mx + mw, topY);
      ctx.quadraticCurveTo(mx + mw * 0.85, topY + mh, mx, topY + mh);
      ctx.quadraticCurveTo(mx - mw * 0.85, topY + mh, mx - mw, topY);
      ctx.closePath();
      ctx.stroke();
      break;
    }

    case 'shouting': {
      // Shouting animates wide when speaking; stays clenched tense frown when listening
      if (!speaking) {
        const mw = r * 0.25;
        const mh = Math.min(MAX_MOUTH_H * 0.8, r * 0.11);
        const topY = my - mh * 0.5;
        ctx.fillStyle = '#FFFFFF';
        roundRect(ctx, mx - mw, topY, mw * 2, mh, mh * 0.28);
        ctx.fill();
        ctx.stroke();
        break;
      }
      const mw = r * 0.28;
      const mh = Math.min(MAX_MOUTH_H, r * (0.1 + talkWave * 0.06));
      const topY = my - mh * 0.5;
      ctx.fillStyle = '#4C0519';
      roundRect(ctx, mx - mw, topY, mw * 2, mh, mh * 0.35);
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(mx - mw, topY, mw * 2, mh * 0.26);
      ctx.fillRect(mx - mw, topY + mh * 0.74, mw * 2, mh * 0.26);
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.ellipse(mx, my + mh * 0.14, mw * 0.52, mh * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      roundRect(ctx, mx - mw, topY, mw * 2, mh, mh * 0.35);
      ctx.stroke();
      break;
    }

    case 'shocked': {
      const mw = speaking ? r * 0.17 : r * 0.12;
      const mh = Math.min(MAX_MOUTH_H, speaking ? r * (0.11 + talkWave * 0.05) : r * 0.12);
      ctx.fillStyle = '#4C0519';
      ctx.beginPath();
      ctx.ellipse(mx, my, mw, mh / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      if (speaking) {
        ctx.save();
        ctx.clip();
        ctx.fillStyle = '#FB7185';
        ctx.beginPath();
        ctx.ellipse(mx, my + mh * 0.3, mw * 0.75, mh * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.ellipse(mx, my, mw, mh / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'sad': {
      // Closed drooping frown (subtle open sigh only while speaking)
      if (speaking && talkWave > 0.52) {
        const mw = r * 0.2;
        const mh = Math.min(MAX_MOUTH_H * 0.85, r * (0.06 + talkWave * 0.06));
        ctx.fillStyle = '#4C0519';
        ctx.beginPath();
        ctx.moveTo(mx - mw, my + mh * 0.35);
        ctx.quadraticCurveTo(mx, my - mh * 0.75, mx + mw, my + mh * 0.35);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(mx - r * 0.24, my + r * 0.07);
        ctx.quadraticCurveTo(mx, my - r * 0.1, mx + r * 0.24, my + r * 0.07);
        ctx.stroke();
      }
      break;
    }

    case 'angry': {
      const mw = r * 0.26;
      const mh = Math.min(MAX_MOUTH_H * 0.85, r * (speaking ? 0.09 + talkWave * 0.05 : 0.11));
      const topY = my - mh * 0.5;
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, mx - mw, topY, mw * 2, mh, mh * 0.26);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = Math.max(1.2, u * 1.1);
      ctx.beginPath();
      ctx.moveTo(mx - mw * 0.35, topY);
      ctx.lineTo(mx - mw * 0.35, topY + mh);
      ctx.moveTo(mx + mw * 0.35, topY);
      ctx.lineTo(mx + mw * 0.35, topY + mh);
      ctx.stroke();
      break;
    }

    case 'smug': {
      ctx.beginPath();
      ctx.moveTo(mx - r * 0.22, my + r * 0.03);
      ctx.quadraticCurveTo(mx + r * 0.06, my + r * 0.08, mx + r * 0.27, my - r * 0.07);
      ctx.stroke();
      break;
    }

    case 'neutral':
    default: {
      // Closed calm lip line / gentle subtle smile when listening
      ctx.beginPath();
      ctx.moveTo(mx - r * 0.21, my);
      ctx.quadraticCurveTo(mx, my + r * 0.06, mx + r * 0.21, my);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

function drawGhostBody(ctx, sx, sy, headR, u, time, shirtColor, accent, outline, sw) {
  ctx.save();
  const topY = sy - 2 * u;
  const botY = -6 * u;
  const wave = Math.sin(time * 5.2) * 3.5 * u;

  ctx.fillStyle = shirtColor;
  ctx.strokeStyle = outline;
  ctx.lineWidth = sw * 0.85;
  ctx.beginPath();
  ctx.moveTo(sx - headR * 0.72, topY);
  ctx.lineTo(sx + headR * 0.72, topY);
  ctx.quadraticCurveTo(sx + headR * 1.35, botY * 0.45, sx + headR * 1.0, botY);
  ctx.quadraticCurveTo(sx + headR * 0.48, botY - 8 * u + wave, sx, botY + 2 * u);
  ctx.quadraticCurveTo(sx - headR * 0.48, botY - 8 * u - wave, sx - headR * 1.0, botY);
  ctx.quadraticCurveTo(sx - headR * 1.35, botY * 0.45, sx - headR * 0.72, topY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCape(ctx, sx, sy, hy, u, time, accent, outline) {
  const flutter = Math.sin(time * 6.5) * 6 * u;
  ctx.save();
  ctx.fillStyle = accent;
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(1.8, 2.2 * u);
  ctx.beginPath();
  ctx.moveTo(sx - 2 * u, sy + 2 * u);
  ctx.quadraticCurveTo(sx - 22 * u, (sy + hy) / 2, sx - 28 * u + flutter, hy + 18 * u);
  ctx.lineTo(sx - 8 * u + flutter * 0.4, hy + 16 * u);
  ctx.lineTo(sx + 2 * u, sy + 6 * u);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawKatana(ctx, sx, sy, u, accent, outline) {
  ctx.save();
  ctx.translate(sx - 5 * u, sy + 4 * u);
  ctx.rotate(-0.62);
  ctx.strokeStyle = outline;
  ctx.lineWidth = 4.6 * u;
  ctx.beginPath();
  ctx.moveTo(0, -24 * u);
  ctx.lineTo(0, 32 * u);
  ctx.stroke();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.6 * u;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -24 * u);
  ctx.stroke();
  ctx.strokeStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 32 * u);
  ctx.stroke();
  ctx.restore();
}

function drawBackpack(ctx, sx, sy, u, accent, outline) {
  ctx.save();
  ctx.fillStyle = accent;
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(1.8, 2.0 * u);
  roundRect(ctx, sx - 17 * u, sy + 1 * u, 12 * u, 20 * u, 4 * u);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCane(ctx, hx, hy, u, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.2 * u;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hx - 4 * u, hy);
  ctx.quadraticCurveTo(hx, hy - 5 * u, hx + 4 * u, hy);
  ctx.lineTo(hx + 4 * u, 0);
  ctx.stroke();
  ctx.restore();
}

function drawNotebook(ctx, hx, hy, u, accent, outline) {
  ctx.save();
  ctx.translate(hx + 2 * u, hy);
  ctx.rotate(-0.2);
  ctx.fillStyle = accent;
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(1.4, 1.8 * u);
  roundRect(ctx, -4.5 * u, -6.5 * u, 10 * u, 13 * u, 2 * u);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
