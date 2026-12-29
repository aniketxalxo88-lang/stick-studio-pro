// Modular Canvas Stickman Rig: 24 distinct characters, breathing, blinking, lip-sync, 8 poses

import { getCharacter } from '../data/characters.js';

function getBlinkAmount(time, seed = 0) {
  const period = 3.2 + (seed % 7) * 0.25;
  const phase = (time + seed * 1.13) % period;
  if (phase < 0.14) {
    return Math.sin((phase / 0.14) * Math.PI);
  }
  // Occasional quick double blink
  if (seed % 3 === 0 && phase > 0.22 && phase < 0.34) {
    return Math.sin(((phase - 0.22) / 0.12) * Math.PI);
  }
  return 0;
}

function getPoseAngles(pose, t, speaking) {
  const wave = Math.sin(t * 3.8);
  const fast = Math.sin(t * 9.5);
  const talkPulse = speaking ? Math.sin(t * 8.2) * 0.16 : 0;

  switch (pose) {
    case 'thinking':
      return {
        torsoLean: -0.05,
        headTilt: 0.14 + Math.sin(t * 1.5) * 0.04,
        hipDrop: 0,
        lUpperArm: 0.55,
        lForeArm: -1.1,
        rUpperArm: -0.95,
        rForeArm: -1.45 + Math.sin(t * 2.1) * 0.05,
        lLeg: -0.14,
        lKnee: 0.08,
        rLeg: 0.14,
        rKnee: 0.06,
        expr: 'thinking',
      };
    case 'pointing':
      return {
        torsoLean: 0.07,
        headTilt: -0.04,
        hipDrop: 0,
        lUpperArm: 0.45,
        lForeArm: 0.3,
        rUpperArm: -1.42 + Math.sin(t * 3.2) * 0.07,
        rForeArm: -0.18 + talkPulse * 0.35,
        lLeg: -0.18,
        lKnee: 0.08,
        rLeg: 0.2,
        rKnee: 0.04,
        expr: 'confident',
      };
    case 'happy':
      return {
        torsoLean: 0,
        headTilt: Math.sin(t * 4.5) * 0.08,
        hipDrop: Math.abs(Math.sin(t * 5.2)) * -0.06,
        lUpperArm: -2.25 + wave * 0.18,
        lForeArm: -0.35,
        rUpperArm: -2.35 - wave * 0.18,
        rForeArm: -0.35,
        lLeg: -0.22,
        lKnee: 0.08,
        rLeg: 0.22,
        rKnee: 0.08,
        expr: 'happy',
      };
    case 'angry':
      return {
        torsoLean: 0.12,
        headTilt: -0.08,
        hipDrop: 0.03,
        lUpperArm: 0.72 + Math.sin(t * 10) * 0.06,
        lForeArm: -0.95,
        rUpperArm: -0.78 - Math.sin(t * 10) * 0.06,
        rForeArm: -0.85 + talkPulse,
        lLeg: -0.26,
        lKnee: 0.12,
        rLeg: 0.24,
        rKnee: 0.08,
        expr: 'angry',
      };
    case 'shocked':
      return {
        torsoLean: -0.14,
        headTilt: -0.06 + Math.sin(t * 14) * 0.02,
        hipDrop: -0.04,
        lUpperArm: -1.85 + Math.sin(t * 6) * 0.08,
        lForeArm: -0.5,
        rUpperArm: -1.9 - Math.sin(t * 6) * 0.08,
        rForeArm: -0.45,
        lLeg: -0.28,
        lKnee: 0.14,
        rLeg: 0.28,
        rKnee: 0.14,
        expr: 'shocked',
      };
    case 'walking': {
      const s = Math.sin(t * 5.2);
      return {
        torsoLean: 0.09,
        headTilt: Math.sin(t * 5.2) * 0.03,
        hipDrop: Math.abs(Math.cos(t * 5.2)) * -0.045,
        lUpperArm: s * 0.55 + 0.12,
        lForeArm: -0.35,
        rUpperArm: -s * 0.55 - 0.12,
        rForeArm: -0.35,
        lLeg: -s * 0.46,
        lKnee: Math.max(0, s * 0.45),
        rLeg: s * 0.46,
        rKnee: Math.max(0, -s * 0.45),
        expr: 'neutral',
      };
    }
    case 'running':
      return {
        torsoLean: 0.28,
        headTilt: -0.08,
        hipDrop: Math.abs(Math.cos(t * 9.5)) * -0.08,
        lUpperArm: fast * 0.92 + 0.2,
        lForeArm: -1.15,
        rUpperArm: -fast * 0.92 - 0.2,
        rForeArm: -1.15,
        lLeg: -fast * 0.72,
        lKnee: Math.max(0.15, fast * 0.75 + 0.2),
        rLeg: fast * 0.72,
        rKnee: Math.max(0.15, -fast * 0.75 + 0.2),
        expr: 'determined',
      };
    case 'explaining':
    default:
      return {
        torsoLean: 0.02,
        headTilt: Math.sin(t * 2.2) * 0.045,
        hipDrop: 0,
        lUpperArm: 0.6 + Math.sin(t * 2.9) * 0.16 + talkPulse,
        lForeArm: -0.75 + Math.cos(t * 3.4) * 0.22,
        rUpperArm: -0.72 - Math.cos(t * 3.1) * 0.22 - talkPulse,
        rForeArm: -0.68 + Math.sin(t * 4.2) * 0.25,
        lLeg: -0.17,
        lKnee: 0.05,
        rLeg: 0.17,
        rKnee: 0.05,
        expr: 'neutral',
      };
  }
}

