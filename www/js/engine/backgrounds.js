// 21 True Distinct Illustrated 2D Cartoon Environments × 10 Atmospheric Themes = 210 Unique Backgrounds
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
    case 'bakery-shop':
      drawBakeryShop(ctx, width, height, floorY, lw, time, midX);
      break;
    case 'classroom':
      drawClassroom(ctx, width, height, floorY, lw, midX);
      break;
    case 'living-room':
      drawLivingRoom(ctx, width, height, floorY, lw, time, midX);
      break;
    case 'kitchen':
      drawKitchen(ctx, width, height, floorY, lw, time, midX);
      break;
    case 'bus-stop':
      drawBusStop(ctx, width, height, floorY, lw, time, farX, midX);
      break;
    case 'metro-station':
      drawMetroStation(ctx, width, height, floorY, lw, time, farX, midX);
      break;
    case 'restaurant-booth':
      drawRestaurantBooth(ctx, width, height, floorY, lw, time, midX);
      break;
    case 'gym':
      drawGym(ctx, width, height, floorY, lw, midX);
      break;
    case 'supermarket':
      drawSupermarket(ctx, width, height, floorY, lw, midX);
      break;
    case 'mall-corridor':
      drawMallCorridor(ctx, width, height, floorY, lw, time, farX, midX);
      break;
    case 'beach':
      drawBeach(ctx, width, height, floorY, lw, time, farX, midX);
      break;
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

