// 6 Rich 2D Illustrated Cartoon Storytime Backgrounds
// Cozy Cafe, Car Interior, Purple Neon Bedroom, Modern Bathroom, Office/Classroom Desk, Sunny City Street

import { LEGACY_BG_MAP } from '../data/presets.js';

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

export function normalizeBgId(bgId) {
  return LEGACY_BG_MAP[bgId] || bgId || 'cozy-cafe';
}

export function drawBackground(ctx, width, height, rawBgId, time = 0) {
  const bgId = normalizeBgId(rawBgId);
  const floorY = height > width ? height * 0.725 : height * 0.78;
  const lw = Math.max(2, Math.min(width, height) * 0.0042);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (bgId) {
    case 'car-interior':
      drawCarInterior(ctx, width, height, floorY, lw, time);
      break;
    case 'purple-neon-bedroom':
      drawPurpleNeonBedroom(ctx, width, height, floorY, lw, time);
      break;
    case 'modern-bathroom':
      drawModernBathroom(ctx, width, height, floorY, lw);
      break;
    case 'office-desk':
      drawOfficeDesk(ctx, width, height, floorY, lw);
      break;
    case 'sunny-street':
      drawSunnyStreet(ctx, width, height, floorY, lw, time);
      break;
    case 'cozy-cafe':
    default:
      drawCozyCafe(ctx, width, height, floorY, lw, time);
      break;
  }

  ctx.restore();
}