export function drawStickman(ctx, options) {
  const {
    charId = 'classic-man',
    x = 0,
    y = 0, // foot baseline Y
    height = 220,
    pose = 'explaining',
    time = 0,
    facing = 1, // 1 = facing right, -1 = facing left
    inkOverride = 'auto',
    strokeMultiplier = 1.0,
    bgIsDark = false,
    speaking = false,
    dimmed = false,
    seed = 1,
  } = options;

  const ch = getCharacter(charId);
  const scaleH = height * (ch.scale || 1.0);
  const u = scaleH / 100; // canonical unit (character is 100u tall)

  const baseInk =
    inkOverride && inkOverride !== 'auto'
      ? inkOverride
      : ch.style === 'neon'
        ? '#00F0FF'
        : ch.style === 'ghost'
          ? bgIsDark
            ? '#E2E8F0'
            : '#475569'
          : ch.style === 'shadow'
            ? bgIsDark
              ? '#05070C'
              : '#111318'
            : bgIsDark
              ? '#F1F5F9'
              : ch.defaultColor || '#1E242B';

  const accent = ch.accent || '#FF6B35';
  const strokeW = Math.max(2, u * 4.2 * strokeMultiplier);
  const p = getPoseAngles(pose, time + seed * 0.17, speaking);

  // Subtle breathing motion
  const breath = Math.sin(time * 2.1 + seed) * u * 1.15;
  const ghostFloat = ch.style === 'ghost' ? Math.sin(time * 3.0 + seed) * u * 4.2 : 0;

  ctx.save();
  ctx.translate(x, y + ghostFloat);
  if (dimmed) ctx.globalAlpha = 0.72;

  // Ground contact shadow
  ctx.save();
  ctx.fillStyle = bgIsDark ? 'rgba(0,0,0,0.45)' : 'rgba(15,23,42,0.14)';
  const shadowRx = (pose === 'running' ? 24 : 18) * u;
  ctx.beginPath();
  ctx.ellipse(0, -ghostFloat, shadowRx, 3.6 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.scale(facing, 1);

  if (ch.style === 'neon') {
    ctx.shadowColor = baseInk;
    ctx.shadowBlur = 12;
  } else if (ch.style === 'shadow' && bgIsDark) {
    ctx.shadowColor = accent;
    ctx.shadowBlur = 10;
  }

  // Canonical anchor points
  const hipX = 0;
  const hipY = (-36 + p.hipDrop * 100) * u + breath * 0.2;
  const torsoLen = 30 * u;
  const shoulderX = hipX + Math.sin(p.torsoLean) * torsoLen;
  const shoulderY = hipY - Math.cos(p.torsoLean) * torsoLen - breath * 0.6;
  const neckY = shoulderY - 4 * u;
  const headR = (ch.id === 'kid' ? 14.5 : 13.2) * u;
  const headX = shoulderX + Math.sin(p.torsoLean + p.headTilt) * (headR + 3 * u);
  const headY = neckY - headR + breath * 0.15;

  const upperArmLen = 15.5 * u;
  const foreArmLen = 14.5 * u;
  const thighLen = 18.5 * u;
  const calfLen = 18.5 * u;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Cape / Katana behind body
  if (ch.outfit === 'cape') {
    drawCape(ctx, shoulderX, shoulderY, hipY, u, time, accent);
  }
  if (ch.accessory === 'katana') {
    drawKatana(ctx, shoulderX, shoulderY, u, baseInk, accent);
  }
  if (ch.accessory === 'backpack') {
    drawBackpack(ctx, shoulderX, shoulderY, u, accent, baseInk);
  }

  // Ghost tail vs Legs
  if (ch.style === 'ghost') {
    drawGhostBody(ctx, shoulderX, shoulderY, headR, u, time, baseInk, accent, strokeW);
  } else {
    // Draw back leg first
    drawLeg(ctx, hipX, hipY, thighLen, calfLen, p.lLeg, p.lKnee, baseInk, strokeW * 1.02, ch.outfit === 'shorts');
    drawLeg(ctx, hipX, hipY, thighLen, calfLen, p.rLeg, p.rKnee, baseInk, strokeW * 1.02, ch.outfit === 'shorts');

    // Back arm
    const lHand = drawArm(ctx, shoulderX, shoulderY, upperArmLen, foreArmLen, p.lUpperArm, p.lForeArm, baseInk, strokeW * 0.94, false, accent);

    // Optional grandpa cane / student notebook on back hand
    if (ch.accessory === 'caneGlasses') {
      drawCane(ctx, lHand.x, lHand.y, u, '#78350F');
    }

    // Torso spine
    ctx.strokeStyle = baseInk;
    ctx.lineWidth = strokeW * 1.15;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(shoulderX, shoulderY);
    ctx.stroke();

    // Outfit layered over torso
    drawOutfit(ctx, ch, hipX, hipY, shoulderX, shoulderY, u, baseInk, accent, bgIsDark, strokeW, time);

    // Front arm
    const rHand = drawArm(ctx, shoulderX, shoulderY, upperArmLen, foreArmLen, p.rUpperArm, p.rForeArm, baseInk, strokeW * 0.94, ch.accessory === 'wristbands', accent);

    if (ch.accessory === 'notebook') {
      drawNotebook(ctx, rHand.x, rHand.y, u, accent, baseInk);
    }
    if (ch.accessory === 'lanyard') {
      // Drawn inside outfit cleanly
    }
  }

  // Head
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(p.headTilt + p.torsoLean * 0.45);

  const headFill =
    ch.style === 'shadow'
      ? '#090B10'
      : ch.style === 'neon'
        ? '#0D1526'
        : ch.style === 'robot'
          ? '#CBD5E1'
          : ch.style === 'ghost'
            ? bgIsDark
              ? 'rgba(241,245,249,0.92)'
              : 'rgba(255,255,255,0.95)'
            : ch.style === 'stealth'
              ? '#181C24'
              : '#FFFFFF';

  ctx.fillStyle = headFill;
  ctx.strokeStyle = ch.style === 'shadow' && bgIsDark ? accent : baseInk;
  ctx.lineWidth = strokeW * 0.88;

  if (ch.style === 'robot') {
    roundRect(ctx, -headR * 1.05, -headR * 0.92, headR * 2.1, headR * 1.84, headR * 0.38);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Shadow blur off for crisp facial details
  const prevShadow = ctx.shadowBlur;
  if (ch.style !== 'neon') ctx.shadowBlur = 0;

  // Headgear / Hair behind/around top
  drawHeadgear(ctx, ch, headR, u, baseInk, accent, strokeW);

  // Face (eyes, blink, brows, mouth/lip-sync, glasses/visor/mask)
  drawFace(ctx, ch, headR, u, p.expr, time, seed, speaking, baseInk, accent);

  ctx.shadowBlur = prevShadow;
  ctx.restore();

  ctx.restore();
}

function drawLeg(ctx, hx, hy, thigh, calf, angle, kneeBend, color, lw, hasShorts) {
  const kx = hx + Math.sin(angle) * thigh;
  const ky = hy + Math.cos(angle) * thigh;
  const fx = kx + Math.sin(angle - kneeBend) * calf;
  const fy = ky + Math.cos(angle - kneeBend) * calf;

  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(kx, ky);
  ctx.lineTo(fx, fy);
  ctx.stroke();

  if (hasShorts) {
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = lw * 1.7;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + (kx - hx) * 0.45, hy + (ky - hy) * 0.45);
    ctx.stroke();
    ctx.strokeStyle = color;
  }

  // Crisp foot nub
  ctx.lineWidth = lw * 0.9;
  ctx.beginPath();
  ctx.moveTo(fx, fy);
  ctx.lineTo(fx + lw * 1.35, fy);
  ctx.stroke();
}

function drawArm(ctx, sx, sy, upperLen, foreLen, upperAng, foreDelta, color, lw, wristband, accent) {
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
    ctx.lineWidth = lw * 1.5;
    ctx.beginPath();
    ctx.moveTo(ex + (hx - ex) * 0.72, ey + (hy - ey) * 0.72);
    ctx.lineTo(ex + (hx - ex) * 0.9, ey + (hy - ey) * 0.9);
    ctx.stroke();
  }

  // Hand dot
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(hx, hy, lw * 0.62, 0, Math.PI * 2);
  ctx.fill();

  return { x: hx, y: hy };
}