// 11. Bakery Shop (pastel striped awning, glass pastry case, bread shelves, pendant lights)
function drawBakeryShop(ctx, w, h, floorY, lw, t, px) {
  const isP = h > w;
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, '#FFF1F2');
  wall.addColorStop(1, '#FCE7F3');
  ctx.fillStyle = wall;
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  // Scalloped striped awning at top
  const awnH = h * 0.11;
  const stripeW = Math.max(36, w * 0.08);
  for (let x = -40; x < w + 60; x += stripeW) {
    const idx = Math.floor((x + 40) / stripeW);
    ctx.fillStyle = idx % 2 === 0 ? '#FB7185' : '#FFF7ED';
    ctx.fillRect(x, -10, stripeW + 1, awnH);
    ctx.beginPath();
    ctx.arc(x + stripeW / 2, awnH - 10, stripeW / 2, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#111317';
    ctx.lineWidth = lw * 0.85;
    ctx.stroke();
  }

  // Bread shelves & sign
  ctx.save();
  ctx.translate(px * 0.4, 0);
  const shW = isP ? w * 0.7 : w * 0.44;
  const shX = w * 0.5 - shW / 2;
  ctx.fillStyle = '#92400E';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw * 1.2;
  roundRect(ctx, w * 0.5 - w * 0.16, h * 0.135, w * 0.32, h * 0.075, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FEF3C7';
  ctx.font = `800 ${Math.round(Math.min(w, h) * 0.032)}px "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('FRESH BAKERY', w * 0.5, h * 0.184);

  [0.27, 0.39].forEach((yf, row) => {
    const sy = h * yf;
    ctx.fillStyle = '#B45309';
    roundRect(ctx, shX, sy, shW, h * 0.022, 4);
    ctx.fill();
    ctx.stroke();
    // Loaves & baguettes
    for (let i = 0; i < 4; i++) {
      const lx = shX + shW * (0.12 + i * 0.24);
      ctx.fillStyle = row === 0 ? '#D97706' : '#F59E0B';
      roundRect(ctx, lx - 22, sy - 20, 44, 22, 11);
      ctx.fill();
      ctx.stroke();
    }
  });

  // Glass pastry display counter
  const cW = isP ? w * 0.78 : w * 0.54;
  const cX = w * 0.5 - cW / 2;
  const cTop = floorY - h * 0.22;
  ctx.fillStyle = '#FDE68A';
  roundRect(ctx, cX, floorY - h * 0.11, cW, h * 0.11, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(224, 242, 254, 0.78)';
  ctx.strokeStyle = '#111317';
  roundRect(ctx, cX + 8, cTop, cW - 16, h * 0.11, 10);
  ctx.fill();
  ctx.stroke();
  // Cupcakes & cakes inside display
  ['#F472B6', '#FBBF24', '#A78BFA', '#34D399', '#FB7185'].forEach((col, i) => {
    const pxX = cX + cW * (0.14 + i * 0.18);
    if (pxX > cX + cW - 24) return;
    ctx.fillStyle = '#B45309';
    ctx.fillRect(pxX - 10, cTop + h * 0.072, 20, 14);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(pxX, cTop + h * 0.068, 12, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(pxX, cTop + h * 0.048, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // Checkered tile floor
  const tileS = Math.max(30, w * 0.055);
  for (let y = floorY; y < h + 40; y += tileS * 0.65) {
    for (let x = -40; x < w + 40; x += tileS) {
      const alt = (Math.floor(x / tileS) + Math.floor((y - floorY) / (tileS * 0.65))) % 2 === 0;
      ctx.fillStyle = alt ? '#FDE68A' : '#FFFFFF';
      ctx.fillRect(x, y, tileS + 1, tileS * 0.66);
    }
  }
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();

  // Warm swaying pendant
  const sway = Math.sin(t * 1.1) * 3;
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw * 0.7;
  ctx.beginPath();
  ctx.moveTo(w * 0.16, awnH);
  ctx.lineTo(w * 0.16 + sway, awnH + h * 0.09);
  ctx.stroke();
  ctx.fillStyle = '#FCD34D';
  ctx.beginPath();
  ctx.arc(w * 0.16 + sway, awnH + h * 0.09 + 10, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

// 12. Classroom (green chalkboard, clock, corkboard, student desks)
function drawClassroom(ctx, w, h, floorY, lw, px) {
  const isP = h > w;
  ctx.fillStyle = '#FEF9C3';
  ctx.fillRect(-40, -40, w + 80, floorY + 40);
  // Lower wainscot
  ctx.fillStyle = '#D9B99B';
  ctx.fillRect(-40, floorY - h * 0.22, w + 80, h * 0.22);
  ctx.strokeStyle = '#4A2B18';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY - h * 0.22);
  ctx.lineTo(w + 40, floorY - h * 0.22);
  ctx.stroke();

  ctx.save();
  ctx.translate(px * 0.35, 0);
  // Green Chalkboard
  const cbW = isP ? w * 0.68 : w * 0.44;
  const cbH = h * 0.3;
  const cbX = w * 0.5 - cbW / 2;
  const cbY = h * 0.15;
  ctx.fillStyle = '#14532D';
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = lw * 2;
  roundRect(ctx, cbX, cbY, cbW, cbH, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = `700 ${Math.round(Math.min(w, h) * 0.036)}px "Inter", sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText('2 + 2 = 4', cbX + cbW * 0.08, cbY + cbH * 0.34);
  ctx.fillText('E = mc²', cbX + cbW * 0.08, cbY + cbH * 0.62);
  ctx.fillText('A B C...', cbX + cbW * 0.56, cbY + cbH * 0.48);

  // Wall clock above
  const ckR = Math.min(w, h) * 0.04;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.075, ckR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.075);
  ctx.lineTo(w * 0.5, h * 0.075 - ckR * 0.65);
  ctx.moveTo(w * 0.5, h * 0.075);
  ctx.lineTo(w * 0.5 + ckR * 0.5, h * 0.075 + ckR * 0.15);
  ctx.stroke();

  // Bulletin board left / Window right (desktop)
  if (!isP) {
    ctx.fillStyle = '#D97706';
    roundRect(ctx, w * 0.05, h * 0.19, w * 0.16, h * 0.2, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FBCFE8';
    ctx.fillRect(w * 0.07, h * 0.22, 30, 32);
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(w * 0.12, h * 0.25, 34, 28);
    ctx.fillStyle = '#BAE6FD';
    roundRect(ctx, w * 0.79, h * 0.15, w * 0.16, h * 0.3, 8);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Hardwood floor
  ctx.fillStyle = '#B08968';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();

  // Student desk silhouette left & right
  [isP ? 0.12 : 0.14, isP ? 0.62 : 0.7].forEach((xf) => {
    const dx = w * xf;
    const dw = isP ? w * 0.26 : w * 0.16;
    ctx.fillStyle = '#D97706';
    roundRect(ctx, dx, floorY - h * 0.13, dw, h * 0.025, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.fillRect(dx + 8, floorY - h * 0.105, 8, h * 0.105);
    ctx.fillRect(dx + dw - 16, floorY - h * 0.105, 8, h * 0.105);
  });
}

// 13. Living Room Sofa (plush couch, pillows, framed art, floor lamp, coffee table, rug)
function drawLivingRoom(ctx, w, h, floorY, lw, t, px) {
  const isP = h > w;
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, '#E0E7FF');
  wall.addColorStop(1, '#C7D2FE');
  ctx.fillStyle = wall;
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  ctx.save();
  ctx.translate(px * 0.35, 0);
  // Framed artwork
  const fw = isP ? w * 0.36 : w * 0.2;
  const fh = h * 0.19;
  const fx = w * 0.5 - fw / 2;
  ctx.fillStyle = '#FEF3C7';
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = lw * 1.6;
  roundRect(ctx, fx, h * 0.12, fw, fh, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F97316';
  ctx.beginPath();
  ctx.arc(fx + fw * 0.66, h * 0.12 + fh * 0.35, fh * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0D9488';
  ctx.beginPath();
  ctx.moveTo(fx + 6, h * 0.12 + fh - 6);
  ctx.lineTo(fx + fw * 0.4, h * 0.12 + fh * 0.45);
  ctx.lineTo(fx + fw - 6, h * 0.12 + fh - 6);
  ctx.closePath();
  ctx.fill();

  // Floor lamp right
  const lx = isP ? w * 0.86 : w * 0.84;
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = lw * 1.4;
  ctx.beginPath();
  ctx.moveTo(lx, floorY);
  ctx.lineTo(lx, floorY - h * 0.46);
  ctx.stroke();
  ctx.fillStyle = '#FDE047';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(lx - 26, floorY - h * 0.44);
  ctx.lineTo(lx - 14, floorY - h * 0.53);
  ctx.lineTo(lx + 14, floorY - h * 0.53);
  ctx.lineTo(lx + 26, floorY - h * 0.44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Potted plant left
  const plX = isP ? w * 0.13 : w * 0.14;
  ctx.fillStyle = '#B45309';
  roundRect(ctx, plX - 20, floorY - h * 0.11, 40, h * 0.11, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#16A34A';
  [-18, 0, 18].forEach((ox, i) => {
    ctx.beginPath();
    ctx.ellipse(plX + ox, floorY - h * (0.16 + (i === 1 ? 0.04 : 0)) + Math.sin(t + i) * 2, 12, 26, ox * 0.02, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Plush teal sofa
  const sw = isP ? w * 0.62 : w * 0.44;
  const sx = w * 0.5 - sw / 2;
  ctx.fillStyle = '#0F766E';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw * 1.2;
  roundRect(ctx, sx, floorY - h * 0.2, sw, h * 0.14, 18);
  ctx.fill();
  ctx.stroke();
  // Cushions & arms
  ctx.fillStyle = '#14B8A6';
  roundRect(ctx, sx + 14, floorY - h * 0.1, sw - 28, h * 0.08, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0D9488';
  roundRect(ctx, sx - 12, floorY - h * 0.14, 28, h * 0.13, 10);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, sx + sw - 16, floorY - h * 0.14, 28, h * 0.13, 10);
  ctx.fill();
  ctx.stroke();
  // Throw pillows
  ctx.fillStyle = '#FBBF24';
  roundRect(ctx, sx + 22, floorY - h * 0.16, 34, 34, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FB7185';
  roundRect(ctx, sx + sw - 56, floorY - h * 0.16, 34, 34, 8);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Floor & cozy area rug
  ctx.fillStyle = '#92400E';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();
  ctx.fillStyle = '#FDE68A';
  roundRect(ctx, w * 0.16, floorY + (h - floorY) * 0.16, w * 0.68, (h - floorY) * 0.48, 16);
  ctx.fill();
  ctx.stroke();
}

// 14. Kitchen (tiled backsplash, cabinets, fridge, stove with steaming pot, window)
function drawKitchen(ctx, w, h, floorY, lw, t, px) {
  const isP = h > w;
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  // Subtle tile backsplash band
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-40, floorY - h * 0.34, w + 80, h * 0.18);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.lineWidth = 1.2;
  for (let x = 0; x < w; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, floorY - h * 0.34);
    ctx.lineTo(x, floorY - h * 0.16);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(px * 0.35, 0);
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw * 1.1;
  // Upper cabinets
  const cabW = isP ? w * 0.3 : w * 0.22;
  [0.08, 0.35].forEach((xf) => {
    ctx.fillStyle = '#F59E0B';
    roundRect(ctx, w * xf, h * 0.12, cabW, h * 0.18, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111317';
    ctx.beginPath();
    ctx.arc(w * xf + cabW * 0.85, h * 0.25, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Tall mint fridge right
  const frW = isP ? w * 0.25 : w * 0.16;
  const frX = w - frW - w * 0.06;
  ctx.fillStyle = '#99F6E4';
  roundRect(ctx, frX, floorY - h * 0.46, frW, h * 0.46, 14);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(frX, floorY - h * 0.28);
  ctx.lineTo(frX + frW, floorY - h * 0.28);
  ctx.stroke();
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(frX + 12, floorY - h * 0.38, 6, 26);
  ctx.fillRect(frX + 12, floorY - h * 0.24, 6, 36);

  // Counter & stove
  const ctrW = frX - w * 0.08;
  ctx.fillStyle = '#D97706';
  roundRect(ctx, w * 0.05, floorY - h * 0.18, ctrW, h * 0.18, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(w * 0.04, floorY - h * 0.2, ctrW + 12, h * 0.025);
  ctx.strokeRect(w * 0.04, floorY - h * 0.2, ctrW + 12, h * 0.025);

  // Steaming pot on counter
  const potX = w * 0.28;
  const potY = floorY - h * 0.2;
  ctx.fillStyle = '#EF4444';
  roundRect(ctx, potX - 24, potY - 28, 48, 28, 6);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = lw;
  for (let i = -1; i <= 1; i++) {
    const wave = Math.sin(t * 3 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(potX + i * 12, potY - 34);
    ctx.quadraticCurveTo(potX + i * 12 + wave, potY - 52, potX + i * 12, potY - 68);
    ctx.stroke();
  }
  ctx.restore();

  // Floor
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();
}

// 15. Bus Stop (glass shelter, schedule board, yellow stop pole, bench, street curb)
function drawBusStop(ctx, w, h, floorY, lw, t, farX, midX) {
  const isP = h > w;
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, '#38BDF8');
  sky.addColorStop(1, '#E0F2FE');
  ctx.fillStyle = sky;
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  // Far city skyline
  ctx.save();
  ctx.translate(farX, 0);
  ctx.fillStyle = '#94A3B8';
  [0.05, 0.22, 0.42, 0.64, 0.82].forEach((xf, i) => {
    ctx.fillRect(w * xf, floorY - h * (0.28 + (i % 2) * 0.1), w * 0.14, h * 0.4);
  });
  ctx.restore();

  // Passing clouds
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 2; i++) {
    const cx = ((w * (0.2 + i * 0.5) + t * 14) % (w * 1.2)) - w * 0.1;
    ctx.beginPath();
    ctx.arc(cx, h * 0.16, 26, 0, Math.PI * 2);
    ctx.arc(cx + 28, h * 0.14, 32, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bus Stop Shelter
  ctx.save();
  ctx.translate(midX * 0.45, 0);
  const shW = isP ? w * 0.66 : w * 0.48;
  const shX = w * 0.5 - shW / 2 - (isP ? 0 : w * 0.05);
  const shTop = floorY - h * 0.36;
  ctx.fillStyle = 'rgba(186, 230, 253, 0.62)';
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = lw * 1.3;
  ctx.fillRect(shX, shTop, shW, h * 0.36);
  ctx.strokeRect(shX, shTop, shW, h * 0.36);
  // Roof overhang
  ctx.fillStyle = '#0284C7';
  roundRect(ctx, shX - 18, shTop - 20, shW + 36, 26, 10);
  ctx.fill();
  ctx.stroke();
  // Route map poster
  ctx.fillStyle = '#FEF08A';
  roundRect(ctx, shX + 18, shTop + 26, shW * 0.28, h * 0.16, 6);
  ctx.fill();
  ctx.stroke();
  // Shelter bench
  ctx.fillStyle = '#B45309';
  roundRect(ctx, shX + shW * 0.36, floorY - h * 0.1, shW * 0.56, 18, 6);
  ctx.fill();
  ctx.stroke();

  // Yellow Bus Stop sign pole
  const poleX = shX + shW + (isP ? 28 : 54);
  ctx.fillStyle = '#475569';
  ctx.fillRect(poleX - 5, floorY - h * 0.44, 10, h * 0.44);
  ctx.strokeRect(poleX - 5, floorY - h * 0.44, 10, h * 0.44);
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(poleX, floorY - h * 0.44, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#111317';
  ctx.font = `800 13px "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('BUS', poleX, floorY - h * 0.44 + 5);
  ctx.restore();

  // Sidewalk & road
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(-40, floorY, w + 80, (h - floorY) * 0.42);
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();
  const roadY = floorY + (h - floorY) * 0.42;
  ctx.fillStyle = '#334155';
  ctx.fillRect(-40, roadY, w + 80, h - roadY + 40);
  ctx.fillStyle = '#FACC15';
  for (let x = 20; x < w; x += w * 0.18) {
    ctx.fillRect(x, roadY + (h - roadY) * 0.35, w * 0.09, 8);
  }
}

// 16. Metro / Train Station (vaulted ceiling, arrival board, yellow safety line, commuter train)
function drawMetroStation(ctx, w, h, floorY, lw, t, farX, midX) {
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, '#1E293B');
  wall.addColorStop(1, '#334155');
  ctx.fillStyle = wall;
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  // Vaulted ceiling lights
  ctx.fillStyle = '#E0F2FE';
  for (let x = w * 0.12; x < w; x += w * 0.25) {
    roundRect(ctx, x - 34, h * 0.06, 68, 12, 6);
    ctx.fill();
  }

  // Hanging LED arrival sign
  ctx.save();
  ctx.translate(midX * 0.3, 0);
  const sgW = Math.min(w * 0.42, 310);
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw * 1.2;
  roundRect(ctx, w * 0.5 - sgW / 2, h * 0.14, sgW, h * 0.09, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FACC15';
  ctx.font = `800 ${Math.round(Math.min(w, h) * 0.028)}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('METRO · 2 MIN', w * 0.5, h * 0.196);
  ctx.restore();

  // Animated commuter train car in background
  ctx.save();
  const trainSlide = Math.sin(t * 0.35) * 28 + farX * 0.5;
  ctx.translate(trainSlide, 0);
  const trY = floorY - h * 0.3;
  const trH = h * 0.26;
  ctx.fillStyle = '#E2E8F0';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw * 1.2;
  roundRect(ctx, w * 0.04, trY, w * 0.92, trH, 16);
  ctx.fill();
  ctx.stroke();
  // Accent stripe
  ctx.fillStyle = '#0EA5E9';
  ctx.fillRect(w * 0.045, trY + trH * 0.62, w * 0.91, trH * 0.14);
  // Glowing windows
  for (let i = 0; i < 5; i++) {
    const wx = w * (0.1 + i * 0.17);
    ctx.fillStyle = '#38BDF8';
    roundRect(ctx, wx, trY + trH * 0.18, w * 0.12, trH * 0.36, 8);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Platform concrete floor & bright yellow safety line
  ctx.fillStyle = '#64748B';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(-40, floorY + 6, w + 80, Math.max(10, h * 0.022));
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();
}

// 17. Restaurant Booth (tufted crimson diner booths, brass lamps, checkered border, table)
function drawRestaurantBooth(ctx, w, h, floorY, lw, t, px) {
  const isP = h > w;
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, '#7F1D1D');
  wall.addColorStop(1, '#450A0A');
  ctx.fillStyle = wall;
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  // Subtle vertical wood panelling
  ctx.strokeStyle = 'rgba(255,215,170,0.12)';
  ctx.lineWidth = 2;
  for (let x = 0; x < w; x += w * 0.09) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, floorY);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(px * 0.35, 0);
  // Warm arched wall sconces
  [0.2, 0.8].forEach((xf, i) => {
    const lx = w * xf;
    const glow = ctx.createRadialGradient(lx, h * 0.28, 6, lx, h * 0.28, h * 0.2);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.5)');
    glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, h * 0.28, h * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDE68A';
    ctx.strokeStyle = '#111317';
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(lx, h * 0.28 + Math.sin(t + i) * 1.5, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Neon "DINER" plaque center
  ctx.fillStyle = '#111317';
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = lw * 1.4;
  roundRect(ctx, w * 0.5 - w * 0.14, h * 0.14, w * 0.28, h * 0.09, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FDE047';
  ctx.font = `800 ${Math.round(Math.min(w, h) * 0.036)}px "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('DINER', w * 0.5, h * 0.198);

  // Tufted red booths on left & right + central booth table
  const bW = isP ? w * 0.24 : w * 0.17;
  [w * 0.08, w * 0.92 - bW].forEach((bx) => {
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#111317';
    ctx.lineWidth = lw * 1.2;
    roundRect(ctx, bx, floorY - h * 0.28, bW, h * 0.28, 16);
    ctx.fill();
    ctx.stroke();
  });
  const tW = isP ? w * 0.36 : w * 0.28;
  ctx.fillStyle = '#F8FAFC';
  roundRect(ctx, w * 0.5 - tW / 2, floorY - h * 0.14, tW, h * 0.032, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#334155';
  ctx.fillRect(w * 0.5 - 8, floorY - h * 0.11, 16, h * 0.11);
  ctx.restore();

  // Floor
  ctx.fillStyle = '#292524';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();
}

// 18. Gym (rubber floor, giant wall mirror, dumbbell rack, bench press, banner)
function drawGym(ctx, w, h, floorY, lw, px) {
  const isP = h > w;
  ctx.fillStyle = '#334155';
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  ctx.save();
  ctx.translate(px * 0.35, 0);
  // Wide gym wall mirror
  const mW = isP ? w * 0.72 : w * 0.56;
  const mH = h * 0.34;
  const mX = w * 0.5 - mW / 2;
  const mY = h * 0.18;
  ctx.fillStyle = '#BAE6FD';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = lw * 1.4;
  roundRect(ctx, mX, mY, mW, mH, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.moveTo(mX + mW * 0.16, mY + mH);
  ctx.lineTo(mX + mW * 0.36, mY);
  ctx.lineTo(mX + mW * 0.44, mY);
  ctx.lineTo(mX + mW * 0.24, mY + mH);
  ctx.closePath();
  ctx.fill();

  // Motivational banner
  ctx.fillStyle = '#EF4444';
  roundRect(ctx, w * 0.5 - w * 0.2, h * 0.06, w * 0.4, h * 0.075, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${Math.round(Math.min(w, h) * 0.032)}px "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('NO PAIN NO GAIN', w * 0.5, h * 0.109);

  // Dumbbell rack left
  const rX = isP ? w * 0.08 : w * 0.1;
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(rX, floorY - h * 0.18, 92, 10);
  ctx.fillRect(rX + 6, floorY - h * 0.18, 8, h * 0.18);
  ctx.fillRect(rX + 78, floorY - h * 0.18, 8, h * 0.18);
  [18, 46, 74].forEach((ox) => {
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(rX + ox, floorY - h * 0.19, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Barbell plates right
  const bX = isP ? w * 0.78 : w * 0.82;
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(bX - 42, floorY - h * 0.15, 84, 8);
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(bX - 40, floorY - h * 0.145, 22, 0, Math.PI * 2);
  ctx.arc(bX + 40, floorY - h * 0.145, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Dark rubber mat floor
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();
}

// 19. Supermarket (stocked colorful shelves, hanging aisle signs, tiled floor, cart)
function drawSupermarket(ctx, w, h, floorY, lw, px) {
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(-40, -40, w + 80, floorY + 40);

  // Overhead strip lights
  ctx.fillStyle = '#E0F2FE';
  for (let x = w * 0.1; x < w; x += w * 0.28) {
    ctx.fillRect(x, h * 0.04, w * 0.16, 10);
  }

  ctx.save();
  ctx.translate(px * 0.35, 0);
  // Hanging aisle signs
  ['AISLE 1', 'AISLE 2', 'FRESH'].forEach((label, i) => {
    const sx = w * (0.2 + i * 0.3);
    ctx.fillStyle = i === 2 ? '#16A34A' : '#0284C7';
    ctx.strokeStyle = '#111317';
    ctx.lineWidth = lw;
    roundRect(ctx, sx - 54, h * 0.11, 108, 34, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 14px "Inter", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(label, sx, h * 0.11 + 22);
  });

  // Tall colorful grocery shelves left & right
  const palette = ['#EF4444', '#FACC15', '#22C55E', '#3B82F6', '#F97316', '#A855F7'];
  const shelfXList = [w * 0.04, w * 0.72];
  shelfXList.forEach((sx, si) => {
    const sw = w * 0.24;
    const sh = h * 0.48;
    const sy = floorY - sh;
    ctx.fillStyle = '#CBD5E1';
    ctx.strokeStyle = '#111317';
    ctx.lineWidth = lw * 1.1;
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeRect(sx, sy, sw, sh);
    for (let row = 0; row < 4; row++) {
      const ry = sy + sh * (0.2 + row * 0.22);
      ctx.fillStyle = '#475569';
      ctx.fillRect(sx, ry, sw, 6);
      for (let col = 0; col < 3; col++) {
        ctx.fillStyle = palette[(row + col + si * 2) % palette.length];
        ctx.fillRect(sx + 10 + col * ((sw - 24) / 3), ry - 26, (sw - 36) / 3, 24);
        ctx.strokeRect(sx + 10 + col * ((sw - 24) / 3), ry - 26, (sw - 36) / 3, 24);
      }
    }
  });
  ctx.restore();

  // Shiny white tile floor
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = lw * 0.8;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();
}

// 20. Mall Corridor (glass skylight atrium, upper balcony railings, glowing storefronts, planters)
function drawMallCorridor(ctx, w, h, floorY, lw, t, farX, midX) {
  // Bright glass atrium skylight
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.3);
  sky.addColorStop(0, '#38BDF8');
  sky.addColorStop(1, '#E0F2FE');
  ctx.fillStyle = sky;
  ctx.fillRect(-40, -40, w + 80, h * 0.3);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = lw * 1.4;
  ctx.save();
  ctx.translate(farX * 0.4, 0);
  for (let x = 0; x < w + 80; x += w * 0.14) {
    ctx.beginPath();
    ctx.moveTo(x, -10);
    ctx.lineTo(w * 0.5 + (x - w * 0.5) * 0.5, h * 0.28);
    ctx.stroke();
  }
  ctx.restore();

  // Upper floor & railings
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(-40, h * 0.24, w + 80, floorY - h * 0.24);
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, h * 0.44);
  ctx.lineTo(w + 40, h * 0.44);
  ctx.stroke();

  // Glowing boutique storefronts
  ctx.save();
  ctx.translate(midX * 0.35, 0);
  const stores = [
    { x: 0.04, col: '#F472B6', label: 'FASHION' },
    { x: 0.36, col: '#60A5FA', label: 'TECH' },
    { x: 0.68, col: '#FBBF24', label: 'SHOES' },
  ];
  stores.forEach((st) => {
    const sx = w * st.x;
    const sw = w * 0.28;
    ctx.fillStyle = '#FEFCE8';
    ctx.strokeStyle = '#111317';
    ctx.lineWidth = lw * 1.1;
    ctx.fillRect(sx, floorY - h * 0.27, sw, h * 0.27);
    ctx.strokeRect(sx, floorY - h * 0.27, sw, h * 0.27);
    ctx.fillStyle = st.col;
    ctx.fillRect(sx, floorY - h * 0.27, sw, h * 0.075);
    ctx.strokeRect(sx, floorY - h * 0.27, sw, h * 0.075);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.round(Math.min(w, h) * 0.025)}px "Inter", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(st.label, sx + sw / 2, floorY - h * 0.222);
  });

  // Central palm planter
  const pxC = w * 0.5;
  ctx.fillStyle = '#94A3B8';
  roundRect(ctx, pxC - 28, floorY - 34, 56, 34, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#16A34A';
  [-20, 0, 20].forEach((ox, i) => {
    ctx.beginPath();
    ctx.ellipse(pxC + ox, floorY - 56 + Math.sin(t * 1.4 + i) * 2, 12, 24, ox * 0.03, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();

  // Polished reflective floor
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();
}

// 21. Beach (turquoise ocean with animated waves, golden sand, umbrella, palm tree, sailboat)
function drawBeach(ctx, w, h, floorY, lw, t, farX, midX) {
  const oceanTop = floorY - h * 0.22;
  const sky = ctx.createLinearGradient(0, 0, 0, oceanTop);
  sky.addColorStop(0, '#0EA5E9');
  sky.addColorStop(1, '#BAE6FD');
  ctx.fillStyle = sky;
  ctx.fillRect(-40, -40, w + 80, oceanTop + 40);

  // Far sun & sailboat
  ctx.save();
  ctx.translate(farX, 0);
  ctx.fillStyle = '#FACC15';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.arc(w * 0.8, h * 0.16, Math.min(w, h) * 0.068, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const bx = w * 0.26 + Math.sin(t * 0.6) * 14;
  ctx.fillStyle = '#78350F';
  ctx.beginPath();
  ctx.moveTo(bx - 24, oceanTop);
  ctx.lineTo(bx + 24, oceanTop);
  ctx.lineTo(bx + 16, oceanTop + 12);
  ctx.lineTo(bx - 16, oceanTop + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(bx, oceanTop - 36);
  ctx.lineTo(bx + 22, oceanTop);
  ctx.lineTo(bx, oceanTop);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Turquoise ocean with gentle animated foam waves
  const sea = ctx.createLinearGradient(0, oceanTop, 0, floorY);
  sea.addColorStop(0, '#0284C7');
  sea.addColorStop(1, '#2DD4BF');
  ctx.fillStyle = sea;
  ctx.fillRect(-40, oceanTop, w + 80, floorY - oceanTop + 12);
  ctx.strokeStyle = '#F0FDFA';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    const wy = oceanTop + h * (0.06 + i * 0.065) + Math.sin(t * 2 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(-20, wy);
    ctx.quadraticCurveTo(w * 0.25, wy - 6, w * 0.5, wy);
    ctx.quadraticCurveTo(w * 0.75, wy + 6, w + 20, wy);
    ctx.stroke();
  }

  // Golden beach sand
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(-40, floorY, w + 80, h - floorY + 40);
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-40, floorY);
  ctx.lineTo(w + 40, floorY);
  ctx.stroke();

  // Swaying palm tree left & striped umbrella right
  ctx.save();
  ctx.translate(midX * 0.4, 0);
  const pxT = w * 0.14;
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(pxT, floorY);
  ctx.quadraticCurveTo(pxT - 20, floorY - h * 0.22, pxT + 12, floorY - h * 0.42);
  ctx.stroke();
  ctx.fillStyle = '#16A34A';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  [-1, -0.4, 0.4, 1].forEach((ang, i) => {
    ctx.save();
    ctx.translate(pxT + 12, floorY - h * 0.42);
    ctx.rotate(ang + Math.sin(t * 1.4 + i) * 0.06);
    ctx.beginPath();
    ctx.ellipse(32, 0, 36, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Striped beach umbrella
  const ux = w * 0.8;
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = lw * 1.4;
  ctx.beginPath();
  ctx.moveTo(ux, floorY);
  ctx.lineTo(ux - 10, floorY - h * 0.25);
  ctx.stroke();
  ctx.fillStyle = '#EF4444';
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.arc(ux - 10, floorY - h * 0.23, 52, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(ux - 10, floorY - h * 0.23, 52, Math.PI * 1.33, Math.PI * 1.66);
  ctx.lineTo(ux - 10, floorY - h * 0.23);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
