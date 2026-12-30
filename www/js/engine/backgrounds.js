// 10 Rich Illustrated 2D Cartoon Environments × 10 Atmospheric Themes = 100 Unique Backgrounds
// Includes multi-layer parallax offset support and live atmospheric post-FX (rays, particles, vignette).

import { resolveBackgroundEntry } from '../data/backgroundsCatalog.js';
import { drawAtmosphericFX } from './atmospherics.js';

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

export function normalizeBgId(rawBgId) {
  return resolveBackgroundEntry(rawBgId).id;
}

export function drawBackground(ctx, width, height, rawBgId, time = 0, parallaxX = 0) {
  const entry = resolveBackgroundEntry(rawBgId);
  const envId = entry.envId;
  const floorY = height > width ? height * 0.725 : height * 0.78;
  const lw = Math.max(2, Math.min(width, height) * 0.0042);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Far parallax offset (0.35x) vs mid layer (0.7x)
  const farX = parallaxX * 0.35;
  const midX = parallaxX * 0.7;

  switch (envId) {
    case 'car-interior':
      drawCarInterior(ctx, width, height, floorY, lw, time, farX);
      break;
    case 'modern-bedroom':
      drawModernBedroom(ctx, width, height, floorY, lw, time, midX);
      break;
    case 'modern-bathroom':
      drawModernBathroom(ctx, width, height, floorY, lw, midX);
      break;
    case 'office-desk':
      drawOfficeDesk(ctx, width, height, floorY, lw, midX);
      break;
    case 'sunny-street':
      drawSunnyStreet(ctx, width, height, floorY, lw, time, farX, midX);
      break;
    case 'rooftop':
      drawRooftop(ctx, width, height, floorY, lw, time, farX, midX);
      break;
    case 'village-road':
      drawVillageRoad(ctx, width, height, floorY, lw, time, farX, midX);
      break;
    case 'park':
      drawPark(ctx, width, height, floorY, lw, time, farX, midX);
      break;
    case 'gaming-studio':
      drawGamingStudio(ctx, width, height, floorY, lw, time, midX);
      break;
    case 'cozy-cafe':
    default:
      drawCozyCafe(ctx, width, height, floorY, lw, time, midX);
      break;
  }

  // Apply atmospheric theme grading, window/lamp light rays, particles & foreground vignette
  drawAtmosphericFX(ctx, width, height, entry.theme, time, parallaxX);

  ctx.restore();
}