function drawOutfit(ctx, ch, hx, hy, sx, sy, u, ink, accent, bgIsDark, sw) {
  const cx = (hx + sx) / 2;
  const cy = (hy + sy) / 2;
  const ang = Math.atan2(sx - hx, hy - sy);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);

  const w = 13 * u;
  const h = 29 * u;

  switch (ch.outfit) {
    case 'suit':
    case 'tuxedo':
      ctx.fillStyle = ch.outfit === 'tuxedo' ? '#111827' : '#1E293B';
      ctx.strokeStyle = ink;
      ctx.lineWidth = sw * 0.45;
      roundRect(ctx, -w * 0.72, -h * 0.48, w * 1.44, h * 1.02, 3 * u);
      ctx.fill();
      ctx.stroke();
      // Crisp shirt V
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-w * 0.34, -h * 0.48);
      ctx.lineTo(w * 0.34, -h * 0.48);
      ctx.lineTo(0, -h * 0.05);
      ctx.closePath();
      ctx.fill();
      if (ch.accessory === 'tie') {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.moveTo(-1.8 * u, -h * 0.42);
        ctx.lineTo(1.8 * u, -h * 0.42);
        ctx.lineTo(2.4 * u, h * 0.1);
        ctx.lineTo(0, h * 0.28);
        ctx.lineTo(-2.4 * u, h * 0.1);
        ctx.closePath();
        ctx.fill();
      } else {
        // Gold bowtie / pocket square
        ctx.fillStyle = accent;
        ctx.fillRect(-3.2 * u, -h * 0.46, 6.4 * u, 2.8 * u);
      }
      break;

    case 'dress':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-w * 0.55, -h * 0.46);
      ctx.lineTo(w * 0.55, -h * 0.46);
      ctx.lineTo(w * 1.1, h * 0.7);
      ctx.lineTo(-w * 1.1, h * 0.7);
      ctx.closePath();
      ctx.fill();
      break;

    case 'shirt':
      ctx.fillStyle = '#E2E8F0';
      roundRect(ctx, -w * 0.62, -h * 0.45, w * 1.24, h * 0.9, 2.5 * u);
      ctx.fill();
      // Lanyard badge
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.moveTo(-3 * u, -h * 0.45);
      ctx.lineTo(0, -h * 0.02);
      ctx.lineTo(3 * u, -h * 0.45);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-2.6 * u, -h * 0.02, 5.2 * u, 6.2 * u);
      ctx.fillStyle = accent;
      ctx.fillRect(-2.6 * u, -h * 0.02, 5.2 * u, 2 * u);
      break;

    case 'vest':
    case 'cardigan':
      ctx.fillStyle = ch.outfit === 'vest' ? '#64748B' : '#B45309';
      roundRect(ctx, -w * 0.68, -h * 0.46, w * 1.36, h * 0.94, 3 * u);
      ctx.fill();
      ctx.fillStyle = '#F1F5F9';
      ctx.fillRect(-2.2 * u, -h * 0.46, 4.4 * u, h * 0.9);
      break;

    case 'jersey':
      ctx.fillStyle = accent;
      roundRect(ctx, -w * 0.68, -h * 0.46, w * 1.36, h * 0.92, 3 * u);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${Math.round(8.5 * u)}px "Inter", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('10', 0, 0);
      break;

    case 'hoodie':
      ctx.fillStyle = accent;
      roundRect(ctx, -w * 0.72, -h * 0.46, w * 1.44, h * 0.96, 4 * u);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.3 * u;
      ctx.beginPath();
      ctx.moveTo(-2.5 * u, -h * 0.42);
      ctx.lineTo(-2.5 * u, -h * 0.1);
      ctx.moveTo(2.5 * u, -h * 0.42);
      ctx.lineTo(2.5 * u, -h * 0.1);
      ctx.stroke();
      break;

    case 'labCoat':
    case 'doctorCoat':
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = ink;
      ctx.lineWidth = sw * 0.42;
      ctx.beginPath();
      ctx.moveTo(-w * 0.72, -h * 0.48);
      ctx.lineTo(w * 0.72, -h * 0.48);
      ctx.lineTo(w * 0.88, h * 0.68);
      ctx.lineTo(-w * 0.88, h * 0.68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (ch.accessory === 'stethoscope') {
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 1.8 * u;
        ctx.beginPath();
        ctx.arc(0, -h * 0.25, 4.5 * u, Math.PI, 0, true);
        ctx.stroke();
        ctx.fillStyle = '#94A3B8';
        ctx.beginPath();
        ctx.arc(4.5 * u, -h * 0.08, 2.2 * u, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = accent;
        ctx.fillRect(1.5 * u, -h * 0.2, 4.2 * u, 5 * u);
      }
      break;

    case 'tweed':
      ctx.fillStyle = '#785A3D';
      roundRect(ctx, -w * 0.7, -h * 0.46, w * 1.4, h * 0.96, 3 * u);
      ctx.fill();
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.moveTo(-3 * u, -h * 0.46);
      ctx.lineTo(3 * u, -h * 0.46);
      ctx.lineTo(0, -h * 0.08);
      ctx.closePath();
      ctx.fill();
      break;

    case 'polo':
      ctx.fillStyle = accent;
      roundRect(ctx, -w * 0.65, -h * 0.46, w * 1.3, h * 0.88, 3 * u);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-3.5 * u, -h * 0.46, 7 * u, 3 * u);
      break;

    case 'apron':
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, -w * 0.6, -h * 0.46, w * 1.2, h * 0.82, 2.5 * u);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(-w * 0.56, -h * 0.12, w * 1.12, h * 0.72);
      // Bowtie
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-3 * u, -h * 0.46, 6 * u, 2.5 * u);
      break;

    case 'uniform':
      ctx.fillStyle = '#1D4ED8';
      roundRect(ctx, -w * 0.72, -h * 0.46, w * 1.44, h * 0.96, 3 * u);
      ctx.fill();
      // Belt
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-w * 0.72, h * 0.25, w * 1.44, 3.8 * u);
      // Gold badge
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(3.5 * u, -h * 0.2, 2.5 * u, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'chefCoat':
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.4 * u;
      roundRect(ctx, -w * 0.76, -h * 0.46, w * 1.52, h * 0.96, 3 * u);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1E293B';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(-2.5 * u, -h * 0.22 + i * 6.5 * u, 1.3 * u, 0, Math.PI * 2);
        ctx.arc(2.5 * u, -h * 0.22 + i * 6.5 * u, 1.3 * u, 0, Math.PI * 2);
        ctx.fill();
      }
      if (ch.accessory === 'scarf') {
        ctx.fillStyle = accent;
        ctx.fillRect(-5 * u, -h * 0.47, 10 * u, 3.4 * u);
      }
      break;

    case 'cape':
      ctx.fillStyle = '#1E3A8A';
      roundRect(ctx, -w * 0.74, -h * 0.46, w * 1.48, h * 0.95, 3 * u);
      ctx.fill();
      // Emblem diamond
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.3);
      ctx.lineTo(5 * u, -h * 0.14);
      ctx.lineTo(0, h * 0.04);
      ctx.lineTo(-5 * u, -h * 0.14);
      ctx.closePath();
      ctx.fill();
      break;

    case 'shinobi':
      ctx.fillStyle = '#111827';
      roundRect(ctx, -w * 0.68, -h * 0.46, w * 1.36, h * 0.94, 3 * u);
      ctx.fill();
      // Red sash belt
      ctx.fillStyle = accent;
      ctx.fillRect(-w * 0.68, h * 0.2, w * 1.36, 4.2 * u);
      break;

    case 'cyberJacket':
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = '#00F0FF';
      ctx.lineWidth = 1.6 * u;
      roundRect(ctx, -w * 0.78, -h * 0.48, w * 1.56, h * 0.95, 3 * u);
      ctx.fill();
      ctx.stroke();
      // Glowing seam
      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.45);
      ctx.lineTo(0, h * 0.45);
      ctx.stroke();
      break;

    case 'trenchCoat':
      ctx.fillStyle = '#090B10';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.4 * u;
      ctx.beginPath();
      ctx.moveTo(-w * 0.75, -h * 0.48);
      ctx.lineTo(w * 0.75, -h * 0.48);
      ctx.lineTo(w * 1.05, h * 0.72);
      ctx.lineTo(-w * 1.05, h * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'chassis':
      ctx.fillStyle = '#64748B';
      ctx.strokeStyle = ink;
      ctx.lineWidth = sw * 0.45;
      roundRect(ctx, -w * 0.85, -h * 0.48, w * 1.7, h * 0.96, 4 * u);
      ctx.fill();
      ctx.stroke();
      // Chest LED bars
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-5.2 * u, -h * 0.24, 10.4 * u, 9 * u);
      ctx.fillStyle = accent;
      ctx.fillRect(-3.6 * u, -h * 0.14, 7.2 * u, 2.2 * u);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-3.6 * u, 0.2 * u, 4.5 * u, 2.2 * u);
      break;

    case 'shorts':
      ctx.fillStyle = accent;
      roundRect(ctx, -w * 0.62, -h * 0.44, w * 1.24, h * 0.78, 3 * u);
      ctx.fill();
      break;

    default:
      if (!bgIsDark && ch.id === 'classic-man') {
        // Classic minimalist stickman look
      } else {
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.22;
        roundRect(ctx, -w * 0.52, -h * 0.42, w * 1.04, h * 0.8, 3 * u);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      break;
  }

  ctx.restore();
}