// 1. Cozy Cafe (warm walls, window, pendant lamps, menu board, table & chairs)
function drawCozyCafe(ctx, w, h, floorY, lw, t) {
  const isP = h > w;
  const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
  wallGrad.addColorStop(0, '#FCE9C8');
  wallGrad.addColorStop(1, '#EFCFA0');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, w, floorY);

  // Cozy wood wainscoting lower wall
  const wainY = floorY - h * 0.24;
  ctx.fillStyle = '#9C6239';
  ctx.fillRect(0, wainY, w, floorY - wainY);
  ctx.strokeStyle = '#3B2314';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(0, wainY);
  ctx.lineTo(w, wainY);
  ctx.stroke();

  // Subtle vertical wood slats
  ctx.strokeStyle = 'rgba(59, 35, 20, 0.22)';
  ctx.lineWidth = Math.max(1.5, lw * 0.55);
  for (let x = 0; x < w; x += w * 0.06) {
    ctx.beginPath();
    ctx.moveTo(x, wainY);
    ctx.lineTo(x, floorY);
    ctx.stroke();
  }

  // Sunny arched window
  const winW = isP ? w * 0.42 : w * 0.26;
  const winH = h * 0.34;
  const winX = isP ? w * 0.08 : w * 0.08;
  const winY = h * 0.14;
  ctx.fillStyle = '#BAE6FD';
  ctx.strokeStyle = '#4A2B18';
  ctx.lineWidth = lw * 1.3;
  roundRect(ctx, winX, winY, winW, winH, winW * 0.22);
  ctx.fill();
  ctx.stroke();
  // Window cloud
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(winX + winW * 0.35 + Math.sin(t * 0.4) * 8, winY + winH * 0.3, winW * 0.12, 0, Math.PI * 2);
  ctx.arc(winX + winW * 0.5 + Math.sin(t * 0.4) * 8, winY + winH * 0.27, winW * 0.15, 0, Math.PI * 2);
  ctx.fill();
  // Window panes
  ctx.beginPath();
  ctx.moveTo(winX + winW / 2, winY);
  ctx.lineTo(winX + winW / 2, winY + winH);
  ctx.moveTo(winX, winY + winH * 0.55);
  ctx.lineTo(winX + winW, winY + winH * 0.55);
  ctx.stroke();

  // Menu Chalkboard
  const boardW = isP ? w * 0.36 : w * 0.26;
  const boardH = h * 0.22;
  const boardX = w - boardW - w * 0.08;
  const boardY = h * 0.16;
  ctx.fillStyle = '#253C34';
  ctx.strokeStyle = '#5C3A21';
  ctx.lineWidth = lw * 1.5;
  roundRect(ctx, boardX, boardY, boardW, boardH, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FEF3C7';
  ctx.font = `800 ${Math.round(Math.min(w, h) * 0.032)}px "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('CAFE MENU', boardX + boardW / 2, boardY + boardH * 0.28);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(boardX + boardW * 0.16, boardY + boardH * (0.46 + i * 0.16), boardW * 0.68, Math.max(3, lw * 0.9));
  }

  // Warm hanging pendant lamps
  const lamps = isP ? [0.28, 0.72] : [0.24, 0.5, 0.76];
  lamps.forEach((frac, i) => {
    const lx = w * frac;
    const sway = Math.sin(t * 0.8 + i) * 3;
    ctx.strokeStyle = '#3B2314';
    ctx.lineWidth = lw * 0.8;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx + sway, h * 0.11);
    ctx.stroke();

    const glow = ctx.createRadialGradient(lx + sway, h * 0.15, 2, lx + sway, h * 0.15, h * 0.17);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
    glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx + sway, h * 0.15, h * 0.17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = '#3B2314';
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(lx + sway - w * 0.045, h * 0.14);
    ctx.quadraticCurveTo(lx + sway, h * 0.08, lx + sway + w * 0.045, h * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Warm plank wood floor
  ctx.fillStyle = '#854D27';
  ctx.fillRect(0, floorY, w, h - floorY);
  ctx.strokeStyle = '#3B2314';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(w, floorY);
  ctx.stroke();

  // Wooden cafe table & chairs in center-background
  const tx = w * 0.5;
  const tw = isP ? w * 0.28 : w * 0.18;
  const topY = floorY - h * 0.125;
  ctx.fillStyle = '#5C3A21';
  ctx.strokeStyle = '#2A180C';
  ctx.lineWidth = lw;
  // Chairs
  [-tw * 0.72, tw * 0.72].forEach((offset) => {
    ctx.fillStyle = '#B45309';
    roundRect(ctx, tx + offset - tw * 0.18, floorY - h * 0.17, tw * 0.36, h * 0.09, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(tx + offset - tw * 0.14, floorY - h * 0.08, lw * 1.4, h * 0.08);
    ctx.fillRect(tx + offset + tw * 0.1, floorY - h * 0.08, lw * 1.4, h * 0.08);
  });
  // Table pedestal & top
  ctx.fillStyle = '#3B2314';
  ctx.fillRect(tx - lw * 1.6, topY, lw * 3.2, floorY - topY);
  ctx.fillStyle = '#C98952';
  roundRect(ctx, tx - tw / 2, topY - h * 0.015, tw, h * 0.032, 6);
  ctx.fill();
  ctx.stroke();
}

// 2. Car Interior (driving POV with scrolling sunny scenery, dashboard, steering wheel)
function drawCarInterior(ctx, w, h, floorY, lw, t) {
  const isP = h > w;
  const dashY = h * 0.56;

  // Scrolling outdoor sky & clouds through windshield
  const sky = ctx.createLinearGradient(0, 0, 0, dashY);
  sky.addColorStop(0, '#38BDF8');
  sky.addColorStop(0.65, '#BAE6FD');
  sky.addColorStop(1, '#FEF3C7');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, dashY);

  // Rolling sunny hills
  const hillShift = (t * 45) % (w * 0.5);
  ctx.fillStyle = '#4ADE80';
  ctx.strokeStyle = '#14532D';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-w * 0.2, dashY);
  for (let x = -w * 0.5; x < w * 1.5; x += w * 0.25) {
    ctx.quadraticCurveTo(x - hillShift + w * 0.125, dashY - h * 0.2, x - hillShift + w * 0.25, dashY - h * 0.04);
  }
  ctx.lineTo(w * 1.5, dashY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Animated road lane dashes
  const roadTop = dashY - h * 0.11;
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.moveTo(w * 0.34, roadTop);
  ctx.lineTo(w * 0.66, roadTop);
  ctx.lineTo(w * 1.05, dashY);
  ctx.lineTo(-w * 0.05, dashY);
  ctx.closePath();
  ctx.fill();

  const stripeOff = (t * 2.2) % 1;
  ctx.fillStyle = '#FACC15';
  for (let i = 0; i < 4; i++) {
    const p = (i + stripeOff) / 4;
    const sy = roadTop + p * (dashY - roadTop);
    const sh = 6 + p * 18;
    const sw = 4 + p * 10;
    ctx.fillRect(w * 0.5 - sw / 2, sy, sw, sh);
  }

  // Fluffy drifting clouds
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw * 0.6;
  for (let i = 0; i < 3; i++) {
    const cx = ((w * 0.2 + i * w * 0.38 - t * 20) % (w * 1.2) + w * 1.2) % (w * 1.2) - w * 0.1;
    const cy = h * (0.14 + (i % 2) * 0.07);
    ctx.beginPath();
    ctx.arc(cx, cy, h * 0.04, 0, Math.PI * 2);
    ctx.arc(cx + h * 0.04, cy - h * 0.015, h * 0.048, 0, Math.PI * 2);
    ctx.arc(cx + h * 0.085, cy, h * 0.036, 0, Math.PI * 2);
    ctx.fill();
  }

  // Windshield frame / A-pillars
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.1, 0);
  ctx.lineTo(w * 0.02, dashY);
  ctx.lineTo(0, dashY);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w, 0);
  ctx.lineTo(w * 0.9, 0);
  ctx.lineTo(w * 0.98, dashY);
  ctx.lineTo(w, dashY);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(0, 0, w, h * 0.04);

  // Rearview mirror
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.fillRect(w * 0.5 - 4, h * 0.03, 8, h * 0.05);
  roundRect(ctx, w * 0.5 - w * 0.1, h * 0.07, w * 0.2, h * 0.065, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#93C5FD';
  roundRect(ctx, w * 0.5 - w * 0.09, h * 0.078, w * 0.18, h * 0.048, 5);
  ctx.fill();

  // Car dashboard & interior body
  const dashGrad = ctx.createLinearGradient(0, dashY, 0, h);
  dashGrad.addColorStop(0, '#334155');
  dashGrad.addColorStop(0.45, '#1E293B');
  dashGrad.addColorStop(1, '#0F172A');
  ctx.fillStyle = dashGrad;
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw * 1.4;
  ctx.beginPath();
  ctx.moveTo(0, dashY);
  ctx.quadraticCurveTo(w * 0.5, dashY - h * 0.06, w, dashY);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Infotainment screen glow
  const scrW = isP ? w * 0.28 : w * 0.18;
  const scrH = h * 0.11;
  ctx.fillStyle = '#0EA5E9';
  roundRect(ctx, w * 0.5 - scrW / 2, dashY + h * 0.025, scrW, scrH, 8);
  ctx.fill();
  ctx.stroke();

  // Cozy headrest seats
  const seats = [w * 0.25, w * 0.75];
  seats.forEach((sx) => {
    ctx.fillStyle = '#9A6B4F';
    roundRect(ctx, sx - w * 0.12, floorY - h * 0.18, w * 0.24, h * 0.22, 18);
    ctx.fill();
    ctx.stroke();
  });

  // Animated Steering wheel on left side
  const swX = w * 0.26;
  const swY = dashY + h * 0.12;
  const swR = Math.min(w, h) * 0.13;
  ctx.save();
  ctx.translate(swX, swY);
  ctx.rotate(Math.sin(t * 1.2) * 0.12);
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = Math.max(10, swR * 0.22);
  ctx.beginPath();
  ctx.arc(0, 0, swR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = Math.max(4, swR * 0.1);
  ctx.beginPath();
  ctx.moveTo(-swR * 0.9, 0);
  ctx.lineTo(swR * 0.9, 0);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, swR * 0.9);
  ctx.stroke();
  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.arc(0, 0, swR * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Subtle floor line highlight for character grounding
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = lw * 0.7;
  ctx.beginPath();
  ctx.moveTo(w * 0.08, floorY);
  ctx.lineTo(w * 0.92, floorY);
  ctx.stroke();
}

// 3. Purple Neon Bedroom (LED glow, window with stars, bed, lamp, poster)
function drawPurpleNeonBedroom(ctx, w, h, floorY, lw, t) {
  const isP = h > w;
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, '#1E1438');
  wall.addColorStop(0.55, '#341D63');
  wall.addColorStop(1, '#4C257A');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, floorY);

  // Glowing pink/cyan LED strip along ceiling
  const pulse = 0.75 + Math.sin(t * 2.2) * 0.25;
  ctx.save();
  ctx.shadowColor = '#E879F9';
  ctx.shadowBlur = 18 * pulse;
  ctx.strokeStyle = '#F0ABFC';
  ctx.lineWidth = Math.max(4, lw * 1.5);
  ctx.beginPath();
  ctx.moveTo(0, h * 0.045);
  ctx.lineTo(w, h * 0.045);
  ctx.stroke();
  ctx.restore();

  // Night Window with moon & twinkling stars
  const winW = isP ? w * 0.42 : w * 0.24;
  const winH = h * 0.29;
  const winX = w * 0.08;
  const winY = h * 0.13;
  ctx.fillStyle = '#0B1026';
  ctx.strokeStyle = '#A855F7';
  ctx.lineWidth = lw * 1.4;
  roundRect(ctx, winX, winY, winW, winH, 10);
  ctx.fill();
  ctx.stroke();
  // Crescent moon
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(winX + winW * 0.72, winY + winH * 0.32, winW * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0B1026';
  ctx.beginPath();
  ctx.arc(winX + winW * 0.77, winY + winH * 0.29, winW * 0.11, 0, Math.PI * 2);
  ctx.fill();
  // Twinkling stars
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 6; i++) {
    ctx.globalAlpha = 0.4 + Math.abs(Math.sin(t * 2.0 + i * 1.4)) * 0.6;
    ctx.beginPath();
    ctx.arc(winX + winW * (0.14 + (i * 0.14) % 0.7), winY + winH * (0.18 + (i * 0.23) % 0.6), 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Neon Framed Poster on right
  const pW = isP ? w * 0.3 : w * 0.16;
  const pH = h * 0.2;
  const pX = w - pW - w * 0.09;
  const pY = h * 0.15;
  ctx.fillStyle = '#1E1B4B';
  ctx.strokeStyle = '#00F0FF';
  ctx.lineWidth = lw * 1.2;
  roundRect(ctx, pX, pY, pW, pH, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F472B6';
  ctx.beginPath();
  ctx.arc(pX + pW / 2, pY + pH * 0.5, Math.min(pW, pH) * 0.28, 0, Math.PI * 2);
  ctx.fill();

  // Floor & cozy purple rug
  ctx.fillStyle = '#24143B';
  ctx.fillRect(0, floorY, w, h - floorY);
  ctx.strokeStyle = '#C084FC';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(w, floorY);
  ctx.stroke();
  ctx.fillStyle = '#7E22CE';
  ctx.strokeStyle = '#111317';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, floorY + (h - floorY) * 0.32, w * 0.36, (h - floorY) * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cozy cartoon bed on right
  const bedW = isP ? w * 0.52 : w * 0.32;
  const bedH = h * 0.17;
  const bedX = w - bedW - w * 0.06;
  const bedY = floorY - bedH;
  // Headboard
  ctx.fillStyle = '#581C87';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw * 1.1;
  roundRect(ctx, bedX + bedW * 0.72, bedY - h * 0.08, bedW * 0.28, h * 0.18, 10);
  ctx.fill();
  ctx.stroke();
  // Mattress & blanket
  ctx.fillStyle = '#F1F5F9';
  roundRect(ctx, bedX, bedY + bedH * 0.25, bedW, bedH * 0.65, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#06B6D4';
  roundRect(ctx, bedX, bedY + bedH * 0.35, bedW * 0.65, bedH * 0.55, 8);
  ctx.fill();
  ctx.stroke();
  // Fluffy pillow
  ctx.fillStyle = '#FDE68A';
  roundRect(ctx, bedX + bedW * 0.66, bedY + bedH * 0.1, bedW * 0.24, bedH * 0.3, 12);
  ctx.fill();
  ctx.stroke();

  // Nightstand & glowing warm lamp
  const nsX = isP ? w * 0.08 : bedX - w * 0.11;
  const nsW = isP ? w * 0.16 : w * 0.085;
  const nsH = h * 0.13;
  ctx.fillStyle = '#6D28D9';
  roundRect(ctx, nsX, floorY - nsH, nsW, nsH, 6);
  ctx.fill();
  ctx.stroke();
  // Lamp glow
  const lx = nsX + nsW / 2;
  const ly = floorY - nsH - h * 0.08;
  const lGlow = ctx.createRadialGradient(lx, ly, 4, lx, ly, h * 0.16);
  lGlow.addColorStop(0, 'rgba(253, 224, 71, 0.45)');
  lGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = lGlow;
  ctx.beginPath();
  ctx.arc(lx, ly, h * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.moveTo(lx - nsW * 0.35, ly + h * 0.025);
  ctx.lineTo(lx - nsW * 0.18, ly - h * 0.035);
  ctx.lineTo(lx + nsW * 0.18, ly - h * 0.035);
  ctx.lineTo(lx + nsW * 0.35, ly + h * 0.025);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

// 4. Modern Bathroom (pastel subway tiles, rounded mirror, sink vanity, bathmat)
function drawModernBathroom(ctx, w, h, floorY, lw) {
  const isP = h > w;
  ctx.fillStyle = '#E0F7FA';
  ctx.fillRect(0, 0, w, floorY);

  // Subtle pastel tile grid
  ctx.strokeStyle = 'rgba(14, 116, 144, 0.18)';
  ctx.lineWidth = Math.max(1.2, lw * 0.45);
  const tileW = Math.max(36, w * 0.08);
  const tileH = Math.max(22, h * 0.06);
  for (let y = 0; y < floorY; y += tileH) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
    const rowOff = Math.floor(y / tileH) % 2 === 0 ? 0 : tileW / 2;
    for (let x = -rowOff; x < w; x += tileW) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + tileH);
      ctx.stroke();
    }
  }

  // Big glossy rounded mirror
  const mirW = isP ? w * 0.46 : w * 0.28;
  const mirH = h * 0.3;
  const mirX = w * 0.5 - mirW / 2;
  const mirY = h * 0.14;
  ctx.fillStyle = '#BAE6FD';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = lw * 1.4;
  roundRect(ctx, mirX, mirY, mirW, mirH, 24);
  ctx.fill();
  ctx.stroke();
  // Diagonal sheen stripes
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.moveTo(mirX + mirW * 0.18, mirY + mirH * 0.9);
  ctx.lineTo(mirX + mirW * 0.52, mirY + mirH * 0.08);
  ctx.lineTo(mirX + mirW * 0.66, mirY + mirH * 0.08);
  ctx.lineTo(mirX + mirW * 0.32, mirY + mirH * 0.9);
  ctx.closePath();
  ctx.fill();

  // Sink vanity cabinet
  const vanW = isP ? w * 0.52 : w * 0.32;
  const vanH = h * 0.2;
  const vanX = w * 0.5 - vanW / 2;
  const vanY = floorY - vanH;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = lw * 1.1;
  roundRect(ctx, vanX, vanY, vanW, vanH, 8);
  ctx.fill();
  ctx.stroke();
  // Basin rim & faucet
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(vanX - 8, vanY - 8, vanW + 16, 12);
  ctx.strokeRect(vanX - 8, vanY - 8, vanW + 16, 12);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = lw * 1.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.5, vanY - 8);
  ctx.lineTo(w * 0.5, vanY - h * 0.055);
  ctx.lineTo(w * 0.5 + 16, vanY - h * 0.045);
  ctx.stroke();

  // Pastel tiled floor & bathmat
  ctx.fillStyle = '#CCFBF1';
  ctx.fillRect(0, floorY, w, h - floorY);
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(w, floorY);
  ctx.stroke();
  ctx.fillStyle = '#F472B6';
  roundRect(ctx, w * 0.5 - w * 0.22, floorY + (h - floorY) * 0.16, w * 0.44, (h - floorY) * 0.34, 16);
  ctx.fill();
  ctx.stroke();
}

// 5. Office / Classroom Desk (sunlit wall, whiteboard, potted plant, wooden desk & laptop)
function drawOfficeDesk(ctx, w, h, floorY, lw) {
  const isP = h > w;
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, '#FFF8EB');
  wall.addColorStop(1, '#E8DFC8');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, floorY);

  // Clean classroom whiteboard with colorful sticky notes
  const wbW = isP ? w * 0.58 : w * 0.36;
  const wbH = h * 0.28;
  const wbX = isP ? w * 0.21 : w * 0.32;
  const wbY = h * 0.12;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = lw * 1.4;
  roundRect(ctx, wbX, wbY, wbW, wbH, 10);
  ctx.fill();
  ctx.stroke();
  // Colorful sticky notes
  const noteColors = ['#FEF08A', '#BBF7D0', '#FBCFE8'];
  noteColors.forEach((nc, i) => {
    ctx.fillStyle = nc;
    ctx.strokeStyle = '#111317';
    ctx.lineWidth = lw * 0.7;
    ctx.fillRect(wbX + wbW * (0.1 + i * 0.16), wbY + wbH * 0.2, wbW * 0.11, wbH * 0.22);
    ctx.strokeRect(wbX + wbW * (0.1 + i * 0.16), wbY + wbH * 0.2, wbW * 0.11, wbH * 0.22);
  });

  // Sunlit window on left
  if (!isP) {
    ctx.fillStyle = '#BAE6FD';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = lw * 1.2;
    roundRect(ctx, w * 0.06, h * 0.12, w * 0.18, h * 0.32, 8);
    ctx.fill();
    ctx.stroke();
    // Blinds
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 4;
    for (let y = h * 0.16; y < h * 0.36; y += h * 0.045) {
      ctx.beginPath();
      ctx.moveTo(w * 0.065, y);
      ctx.lineTo(w * 0.235, y);
      ctx.stroke();
    }
  }

  // Potted cartoon plant on right
  const px = w * 0.88;
  ctx.fillStyle = '#C2410C';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(px - 22, floorY - 38);
  ctx.lineTo(px + 22, floorY - 38);
  ctx.lineTo(px + 16, floorY);
  ctx.lineTo(px - 16, floorY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#22C55E';
  [[-14, -64], [0, -78], [16, -62]].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.ellipse(px + dx, floorY + dy, 12, 22, dx * 0.03, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Floor & Office Desk
  ctx.fillStyle = '#C7B8A1';
  ctx.fillRect(0, floorY, w, h - floorY);
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(w, floorY);
  ctx.stroke();

  const deskW = isP ? w * 0.44 : w * 0.28;
  const deskH = h * 0.14;
  const deskX = w * 0.5 - deskW / 2;
  ctx.fillStyle = '#A16207';
  roundRect(ctx, deskX, floorY - deskH, deskW, h * 0.028, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#334155';
  ctx.fillRect(deskX + 12, floorY - deskH + h * 0.028, 10, deskH - h * 0.028);
  ctx.fillRect(deskX + deskW - 22, floorY - deskH + h * 0.028, 10, deskH - h * 0.028);

  // Cute laptop on desk
  ctx.fillStyle = '#94A3B8';
  roundRect(ctx, w * 0.5 - 26, floorY - deskH - 28, 52, 28, 4);
  ctx.fill();
  ctx.stroke();
}

// 6. Sunny City Street (blue sky, glowing sun, clouds, colorful buildings, awnings, crosswalk)
function drawSunnyStreet(ctx, w, h, floorY, lw, t) {
  const isP = h > w;
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, '#0EA5E9');
  sky.addColorStop(0.6, '#7DD3FC');
  sky.addColorStop(1, '#E0F2FE');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, floorY);

  // Happy glowing sun
  const sunX = w * 0.84;
  const sunY = h * 0.16;
  const sunR = Math.min(w, h) * 0.075;
  ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 1.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FACC15';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Drifting fluffy cartoon clouds
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 3; i++) {
    const cx = ((w * 0.12 + i * w * 0.36 + t * 14) % (w * 1.2)) - w * 0.1;
    const cy = h * (0.13 + (i % 2) * 0.08);
    ctx.beginPath();
    ctx.arc(cx, cy, h * 0.036, 0, Math.PI * 2);
    ctx.arc(cx + h * 0.038, cy - h * 0.012, h * 0.044, 0, Math.PI * 2);
    ctx.arc(cx + h * 0.08, cy, h * 0.032, 0, Math.PI * 2);
    ctx.fill();
  }

  // Colorful mid-century cartoon storefronts
  const buildings = isP
    ? [
        { x: 0.0, bw: 0.36, bh: 0.34, col: '#FDA4AF', awn: '#EF4444' },
        { x: 0.35, bw: 0.34, bh: 0.42, col: '#FDE68A', awn: '#0EA5E9' },
        { x: 0.68, bw: 0.34, bh: 0.32, col: '#A7F3D0', awn: '#10B981' },
      ]
    : [
        { x: 0.0, bw: 0.22, bh: 0.38, col: '#FDA4AF', awn: '#EF4444' },
        { x: 0.21, bw: 0.24, bh: 0.46, col: '#FDE68A', awn: '#0EA5E9' },
        { x: 0.44, bw: 0.2, bh: 0.34, col: '#C4B5FD', awn: '#7C3AED' },
        { x: 0.63, bw: 0.2, bh: 0.42, col: '#A7F3D0', awn: '#10B981' },
        { x: 0.82, bw: 0.2, bh: 0.36, col: '#FED7AA', awn: '#F97316' },
      ];

  buildings.forEach((b) => {
    const bx = b.x * w;
    const bw = b.bw * w;
    const bh = b.bh * h;
    const by = floorY - bh;
    ctx.fillStyle = b.col;
    ctx.strokeStyle = '#111317';
    ctx.lineWidth = lw;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeRect(bx, by, bw, bh);
    // Upper windows
    ctx.fillStyle = '#E0F2FE';
    const winS = Math.min(bw * 0.28, bh * 0.16);
    ctx.fillRect(bx + bw * 0.18, by + bh * 0.16, winS, winS);
    ctx.strokeRect(bx + bw * 0.18, by + bh * 0.16, winS, winS);
    ctx.fillRect(bx + bw * 0.56, by + bh * 0.16, winS, winS);
    ctx.strokeRect(bx + bw * 0.56, by + bh * 0.16, winS, winS);
    // Striped shop awning
    const ay = floorY - h * 0.16;
    ctx.fillStyle = b.awn;
    ctx.fillRect(bx, ay, bw, h * 0.055);
    ctx.strokeRect(bx, ay, bw, h * 0.055);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    for (let sx = bx + bw * 0.15; sx < bx + bw; sx += bw * 0.3) {
      ctx.fillRect(sx, ay, bw * 0.12, h * 0.055);
    }
  });

  // Sidewalk & sunny asphalt street
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(0, floorY, w, (h - floorY) * 0.42);
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(w, floorY);
  ctx.stroke();

  const roadY = floorY + (h - floorY) * 0.42;
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, roadY, w, h - roadY);
  ctx.beginPath();
  ctx.moveTo(0, roadY);
  ctx.lineTo(w, roadY);
  ctx.stroke();

  // Crosswalk stripes
  ctx.fillStyle = '#F8FAFC';
  for (let x = w * 0.1; x < w * 0.9; x += w * 0.16) {
    ctx.fillRect(x, roadY + (h - roadY) * 0.25, w * 0.08, (h - roadY) * 0.22);
  }
}