// 1. Cozy Cafe
function drawCozyCafe(ctx, w, h, floorY, lw, t, px) {
  const isP = h > w;
  const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
  wallGrad.addColorStop(0, '#FCE9C8');
  wallGrad.addColorStop(1, '#EFCFA0');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  const wainY = floorY - h * 0.24;
  ctx.fillStyle = '#9C6239';
  ctx.fillRect(-40, wainY, w + 80, floorY - wainY);
  ctx.strokeStyle = '#3B2314';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, wainY);
  ctx.lineTo(w + 40, wainY);
  ctx.stroke();

  ctx.save();
  ctx.translate(px * 0.4, 0);
  const winW = isP ? w * 0.42 : w * 0.26;
  const winH = h * 0.34;
  const winX = w * 0.08;
  const winY = h * 0.14;
  ctx.fillStyle = '#BAE6FD';
  ctx.strokeStyle = '#4A2B18';
  ctx.lineWidth = lw * 1.3;
  roundRect(ctx, winX, winY, winW, winH, winW * 0.22);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(winX + winW * 0.35 + Math.sin(t * 0.4) * 8, winY + winH * 0.3, winW * 0.12, 0, Math.PI * 2);
  ctx.arc(winX + winW * 0.5 + Math.sin(t * 0.4) * 8, winY + winH * 0.27, winW * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(winX + winW / 2, winY);
  ctx.lineTo(winX + winW / 2, winY + winH);
  ctx.moveTo(winX, winY + winH * 0.55);
  ctx.lineTo(winX + winW, winY + winH * 0.55);
  ctx.stroke();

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
  ctx.restore();

  const lamps = isP ? [0.28, 0.72] : [0.24, 0.5, 0.76];
  lamps.forEach((frac, i) => {
    const lx = w * frac + px * 0.6;
    const sway = Math.sin(t * 0.8 + i) * 3;
    ctx.strokeStyle = '#3B2314';
    ctx.lineWidth = lw * 0.8;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx + sway, h * 0.11);
    ctx.stroke();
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

  ctx.fillStyle = '#854D27';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.strokeStyle = '#3B2314';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();

  const tx = w * 0.5 + px * 0.3;
  const tw = isP ? w * 0.28 : w * 0.18;
  const topY = floorY - h * 0.125;
  ctx.strokeStyle = '#2A180C';
  [-tw * 0.72, tw * 0.72].forEach((offset) => {
    ctx.fillStyle = '#B45309';
    roundRect(ctx, tx + offset - tw * 0.18, floorY - h * 0.17, tw * 0.36, h * 0.09, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(tx + offset - tw * 0.14, floorY - h * 0.08, lw * 1.4, h * 0.08);
    ctx.fillRect(tx + offset + tw * 0.1, floorY - h * 0.08, lw * 1.4, h * 0.08);
  });
  ctx.fillStyle = '#3B2314';
  ctx.fillRect(tx - lw * 1.6, topY, lw * 3.2, floorY - topY);
  ctx.fillStyle = '#C98952';
  roundRect(ctx, tx - tw / 2, topY - h * 0.015, tw, h * 0.032, 6);
  ctx.fill();
  ctx.stroke();
}

// 2. Car Interior
function drawCarInterior(ctx, w, h, floorY, lw, t, farX) {
  const isP = h > w;
  const dashY = h * 0.56;
  const sky = ctx.createLinearGradient(0, 0, 0, dashY);
  sky.addColorStop(0, '#38BDF8');
  sky.addColorStop(0.65, '#BAE6FD');
  sky.addColorStop(1, '#FEF3C7');
  ctx.fillStyle = sky;
  ctx.fillRect(-40, -40, w + 80, dashY + 40);

  const hillShift = ((t * 45) - farX) % (w * 0.5);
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
    ctx.fillRect(w * 0.5 - (2 + p * 5), roadTop + p * (dashY - roadTop), 4 + p * 10, 6 + p * 18);
  }

  // Clouds
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 3; i++) {
    const cx = ((w * 0.2 + i * w * 0.38 - t * 18 + farX) % (w * 1.2) + w * 1.2) % (w * 1.2) - w * 0.1;
    const cy = h * (0.14 + (i % 2) * 0.07);
    ctx.beginPath();
    ctx.arc(cx, cy, h * 0.04, 0, Math.PI * 2);
    ctx.arc(cx + h * 0.04, cy - h * 0.015, h * 0.048, 0, Math.PI * 2);
    ctx.arc(cx + h * 0.085, cy, h * 0.036, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pillars & mirror
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.moveTo(-40, -40);
  ctx.lineTo(w * 0.1, -40);
  ctx.lineTo(w * 0.02, dashY);
  ctx.lineTo(-40, dashY);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w + 40, -40);
  ctx.lineTo(w * 0.9, -40);
  ctx.lineTo(w * 0.98, dashY);
  ctx.lineTo(w + 40, dashY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  roundRect(ctx, w * 0.5 - w * 0.1, h * 0.07, w * 0.2, h * 0.065, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#93C5FD';
  roundRect(ctx, w * 0.5 - w * 0.09, h * 0.078, w * 0.18, h * 0.048, 5);
  ctx.fill();

  const dashGrad = ctx.createLinearGradient(0, dashY, 0, h);
  dashGrad.addColorStop(0, '#334155');
  dashGrad.addColorStop(0.45, '#1E293B');
  dashGrad.addColorStop(1, '#0F172A');
  ctx.fillStyle = dashGrad;
  ctx.lineWidth = lw * 1.4;
  ctx.beginPath();
  ctx.moveTo(-40, dashY);
  ctx.quadraticCurveTo(w * 0.5, dashY - h * 0.06, w + 40, dashY);
  ctx.lineTo(w + 40, h + 40);
  ctx.lineTo(-40, h + 40);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const scrW = isP ? w * 0.28 : w * 0.18;
  ctx.fillStyle = '#0EA5E9';
  roundRect(ctx, w * 0.5 - scrW / 2, dashY + h * 0.025, scrW, h * 0.11, 8);
  ctx.fill();
  ctx.stroke();

  [w * 0.25, w * 0.75].forEach((sx) => {
    ctx.fillStyle = '#9A6B4F';
    roundRect(ctx, sx - w * 0.12, floorY - h * 0.18, w * 0.24, h * 0.22, 18);
    ctx.fill();
    ctx.stroke();
  });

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
  ctx.beginPath();
  ctx.arc(0, 0, swR * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// 3. Modern Bedroom
function drawModernBedroom(ctx, w, h, floorY, lw, t, px) {
  const isP = h > w;
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, '#2C2254');
  wall.addColorStop(1, '#4C3384');
  ctx.fillStyle = wall;
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  ctx.strokeStyle = '#F0ABFC';
  ctx.lineWidth = Math.max(4, lw * 1.4);
  ctx.beginPath();
  ctx.moveTo(-40, h * 0.045);
  ctx.lineTo(w + 40, h * 0.045);
  ctx.stroke();

  ctx.save();
  ctx.translate(px * 0.35, 0);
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
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(winX + winW * 0.72, winY + winH * 0.32, winW * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0B1026';
  ctx.beginPath();
  ctx.arc(winX + winW * 0.77, winY + winH * 0.29, winW * 0.11, 0, Math.PI * 2);
  ctx.fill();

  const pW = isP ? w * 0.3 : w * 0.16;
  const pH = h * 0.2;
  const pX = w - pW - w * 0.09;
  const pY = h * 0.15;
  ctx.fillStyle = '#1E1B4B';
  ctx.strokeStyle = '#00F0FF';
  roundRect(ctx, pX, pY, pW, pH, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F472B6';
  ctx.beginPath();
  ctx.arc(pX + pW / 2, pY + pH * 0.5, Math.min(pW, pH) * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#24143B';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.strokeStyle = '#C084FC';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();

  const bedW = isP ? w * 0.52 : w * 0.32;
  const bedH = h * 0.17;
  const bedX = w - bedW - w * 0.06 + px * 0.4;
  const bedY = floorY - bedH;
  ctx.fillStyle = '#581C87';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw * 1.1;
  roundRect(ctx, bedX + bedW * 0.72, bedY - h * 0.08, bedW * 0.28, h * 0.18, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F1F5F9';
  roundRect(ctx, bedX, bedY + bedH * 0.25, bedW, bedH * 0.65, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#06B6D4';
  roundRect(ctx, bedX, bedY + bedH * 0.35, bedW * 0.65, bedH * 0.55, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FDE68A';
  roundRect(ctx, bedX + bedW * 0.66, bedY + bedH * 0.1, bedW * 0.24, bedH * 0.3, 12);
  ctx.fill();
  ctx.stroke();

  const nsX = isP ? w * 0.08 : bedX - w * 0.11;
  const nsW = isP ? w * 0.16 : w * 0.085;
  const nsH = h * 0.13;
  ctx.fillStyle = '#6D28D9';
  roundRect(ctx, nsX, floorY - nsH, nsW, nsH, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.moveTo(nsX + nsW * 0.15, floorY - nsH - h * 0.055);
  ctx.lineTo(nsX + nsW * 0.32, floorY - nsH - h * 0.115);
  ctx.lineTo(nsX + nsW * 0.68, floorY - nsH - h * 0.115);
  ctx.lineTo(nsX + nsW * 0.85, floorY - nsH - h * 0.055);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

// 4. Modern Bathroom
function drawModernBathroom(ctx, w, h, floorY, lw, px) {
  const isP = h > w;
  ctx.fillStyle = '#E0F7FA';
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  ctx.strokeStyle = 'rgba(14, 116, 144, 0.18)';
  ctx.lineWidth = Math.max(1.2, lw * 0.45);
  const tileW = Math.max(36, w * 0.08);
  const tileH = Math.max(22, h * 0.06);
  for (let y = 0; y < floorY; y += tileH) {
    ctx.beginPath();
    ctx.moveTo(-40, y);
    ctx.lineTo(w + 40, y);
    ctx.stroke();
    const rowOff = Math.floor(y / tileH) % 2 === 0 ? 0 : tileW / 2;
    for (let x = -rowOff; x < w; x += tileW) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + tileH);
      ctx.stroke();
    }
  }

  ctx.save();
  ctx.translate(px * 0.35, 0);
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
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.moveTo(mirX + mirW * 0.18, mirY + mirH * 0.9);
  ctx.lineTo(mirX + mirW * 0.52, mirY + mirH * 0.08);
  ctx.lineTo(mirX + mirW * 0.66, mirY + mirH * 0.08);
  ctx.lineTo(mirX + mirW * 0.32, mirY + mirH * 0.9);
  ctx.closePath();
  ctx.fill();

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
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(vanX - 8, vanY - 8, vanW + 16, 12);
  ctx.strokeRect(vanX - 8, vanY - 8, vanW + 16, 12);
  ctx.restore();

  ctx.fillStyle = '#CCFBF1';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();
  ctx.fillStyle = '#F472B6';
  roundRect(ctx, w * 0.5 - w * 0.22, floorY + (h - floorY) * 0.16, w * 0.44, (h - floorY) * 0.34, 16);
  ctx.fill();
  ctx.stroke();
}

// 5. Office / Classroom Desk
function drawOfficeDesk(ctx, w, h, floorY, lw, px) {
  const isP = h > w;
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, '#FFF8EB');
  wall.addColorStop(1, '#E8DFC8');
  ctx.fillStyle = wall;
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  ctx.save();
  ctx.translate(px * 0.35, 0);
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
  ['#FEF08A', '#BBF7D0', '#FBCFE8'].forEach((nc, i) => {
    ctx.fillStyle = nc;
    ctx.strokeStyle = '#111317';
    ctx.lineWidth = lw * 0.7;
    ctx.fillRect(wbX + wbW * (0.1 + i * 0.16), wbY + wbH * 0.2, wbW * 0.11, wbH * 0.22);
    ctx.strokeRect(wbX + wbW * (0.1 + i * 0.16), wbY + wbH * 0.2, wbW * 0.11, wbH * 0.22);
  });

  if (!isP) {
    ctx.fillStyle = '#BAE6FD';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = lw * 1.2;
    roundRect(ctx, w * 0.06, h * 0.12, w * 0.18, h * 0.32, 8);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = '#C7B8A1';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();

  const deskW = isP ? w * 0.44 : w * 0.28;
  const deskH = h * 0.14;
  const deskX = w * 0.5 - deskW / 2 + px * 0.2;
  ctx.fillStyle = '#A16207';
  roundRect(ctx, deskX, floorY - deskH, deskW, h * 0.028, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#334155';
  ctx.fillRect(deskX + 12, floorY - deskH + h * 0.028, 10, deskH - h * 0.028);
  ctx.fillRect(deskX + deskW - 22, floorY - deskH + h * 0.028, 10, deskH - h * 0.028);
  ctx.fillStyle = '#94A3B8';
  roundRect(ctx, deskX + deskW / 2 - 26, floorY - deskH - 28, 52, 28, 4);
  ctx.fill();
  ctx.stroke();
}

// 6. Sunny City Street
function drawSunnyStreet(ctx, w, h, floorY, lw, t, farX, midX) {
  const isP = h > w;
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, '#0EA5E9');
  sky.addColorStop(0.6, '#7DD3FC');
  sky.addColorStop(1, '#E0F2FE');
  ctx.fillStyle = sky;
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  // Far parallax sun & clouds
  ctx.save();
  ctx.translate(farX, 0);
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
  ctx.restore();

  // Mid parallax buildings
  ctx.save();
  ctx.translate(midX * 0.55, 0);
  const buildings = isP
    ? [
        { x: -0.04, bw: 0.38, bh: 0.34, col: '#FDA4AF', awn: '#EF4444' },
        { x: 0.33, bw: 0.36, bh: 0.42, col: '#FDE68A', awn: '#0EA5E9' },
        { x: 0.67, bw: 0.38, bh: 0.32, col: '#A7F3D0', awn: '#10B981' },
      ]
    : [
        { x: -0.04, bw: 0.24, bh: 0.38, col: '#FDA4AF', awn: '#EF4444' },
        { x: 0.19, bw: 0.24, bh: 0.46, col: '#FDE68A', awn: '#0EA5E9' },
        { x: 0.42, bw: 0.21, bh: 0.34, col: '#C4B5FD', awn: '#7C3AED' },
        { x: 0.62, bw: 0.21, bh: 0.42, col: '#A7F3D0', awn: '#10B981' },
        { x: 0.82, bw: 0.23, bh: 0.36, col: '#FED7AA', awn: '#F97316' },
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
    ctx.fillStyle = '#E0F2FE';
    const winS = Math.min(bw * 0.28, bh * 0.16);
    ctx.fillRect(bx + bw * 0.18, by + bh * 0.16, winS, winS);
    ctx.strokeRect(bx + bw * 0.18, by + bh * 0.16, winS, winS);
    ctx.fillRect(bx + bw * 0.56, by + bh * 0.16, winS, winS);
    ctx.strokeRect(bx + bw * 0.56, by + bh * 0.16, winS, winS);
    const ay = floorY - h * 0.16;
    ctx.fillStyle = b.awn;
    ctx.fillRect(bx, ay, bw, h * 0.055);
    ctx.strokeRect(bx, ay, bw, h * 0.055);
  });
  ctx.restore();

  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(-40, floorY, w + 80, (h - floorY) * 0.42);
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();

  const roadY = floorY + (h - floorY) * 0.42;
  ctx.fillStyle = '#475569';
  ctx.fillRect(-40, roadY, w + 80, h - roadY + 40);
  ctx.fillStyle = '#F8FAFC';
  for (let x = w * 0.1; x < w * 0.9; x += w * 0.16) {
    ctx.fillRect(x, roadY + (h - roadY) * 0.25, w * 0.08, (h - roadY) * 0.22);
  }
}

// 7. NEW: Rooftop (skyline panorama, water tower, railing, string lights)
function drawRooftop(ctx, w, h, floorY, lw, t, farX, midX) {
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, '#60A5FA');
  sky.addColorStop(0.55, '#FDE68A');
  sky.addColorStop(1, '#FDBA74');
  ctx.fillStyle = sky;
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  // Far parallax city skyline
  ctx.save();
  ctx.translate(farX, 0);
  ctx.fillStyle = '#475569';
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = lw * 0.85;
  const towers = [0.02, 0.14, 0.24, 0.38, 0.52, 0.65, 0.78, 0.9];
  towers.forEach((xf, i) => {
    const tw = w * (0.09 + (i % 3) * 0.025);
    const th = h * (0.24 + ((i * 3) % 4) * 0.07);
    ctx.fillRect(w * xf, floorY - th, tw, th);
    ctx.strokeRect(w * xf, floorY - th, tw, th);
    // Warm lit windows
    ctx.fillStyle = '#FEF08A';
    for (let wy = floorY - th + 16; wy < floorY - h * 0.12; wy += 24) {
      ctx.fillRect(w * xf + tw * 0.22, wy, tw * 0.18, 10);
      ctx.fillRect(w * xf + tw * 0.6, wy, tw * 0.18, 10);
    }
    ctx.fillStyle = '#475569';
  });
  ctx.restore();

  // Mid parallax water tower & string lights
  ctx.save();
  ctx.translate(midX * 0.45, 0);
  const wtX = w * 0.84;
  ctx.fillStyle = '#9A3412';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.fillRect(wtX - 28, floorY - h * 0.36, 56, h * 0.14);
  ctx.strokeRect(wtX - 28, floorY - h * 0.36, 56, h * 0.14);
  ctx.beginPath();
  ctx.moveTo(wtX - 34, floorY - h * 0.36);
  ctx.lineTo(wtX, floorY - h * 0.44);
  ctx.lineTo(wtX + 34, floorY - h * 0.36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Festive overhead string lights
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw * 0.7;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.14);
  ctx.quadraticCurveTo(w * 0.5, h * 0.24, w, h * 0.12);
  ctx.stroke();
  for (let i = 1; i <= 8; i++) {
    const f = i / 9;
    const bx = w * f;
    const by = (1 - f) * (1 - f) * (h * 0.14) + 2 * (1 - f) * f * (h * 0.24) + f * f * (h * 0.12);
    ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#FDBA74';
    ctx.beginPath();
    ctx.arc(bx, by + 5, 5 + Math.sin(t * 3 + i) * 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Concrete parapet railing & rooftop floor
  const railY = floorY - h * 0.11;
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = lw * 1.3;
  ctx.beginPath();
  ctx.moveTo(-40, railY);
  ctx.lineTo(w + 40, railY);
  ctx.stroke();
  for (let x = 0; x < w + 40; x += w * 0.08) {
    ctx.beginPath();
    ctx.moveTo(x, railY);
    ctx.lineTo(x, floorY);
    ctx.stroke();
  }

  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();
}

// 8. NEW: Village Road (rural hills, lush green/mustard fields, thatched hut, mango tree, dirt road)
function drawVillageRoad(ctx, w, h, floorY, lw, t, farX, midX) {
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, '#38BDF8');
  sky.addColorStop(0.7, '#BAE6FD');
  sky.addColorStop(1, '#FEF9C3');
  ctx.fillStyle = sky;
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  // Far parallax hills
  ctx.save();
  ctx.translate(farX, 0);
  ctx.fillStyle = '#22C55E';
  ctx.strokeStyle = '#14532D';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-60, floorY);
  ctx.quadraticCurveTo(w * 0.25, floorY - h * 0.26, w * 0.55, floorY - h * 0.06);
  ctx.quadraticCurveTo(w * 0.8, floorY - h * 0.24, w + 80, floorY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Mid parallax golden mustard strip + clay hut + banyan/mango tree
  ctx.save();
  ctx.translate(midX * 0.45, 0);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(-40, floorY - h * 0.09, w + 80, h * 0.09);

  // Cozy thatched hut on right
  const hx = w * 0.72;
  const hw = Math.min(w * 0.24, 210);
  const hh = h * 0.17;
  ctx.fillStyle = '#F5D0A9';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.fillRect(hx, floorY - hh, hw, hh);
  ctx.strokeRect(hx, floorY - hh, hw, hh);
  // Door
  ctx.fillStyle = '#78350F';
  roundRect(ctx, hx + hw * 0.38, floorY - hh * 0.62, hw * 0.24, hh * 0.62, 6);
  ctx.fill();
  ctx.stroke();
  // Thatched roof
  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.moveTo(hx - 18, floorY - hh + 4);
  ctx.lineTo(hx + hw * 0.5, floorY - hh - h * 0.12);
  ctx.lineTo(hx + hw + 18, floorY - hh + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lush mango tree on left
  const tx = w * 0.16;
  ctx.fillStyle = '#78350F';
  ctx.fillRect(tx - 14, floorY - h * 0.24, 28, h * 0.24);
  ctx.strokeRect(tx - 14, floorY - h * 0.24, 28, h * 0.24);
  const sway = Math.sin(t * 1.1) * 4;
  ctx.fillStyle = '#16A34A';
  [
    [tx + sway, floorY - h * 0.34, h * 0.11],
    [tx - 44 + sway, floorY - h * 0.28, h * 0.08],
    [tx + 44 + sway, floorY - h * 0.28, h * 0.08],
  ].forEach(([cx, cy, cr]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();

  // Warm village dirt road
  ctx.fillStyle = '#C9986B';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();
}

// 9. NEW: Park (lush lawn, shady trees, wooden park bench, lamp post, pond shimmer)
function drawPark(ctx, w, h, floorY, lw, t, farX, midX) {
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, '#38BDF8');
  sky.addColorStop(1, '#DCFCE7');
  ctx.fillStyle = sky;
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  // Far fluffy clouds
  ctx.save();
  ctx.translate(farX, 0);
  ctx.fillStyle = '#FFFFFF';
  [0.2, 0.65].forEach((xf, i) => {
    const cx = ((w * xf + t * 10) % (w * 1.15)) - w * 0.08;
    const cy = h * (0.14 + i * 0.06);
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.arc(cx + 28, cy - 10, 34, 0, Math.PI * 2);
    ctx.arc(cx + 58, cy, 26, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // Mid parallax trees & wooden bench
  ctx.save();
  ctx.translate(midX * 0.4, 0);
  [0.14, 0.86].forEach((xf) => {
    const tx = w * xf;
    ctx.fillStyle = '#78350F';
    ctx.strokeStyle = '#111317';
    ctx.lineWidth = lw;
    ctx.fillRect(tx - 12, floorY - h * 0.25, 24, h * 0.25);
    ctx.strokeRect(tx - 12, floorY - h * 0.25, 24, h * 0.25);
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(tx, floorY - h * 0.34, h * 0.115, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Wooden park bench centered
  const bw = Math.min(w * 0.28, 220);
  const bx = w * 0.5 - bw / 2;
  ctx.fillStyle = '#B45309';
  roundRect(ctx, bx, floorY - h * 0.12, bw, h * 0.055, 6);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, bx - 6, floorY - h * 0.06, bw + 12, h * 0.025, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(bx + 12, floorY - h * 0.035, 8, h * 0.035);
  ctx.fillRect(bx + bw - 20, floorY - h * 0.035, 8, h * 0.035);
  ctx.restore();

  // Lush rolling green lawn & winding stone path
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.strokeStyle = '#14532D';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();
  ctx.fillStyle = '#E5E7EB';
  ctx.beginPath();
  ctx.moveTo(w * 0.32, floorY);
  ctx.lineTo(w * 0.68, floorY);
  ctx.lineTo(w * 0.85, h + 20);
  ctx.lineTo(w * 0.15, h + 20);
  ctx.closePath();
  ctx.fill();
}

// 10. NEW: Gaming Studio / Room (acoustic foam panels, dual RGB monitors, LED shelf, desk)
function drawGamingStudio(ctx, w, h, floorY, lw, t, px) {
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, '#141726');
  wall.addColorStop(1, '#261C42');
  ctx.fillStyle = wall;
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  // Subtle acoustic foam diamonds on wall
  ctx.save();
  ctx.translate(px * 0.3, 0);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.strokeStyle = 'rgba(139,92,246,0.28)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    const dx = w * (0.14 + i * 0.22);
    const dy = h * 0.18;
    ctx.fillRect(dx, dy, 46, 46);
    ctx.strokeRect(dx, dy, 46, 46);
  }

  // Dual glowing RGB monitors on gaming desk
  const deskW = Math.min(w * 0.46, 380);
  const deskH = h * 0.14;
  const deskX = w * 0.5 - deskW / 2;
  const glowColor = Math.sin(t * 2.2) > 0 ? '#00F0FF' : '#EC4899';

  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = glowColor;
  ctx.lineWidth = lw * 1.2;
  roundRect(ctx, deskX + deskW * 0.1, floorY - deskH - h * 0.14, deskW * 0.36, h * 0.11, 6);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, deskX + deskW * 0.54, floorY - deskH - h * 0.14, deskW * 0.36, h * 0.11, 6);
  ctx.fill();
  ctx.stroke();

  // Gaming desk with RGB trim
  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = '#111317';
  roundRect(ctx, deskX, floorY - deskH, deskW, h * 0.032, 6);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(deskX + 4, floorY - deskH + h * 0.03);
  ctx.lineTo(deskX + deskW - 4, floorY - deskH + h * 0.03);
  ctx.stroke();
  ctx.restore();

  // Studio floor & neon baseboard
  ctx.fillStyle = '#11131E';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.strokeStyle = '#E879F9';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();
}