function drawHeadgear(ctx, ch, r, u, ink, accent, sw) {
  ctx.save();
  switch (ch.headgear) {
    case 'shortHair':
    case 'neatPart':
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(0, -r * 0.14, r * 1.03, Math.PI * 1.02, Math.PI * 1.98);
      ctx.closePath();
      ctx.fill();
      break;

    case 'slickHair':
      ctx.fillStyle = '#18181B';
      ctx.beginPath();
      ctx.moveTo(-r * 1.02, -r * 0.1);
      ctx.quadraticCurveTo(-r * 0.3, -r * 1.45, r * 1.08, -r * 0.55);
      ctx.lineTo(r * 0.92, -r * 0.1);
      ctx.closePath();
      ctx.fill();
      break;

    case 'bobHair':
      ctx.fillStyle = '#27202A';
      ctx.beginPath();
      ctx.arc(0, -r * 0.12, r * 1.12, Math.PI * 0.78, Math.PI * 2.12);
      ctx.lineTo(r * 1.12, r * 0.65);
      ctx.lineTo(r * 0.72, r * 0.48);
      ctx.arc(0, -r * 0.1, r * 0.92, 0, Math.PI, true);
      ctx.lineTo(-r * 0.76, r * 0.58);
      ctx.lineTo(-r * 1.14, r * 0.65);
      ctx.closePath();
      ctx.fill();
      break;

    case 'ponytail':
      ctx.fillStyle = '#332924';
      ctx.beginPath();
      ctx.arc(0, -r * 0.15, r * 1.04, Math.PI * 0.98, Math.PI * 2.02);
      ctx.fill();
      // Ponytail arc back
      ctx.beginPath();
      ctx.ellipse(-r * 1.15, -r * 0.05, r * 0.42, r * 0.7, 0.35, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'bunGray':
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath();
      ctx.arc(0, -r * 0.12, r * 1.04, Math.PI * 0.98, Math.PI * 2.02);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-r * 0.75, -r * 0.85, r * 0.46, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'baldGray':
      ctx.fillStyle = '#94A3B8';
      ctx.beginPath();
      ctx.arc(-r * 0.85, -r * 0.1, r * 0.35, Math.PI * 0.5, Math.PI * 1.5);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(r * 0.85, -r * 0.1, r * 0.35, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.fill();
      break;

    case 'curlySide':
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.arc(-r * 0.9, -r * 0.2, r * 0.44, 0, Math.PI * 2);
      ctx.arc(r * 0.9, -r * 0.2, r * 0.44, 0, Math.PI * 2);
      ctx.arc(-r * 0.75, -r * 0.65, r * 0.36, 0, Math.PI * 2);
      ctx.arc(r * 0.75, -r * 0.65, r * 0.36, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'messyHair':
    case 'spikyHair':
      ctx.fillStyle = ch.headgear === 'spikyHair' ? '#475569' : '#1E293B';
      ctx.beginPath();
      ctx.moveTo(-r * 1.0, -r * 0.18);
      ctx.lineTo(-r * 0.7, -r * 1.25);
      ctx.lineTo(-r * 0.25, -r * 0.88);
      ctx.lineTo(0.1 * r, -r * 1.4);
      ctx.lineTo(r * 0.45, -r * 0.9);
      ctx.lineTo(r * 0.9, -r * 1.15);
      ctx.lineTo(r * 1.0, -r * 0.15);
      ctx.closePath();
      ctx.fill();
      break;

    case 'cap':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, -r * 0.22, r * 1.05, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(0, -r * 0.32, r * 1.5, r * 0.24);
      break;

    case 'headband':
      ctx.fillStyle = accent;
      ctx.fillRect(-r * 1.02, -r * 0.62, r * 2.04, r * 0.3);
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, -r * 0.46);
      ctx.lineTo(-r * 1.65, -r * 0.2);
      ctx.lineTo(-r * 1.45, r * 0.12);
      ctx.lineTo(-r * 0.92, -r * 0.3);
      ctx.closePath();
      ctx.fill();
      break;

    case 'topHat':
      ctx.fillStyle = '#111827';
      ctx.fillRect(-r * 1.32, -r * 0.82, r * 2.64, r * 0.24);
      roundRect(ctx, -r * 0.82, -r * 2.1, r * 1.64, r * 1.36, 2 * u);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(-r * 0.82, -r * 1.02, r * 1.64, r * 0.22);
      break;

    case 'policeCap':
      ctx.fillStyle = '#1E3A8A';
      ctx.beginPath();
      ctx.moveTo(-r * 1.15, -r * 0.58);
      ctx.lineTo(r * 1.15, -r * 0.58);
      ctx.lineTo(r * 1.32, -r * 1.18);
      ctx.lineTo(-r * 1.25, -r * 1.18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-r * 0.8, -r * 0.62, r * 2.05, r * 0.2);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, -r * 0.92, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'chefHat':
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = sw * 0.36;
      ctx.beginPath();
      ctx.arc(-r * 0.52, -r * 1.48, r * 0.52, 0, Math.PI * 2);
      ctx.arc(0, -r * 1.68, r * 0.58, 0, Math.PI * 2);
      ctx.arc(r * 0.52, -r * 1.48, r * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-r * 0.88, -r * 1.38, r * 1.76, r * 0.72);
      ctx.strokeRect(-r * 0.88, -r * 1.38, r * 1.76, r * 0.72);
      break;

    case 'headphones':
      ctx.strokeStyle = accent;
      ctx.lineWidth = sw * 0.75;
      ctx.beginPath();
      ctx.arc(0, -r * 0.05, r * 1.18, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      roundRect(ctx, -r * 1.38, -r * 0.38, r * 0.42, r * 0.78, 2 * u);
      ctx.fill();
      roundRect(ctx, r * 0.96, -r * 0.38, r * 0.42, r * 0.78, 2 * u);
      ctx.fill();
      break;

    case 'heroMask':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, -r * 0.1, r * 1.04, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(-r * 0.98, -r * 0.32, r * 1.96, r * 0.38);
      break;

    case 'ninjaWrap':
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(0, -r * 0.1, r * 1.05, Math.PI, 0);
      ctx.fill();
      // Forehead headband
      ctx.fillStyle = accent;
      ctx.fillRect(-r * 1.02, -r * 0.56, r * 2.04, r * 0.24);
      ctx.beginPath();
      ctx.moveTo(-r * 0.96, -r * 0.44);
      ctx.lineTo(-r * 1.7, -r * 0.65);
      ctx.lineTo(-r * 1.5, -r * 0.25);
      ctx.closePath();
      ctx.fill();
      break;

    case 'mohawk':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, -r * 0.85);
      ctx.lineTo(-r * 0.2, -r * 1.72);
      ctx.lineTo(r * 0.15, -r * 1.15);
      ctx.lineTo(r * 0.45, -r * 1.65);
      ctx.lineTo(r * 0.7, -r * 0.75);
      ctx.closePath();
      ctx.fill();
      break;

    case 'horns':
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-r * 0.65, -r * 0.62);
      ctx.lineTo(-r * 1.05, -r * 1.65);
      ctx.lineTo(-r * 0.18, -r * 0.92);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(r * 0.65, -r * 0.62);
      ctx.lineTo(r * 1.05, -r * 1.65);
      ctx.lineTo(r * 0.18, -r * 0.92);
      ctx.closePath();
      ctx.fill();
      break;

    case 'antenna':
      ctx.strokeStyle = ink;
      ctx.lineWidth = sw * 0.55;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.92);
      ctx.lineTo(0, -r * 1.65);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, -r * 1.72, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
      break;

    default:
      break;
  }
  ctx.restore();
}

function drawFace(ctx, ch, r, u, expr, time, seed, speaking, ink, accent) {
  const blink = getBlinkAmount(time, seed);
  const eyeScaleY = Math.max(0.12, 1 - blink * 0.92);
  const eyeOffsetX = r * 0.28;
  const eyeCenterX = r * 0.14;
  const eyeY = -r * 0.08;

  const isDarkHead = ch.style === 'shadow' || ch.style === 'neon' || ch.style === 'stealth';
  const featureColor = ch.style === 'shadow' ? accent : ch.style === 'neon' ? '#00F0FF' : isDarkHead ? '#FFFFFF' : '#111827';

  // Eyes / Visors
  if (ch.accessory === 'cyberVisor' || ch.accessory === 'visor') {
    ctx.fillStyle = accent;
    roundRect(ctx, -r * 0.25, eyeY - r * 0.2, r * 1.25, r * 0.38, r * 0.12);
    ctx.fill();
  } else {
    ctx.fillStyle = featureColor;
    const eyeR = (expr === 'shocked' ? 0.17 : 0.13) * r;
    [eyeCenterX - eyeOffsetX, eyeCenterX + eyeOffsetX].forEach((ex) => {
      ctx.save();
      ctx.translate(ex, eyeY);
      ctx.scale(1, eyeScaleY);
      ctx.beginPath();
      ctx.arc(0, 0, eyeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // Eyebrows
  if (expr === 'angry' || expr === 'thinking' || expr === 'determined' || expr === 'shocked') {
    ctx.strokeStyle = featureColor;
    ctx.lineWidth = Math.max(1.5, u * 1.6);
    ctx.beginPath();
    if (expr === 'angry' || expr === 'determined') {
      ctx.moveTo(eyeCenterX - eyeOffsetX - r * 0.18, eyeY - r * 0.34);
      ctx.lineTo(eyeCenterX - eyeOffsetX + r * 0.18, eyeY - r * 0.2);
      ctx.moveTo(eyeCenterX + eyeOffsetX - r * 0.18, eyeY - r * 0.2);
      ctx.lineTo(eyeCenterX + eyeOffsetX + r * 0.18, eyeY - r * 0.34);
    } else if (expr === 'thinking') {
      ctx.moveTo(eyeCenterX - eyeOffsetX - r * 0.15, eyeY - r * 0.26);
      ctx.lineTo(eyeCenterX - eyeOffsetX + r * 0.16, eyeY - r * 0.3);
      ctx.moveTo(eyeCenterX + eyeOffsetX - r * 0.15, eyeY - r * 0.38);
      ctx.lineTo(eyeCenterX + eyeOffsetX + r * 0.18, eyeY - r * 0.34);
    } else if (expr === 'shocked') {
      ctx.moveTo(eyeCenterX - eyeOffsetX - r * 0.18, eyeY - r * 0.42);
      ctx.lineTo(eyeCenterX - eyeOffsetX + r * 0.16, eyeY - r * 0.46);
      ctx.moveTo(eyeCenterX + eyeOffsetX - r * 0.16, eyeY - r * 0.46);
      ctx.lineTo(eyeCenterX + eyeOffsetX + r * 0.18, eyeY - r * 0.42);
    }
    ctx.stroke();
  }

  // Glasses / Goggles / Monocle / Headset
  if (ch.accessory === 'glasses' || ch.accessory === 'roundGlasses' || ch.accessory === 'caneGlasses') {
    ctx.strokeStyle = ch.accessory === 'roundGlasses' ? '#78350F' : '#1E293B';
    ctx.lineWidth = Math.max(1.2, u * 1.15);
    ctx.beginPath();
    ctx.arc(eyeCenterX - eyeOffsetX, eyeY, r * 0.24, 0, Math.PI * 2);
    ctx.moveTo(eyeCenterX - eyeOffsetX + r * 0.24, eyeY);
    ctx.lineTo(eyeCenterX + eyeOffsetX - r * 0.24, eyeY);
    ctx.moveTo(eyeCenterX + eyeOffsetX + r * 0.24, eyeY);
    ctx.arc(eyeCenterX + eyeOffsetX, eyeY, r * 0.24, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ch.accessory === 'goggles') {
    ctx.fillStyle = 'rgba(6, 182, 212, 0.28)';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = Math.max(1.4, u * 1.3);
    ctx.beginPath();
    ctx.arc(eyeCenterX - eyeOffsetX, eyeY, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(eyeCenterX + eyeOffsetX, eyeY, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (ch.accessory === 'monocle') {
    ctx.strokeStyle = '#EAB308';
    ctx.lineWidth = Math.max(1.2, u * 1.2);
    ctx.beginPath();
    ctx.arc(eyeCenterX + eyeOffsetX, eyeY, r * 0.27, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(eyeCenterX + eyeOffsetX + r * 0.25, eyeY + r * 0.1);
    ctx.lineTo(eyeCenterX + eyeOffsetX + r * 0.35, eyeY + r * 0.85);
    ctx.stroke();
  } else if (ch.accessory === 'headset') {
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(1.4, u * 1.3);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.05, Math.PI * 0.9, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.9, r * 0.25);
    ctx.lineTo(r * 0.25, r * 0.48);
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(r * 0.25, r * 0.48, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mustache for Shopkeeper
  if (ch.headgear === 'mustache') {
    ctx.fillStyle = '#27272A';
    ctx.beginPath();
    ctx.ellipse(eyeCenterX - r * 0.14, r * 0.26, r * 0.22, r * 0.1, -0.25, 0, Math.PI * 2);
    ctx.ellipse(eyeCenterX + r * 0.18, r * 0.26, r * 0.22, r * 0.1, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  // Earrings for Woman
  if (ch.accessory === 'earrings') {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(-r * 0.92, r * 0.35, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mouth + speaking lip-sync
  const mouthX = eyeCenterX;
  const mouthY = r * 0.44;
  ctx.strokeStyle = featureColor;
  ctx.fillStyle = featureColor;
  ctx.lineWidth = Math.max(1.5, u * 1.5);

  if (ch.style === 'stealth') {
    // Ninja wears face mask; no mouth line
    return;
  }

  if (speaking) {
    const open = 0.08 + Math.abs(Math.sin(time * 13.5 + seed)) * 0.22;
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY, r * 0.2, r * open, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (expr === 'happy' || expr === 'confident') {
    ctx.beginPath();
    ctx.arc(mouthX, mouthY - r * 0.08, r * 0.28, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (expr === 'angry') {
    ctx.beginPath();
    ctx.arc(mouthX, mouthY + r * 0.22, r * 0.26, Math.PI + 0.3, -0.3);
    ctx.stroke();
  } else if (expr === 'shocked') {
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY, r * 0.15, r * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (expr === 'thinking') {
    ctx.beginPath();
    ctx.moveTo(mouthX - r * 0.18, mouthY);
    ctx.lineTo(mouthX + r * 0.2, mouthY - r * 0.06);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(mouthX - r * 0.22, mouthY);
    ctx.quadraticCurveTo(mouthX, mouthY + r * 0.12, mouthX + r * 0.22, mouthY);
    ctx.stroke();
  }
}

function drawGhostBody(ctx, sx, sy, headR, u, time, ink, accent, sw) {
  ctx.save();
  const topY = sy - 2 * u;
  const botY = -6 * u;
  const wave = Math.sin(time * 5.2) * 3 * u;

  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.moveTo(sx - headR * 0.8, topY);
  ctx.lineTo(sx + headR * 0.8, topY);
  ctx.quadraticCurveTo(sx + headR * 1.45, botY * 0.45, sx + headR * 1.15, botY);
  ctx.quadraticCurveTo(sx + headR * 0.55, botY - 8 * u + wave, sx, botY + 2 * u);
  ctx.quadraticCurveTo(sx - headR * 0.55, botY - 8 * u - wave, sx - headR * 1.15, botY);
  ctx.quadraticCurveTo(sx - headR * 1.45, botY * 0.45, sx - headR * 0.8, topY);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = accent;
  ctx.lineWidth = sw * 0.35;
  ctx.stroke();
  ctx.restore();
}

function drawCape(ctx, sx, sy, hy, u, time, accent) {
  const flutter = Math.sin(time * 6.5) * 6 * u;
  ctx.save();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(sx - 2 * u, sy + 2 * u);
  ctx.quadraticCurveTo(sx - 22 * u, (sy + hy) / 2, sx - 28 * u + flutter, hy + 18 * u);
  ctx.lineTo(sx - 8 * u + flutter * 0.4, hy + 16 * u);
  ctx.lineTo(sx + 2 * u, sy + 6 * u);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawKatana(ctx, sx, sy, u, ink, accent) {
  ctx.save();
  ctx.translate(sx - 5 * u, sy + 4 * u);
  ctx.rotate(-0.62);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.2 * u;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -24 * u);
  ctx.stroke();
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2.4 * u;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 32 * u);
  ctx.stroke();
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 2.6 * u;
  ctx.beginPath();
  ctx.moveTo(-4 * u, -2 * u);
  ctx.lineTo(4 * u, -2 * u);
  ctx.stroke();
  ctx.restore();
}

function drawBackpack(ctx, sx, sy, u, accent, ink) {
  ctx.save();
  ctx.fillStyle = accent;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6 * u;
  roundRect(ctx, sx - 16 * u, sy + 1 * u, 11 * u, 20 * u, 3 * u);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCane(ctx, hx, hy, u, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.8 * u;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hx - 4 * u, hy);
  ctx.quadraticCurveTo(hx, hy - 5 * u, hx + 4 * u, hy);
  ctx.lineTo(hx + 4 * u, 0);
  ctx.stroke();
  ctx.restore();
}

function drawNotebook(ctx, hx, hy, u, accent, ink) {
  ctx.save();
  ctx.translate(hx + 2 * u, hy);
  ctx.rotate(-0.2);
  ctx.fillStyle = accent;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.2 * u;
  roundRect(ctx, -4 * u, -6 * u, 9 * u, 12 * u, 1.5 * u);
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
