// Clean Grounded Storytime Props & Reactions
// Anchors props naturally to tables/surfaces, character hand height, or neat upper-side corners
// with sensible scale — NO random floating sky props or mismatched shadows!

import { getSceneCast, getActiveCastIndex, getSlotLayout } from '../data/characters.js';

function easeOutBack(x) {
  const c1 = 1.6;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

const SURFACE_PROPS = new Set(['coffee-mug', 'money-stack', 'playing-cards', 'charts']);
const HAND_PROPS = new Set(['smartphone', 'hairdryer']);
const REACTION_PROPS = new Set(['comic-reactions', 'question-mark', 'lightbulb', 'arrows']);

export function drawProps(ctx, w, h, scene, sceneTime, sceneProgress, bgIsDark) {
  const propList = (scene.props || []).slice(0, 2);
  if (propList.length === 0) return;

  const isPortrait = h > w;
  const floorY = isPortrait ? h * 0.725 : h * 0.78;
  const cast = getSceneCast(scene);
  const castCount = cast.length;
  const activeIdx = getActiveCastIndex(scene, castCount);
  const hasRightProp = !isPortrait && castCount === 1 && propList.length > 0;
  const layout = getSlotLayout(castCount, w, h, hasRightProp);
  const charHeight = (isPortrait ? h * 0.34 : h * 0.56) * layout.scale;
  const unit = Math.min(w, h) * (isPortrait ? 0.088 : 0.085);
  const outline = '#111317';
  const accent = bgIsDark ? '#00F0FF' : '#FF6B35';

  const speakerSlot = layout.slots[activeIdx] || layout.slots[0];
  const speakerX = speakerSlot.x;
  const speakerFacing = speakerSlot.facing;

  let surfaceIdx = 0;
  let handIdx = 0;
  let reactIdx = 0;

  propList.forEach((propId, idx) => {
    const pop = Math.min(1, Math.max(0, (sceneTime - idx * 0.14) / 0.36));
    const scale = pop > 0 ? easeOutBack(pop) : 0;
    if (scale <= 0.01) return;

    let x = w * 0.72;
    let y = floorY - h * 0.14;
    let drawGroundShadow = false;
    let bob = 0;
    let propScale = scale;

    if (SURFACE_PROPS.has(propId)) {
      // Grounded on table/desk/corner floor surface — NEVER high in the sky
      if (castCount === 1) {
        x = surfaceIdx === 0 ? (isPortrait ? w * 0.76 : w * 0.73) : (isPortrait ? w * 0.24 : w * 0.18);
      } else if (castCount === 2) {
        x = surfaceIdx === 0 ? w * 0.5 : activeIdx === 0 ? w * 0.14 : w * 0.86;
      } else {
        // Group scenes (3–4 chars): tuck neatly to outer edges so nobody gets blocked
        x = surfaceIdx === 0 ? w * 0.085 : w * 0.915;
      }
      y = floorY - unit * (castCount >= 3 ? 0.46 : 0.56);
      propScale = scale * (propId === 'charts' ? 0.86 : castCount >= 3 ? 0.64 : 0.78);
      drawGroundShadow = true;
      surfaceIdx++;
    } else if (HAND_PROPS.has(propId)) {
      // Neat handheld/chest level right beside the active speaker
      const sideOffset = castCount >= 3 ? (isPortrait ? w * 0.095 : w * 0.075) : (isPortrait ? w * 0.15 : w * 0.11);
      x = Math.max(w * 0.08, Math.min(w * 0.92, speakerX + speakerFacing * sideOffset + handIdx * 22 * speakerFacing));
      y = floorY - charHeight * 0.45;
      bob = Math.sin(sceneTime * 2.8 + idx) * (unit * 0.04);
      propScale = scale * (castCount >= 3 ? 0.60 : 0.72);
      handIdx++;
    } else if (propId === 'speech-bubble') {
      // Crisp side-corner comic bubble beside/above active speaker's head (no ground shadow)
      x = castCount === 1
        ? Math.min(w * 0.76, speakerX + (isPortrait ? w * 0.08 : w * 0.24))
        : Math.max(w * 0.18, Math.min(w * 0.82, speakerX + speakerFacing * (w * 0.05)));
      y = Math.max(h * 0.16, floorY - charHeight * 1.12);
      propScale = scale * (castCount >= 3 ? 0.76 : 0.88);
    } else if (REACTION_PROPS.has(propId)) {
      // Compact reaction badge tucked neatly beside active speaker's temple
      const side = speakerFacing * (castCount >= 3 ? (isPortrait ? w * 0.085 : w * 0.065) : (isPortrait ? w * 0.12 : w * 0.085));
      x = Math.max(w * 0.09, Math.min(w * 0.91, speakerX + side + reactIdx * 24 * speakerFacing));
      y = Math.max(h * 0.16, floorY - charHeight * 0.90);
      bob = Math.sin(sceneTime * 3.4 + idx) * (unit * 0.05);
      propScale = scale * (castCount >= 3 ? 0.58 : 0.68);
      reactIdx++;
    }

    // Only draw contact shadow for grounded surface props (tables/floor)
    if (drawGroundShadow) {
      ctx.save();
      ctx.translate(x, floorY + 2);
      ctx.scale(propScale, propScale);
      ctx.fillStyle = bgIsDark ? 'rgba(0, 0, 0, 0.36)' : 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 0, unit * (propId === 'charts' ? 0.92 : 0.68), unit * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(propScale, propScale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    switch (propId) {
      case 'smartphone':
        drawSmartphone(ctx, unit, sceneTime, outline);
        break;
      case 'coffee-mug':
        drawCoffeeMug(ctx, unit, sceneTime, outline);
        break;
      case 'money-stack':
        drawMoneyStack(ctx, unit, sceneTime, outline);
        break;
      case 'playing-cards':
        drawPlayingCards(ctx, unit, sceneTime, outline);
        break;
      case 'hairdryer':
        drawHairdryer(ctx, unit, sceneTime, outline);
        break;
      case 'comic-reactions':
        drawComicReactions(ctx, unit, sceneTime, outline);
        break;
      case 'lightbulb':
        drawLightbulb(ctx, unit, sceneTime, outline, bgIsDark);
        break;
      case 'question-mark':
        drawQuestionMark(ctx, unit, sceneTime, outline, accent);
        break;
      case 'charts':
        drawGrowthChart(ctx, unit, Math.min(1, Math.max(0.22, sceneProgress * 2.4)), outline, accent);
        break;
      case 'arrows':
        drawArrows(ctx, unit, sceneTime, outline, accent);
        break;
      case 'speech-bubble':
        drawSpeechBubble(ctx, unit, scene.bubbleText || 'No way!!', outline, isPortrait);
        break;
      default:
        break;
    }

    ctx.restore();
  });
}

function drawSmartphone(ctx, u, t, outline) {
  ctx.rotate(Math.sin(t * 2.2) * 0.06);
  const pw = u * 0.84;
  const ph = u * 1.4;
  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.4, u * 0.075);
  roundRect(ctx, -pw / 2, -ph / 2, pw, ph, u * 0.16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#38BDF8';
  roundRect(ctx, -pw * 0.4, -ph * 0.38, pw * 0.8, ph * 0.72, u * 0.08);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, -pw * 0.32, -ph * 0.25, pw * 0.5, ph * 0.16, u * 0.06);
  ctx.fill();
  ctx.fillStyle = '#FACC15';
  roundRect(ctx, -pw * 0.16, -ph * 0.02, pw * 0.48, ph * 0.16, u * 0.06);
  ctx.fill();

  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.arc(pw * 0.42, -ph * 0.42, u * 0.18 * (0.92 + Math.sin(t * 6) * 0.08), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${Math.round(u * 0.22)}px "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', pw * 0.42, -ph * 0.41);
}

function drawCoffeeMug(ctx, u, t, outline) {
  // Subtle rising steam wisps right above rim
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = Math.max(2.2, u * 0.06);
  for (let i = -1; i <= 1; i++) {
    const sx = i * u * 0.22;
    const wave = Math.sin(t * 3.5 + i * 1.4) * u * 0.08;
    ctx.beginPath();
    ctx.moveTo(sx, -u * 0.36);
    ctx.quadraticCurveTo(sx + wave, -u * 0.62, sx - wave * 0.5, -u * 0.86);
    ctx.stroke();
  }

  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(3, u * 0.12);
  ctx.beginPath();
  ctx.arc(u * 0.44, u * 0.08, u * 0.23, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();
  ctx.strokeStyle = '#F97316';
  ctx.lineWidth = Math.max(1.8, u * 0.06);
  ctx.stroke();

  ctx.fillStyle = '#F97316';
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.4, u * 0.075);
  roundRect(ctx, -u * 0.44, -u * 0.32, u * 0.88, u * 0.82, u * 0.14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#451A03';
  ctx.beginPath();
  ctx.ellipse(0, -u * 0.28, u * 0.38, u * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(-u * 0.36, u * 0.06, u * 0.72, u * 0.16);
}

function drawMoneyStack(ctx, u, t, outline) {
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.4, u * 0.075);
  for (let i = 2; i >= 0; i--) {
    const oy = -i * u * 0.12;
    ctx.fillStyle = i === 0 ? '#16A34A' : i === 1 ? '#22C55E' : '#4ADE80';
    roundRect(ctx, -u * 0.76, -u * 0.1 + oy, u * 1.52, u * 0.58, u * 0.08);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(-u * 0.2, -u * 0.34, u * 0.4, u * 0.58);
  ctx.strokeRect(-u * 0.2, -u * 0.34, u * 0.4, u * 0.58);
  ctx.fillStyle = '#14532D';
  ctx.font = `900 ${Math.round(u * 0.44)}px "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$', 0, -u * 0.04);
  ctx.fillStyle = '#FACC15';
  const sp = 0.85 + Math.sin(t * 5) * 0.15;
  ctx.beginPath();
  ctx.arc(u * 0.8, -u * 0.26, u * 0.13 * sp, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawPlayingCards(ctx, u, t, outline) {
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.2, u * 0.065);
  [-0.26, 0, 0.26].forEach((rot, idx) => {
    ctx.save();
    ctx.rotate(rot + Math.sin(t * 2.0 + idx) * 0.03);
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, -u * 0.32, -u * 0.56, u * 0.64, u * 0.96, u * 0.1);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = idx === 1 ? '#111317' : '#EF4444';
    ctx.font = `900 ${Math.round(u * 0.38)}px "Inter", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(idx === 1 ? '♠' : '♥', 0, -u * 0.08);
    ctx.restore();
  });
}

function drawHairdryer(ctx, u, t, outline) {
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = Math.max(2.2, u * 0.065);
  for (let i = -1; i <= 1; i++) {
    const push = ((t * 1.6 + i * 0.2) % 1) * u * 0.42;
    ctx.globalAlpha = 1 - push / (u * 0.48);
    ctx.beginPath();
    ctx.moveTo(u * 0.54 + push, -u * 0.14 + i * u * 0.17);
    ctx.lineTo(u * 0.8 + push, -u * 0.14 + i * u * 0.2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.4, u * 0.07);
  ctx.fillStyle = '#334155';
  roundRect(ctx, -u * 0.44, -u * 0.05, u * 0.26, u * 0.64, u * 0.08);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FF6B35';
  roundRect(ctx, -u * 0.62, -u * 0.42, u * 1.02, u * 0.52, u * 0.22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1E293B';
  roundRect(ctx, u * 0.32, -u * 0.34, u * 0.22, u * 0.38, u * 0.06);
  ctx.fill();
  ctx.stroke();
}

function drawComicReactions(ctx, u, t, outline) {
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.2, u * 0.065);

  const dropY = Math.sin(t * 4.5) * u * 0.1;
  ctx.save();
  ctx.translate(-u * 0.32, -u * 0.12 + dropY);
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.moveTo(0, -u * 0.4);
  ctx.quadraticCurveTo(u * 0.3, 0, 0, u * 0.3);
  ctx.quadraticCurveTo(-u * 0.3, 0, 0, -u * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const pulse = 0.92 + Math.sin(t * 8) * 0.12;
  ctx.save();
  ctx.translate(u * 0.32, -u * 0.16);
  ctx.scale(pulse, pulse);
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(5.2, u * 0.18);
  drawAngerCross(ctx, u * 0.3);
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = Math.max(2.5, u * 0.09);
  drawAngerCross(ctx, u * 0.3);
  ctx.restore();
}

function drawAngerCross(ctx, r) {
  ctx.beginPath();
  ctx.moveTo(-r, -r * 0.3);
  ctx.quadraticCurveTo(-r * 0.25, -r * 0.25, -r * 0.3, -r);
  ctx.moveTo(r * 0.3, -r);
  ctx.quadraticCurveTo(r * 0.25, -r * 0.25, r, -r * 0.3);
  ctx.moveTo(r, r * 0.3);
  ctx.quadraticCurveTo(r * 0.25, r * 0.25, r * 0.3, r);
  ctx.moveTo(-r * 0.3, r);
  ctx.quadraticCurveTo(-r * 0.25, r * 0.25, -r, r * 0.3);
  ctx.stroke();
}

function drawLightbulb(ctx, u, t, outline, isDark) {
  const glow = 0.78 + Math.sin(t * 4.5) * 0.22;
  const r = u * 0.42;
  const halo = ctx.createRadialGradient(0, -u * 0.08, r * 0.2, 0, -u * 0.08, r * 1.9);
  halo.addColorStop(0, `rgba(250, 204, 21, ${0.48 * glow})`);
  halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -u * 0.08, r * 1.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = isDark ? '#FDE047' : '#F59E0B';
  ctx.lineWidth = Math.max(2.4, u * 0.068);
  for (let i = 0; i < 7; i++) {
    const ang = -Math.PI * 0.95 + (i / 6) * Math.PI * 0.9;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * r * 1.24, -u * 0.1 + Math.sin(ang) * r * 1.24);
    ctx.lineTo(Math.cos(ang) * r * 1.56, -u * 0.1 + Math.sin(ang) * r * 1.56);
    ctx.stroke();
  }

  ctx.fillStyle = '#FEF08A';
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.3, u * 0.072);
  ctx.beginPath();
  ctx.arc(0, -u * 0.1, r, Math.PI * 0.72, Math.PI * 2.28, false);
  ctx.quadraticCurveTo(r * 0.45, r * 0.65, r * 0.36, r * 0.85);
  ctx.lineTo(-r * 0.36, r * 0.85);
  ctx.quadraticCurveTo(-r * 0.45, r * 0.65, -r * 0.64, r * 0.56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#94A3B8';
  roundRect(ctx, -r * 0.35, r * 0.85, r * 0.7, r * 0.4, r * 0.12);
  ctx.fill();
  ctx.stroke();
}

function drawQuestionMark(ctx, u, t, outline, accent) {
  ctx.rotate(Math.sin(t * 2.8) * 0.1);
  ctx.font = `900 ${Math.round(u * 1.18)}px "Inter", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(5.5, u * 0.22);
  ctx.strokeStyle = outline;
  ctx.strokeText('?', 0, u * 0.05);
  ctx.fillStyle = '#FACC15';
  ctx.fillText('?', 0, u * 0.05);
  ctx.font = `900 ${Math.round(u * 0.44)}px "Inter", sans-serif`;
  ctx.fillStyle = accent;
  ctx.fillText('?', u * 0.52, -u * 0.38);
}

function drawGrowthChart(ctx, u, grow, outline, accent) {
  const cw = u * 1.65;
  const ch = u * 1.18;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.4, u * 0.072);
  roundRect(ctx, -cw / 2, -ch / 2 - u * 0.14, cw, ch, u * 0.14);
  ctx.fill();
  ctx.stroke();

  const axX = -cw / 2 + cw * 0.14;
  const axY = -ch / 2 + ch * 0.82 - u * 0.14;
  ctx.beginPath();
  ctx.moveTo(axX, -ch / 2 + ch * 0.18 - u * 0.14);
  ctx.lineTo(axX, axY);
  ctx.lineTo(cw / 2 - cw * 0.12, axY);
  ctx.stroke();

  [0.24, 0.42, 0.62, 0.88].forEach((hf, i) => {
    const bw = cw * 0.12;
    const bx = axX + cw * 0.05 + i * (bw + cw * 0.055);
    const bh = ch * 0.58 * hf * grow;
    ctx.fillStyle = i === 3 ? '#10B981' : i === 2 ? accent : '#38BDF8';
    roundRect(ctx, bx, axY - bh, bw, Math.max(2, bh), u * 0.04);
    ctx.fill();
    ctx.stroke();
  });
}

function drawArrows(ctx, u, t, outline, accent) {
  const pulse = Math.sin(t * 4) * (u * 0.05);
  ctx.translate(pulse * 0.6, -pulse * 0.6);
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(6.5, u * 0.24);
  ctx.beginPath();
  ctx.moveTo(-u * 0.56, u * 0.3);
  ctx.quadraticCurveTo(-u * 0.1, u * 0.24, u * 0.48, -u * 0.32);
  ctx.moveTo(u * 0.16, -u * 0.32);
  ctx.lineTo(u * 0.5, -u * 0.34);
  ctx.lineTo(u * 0.44, 0);
  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(3.2, u * 0.12);
  ctx.stroke();
}

function drawSpeechBubble(ctx, u, text, outline, isPortrait) {
  const maxW = isPortrait ? u * 2.9 : u * 2.7;
  ctx.font = `800 ${Math.round(u * 0.3)}px "Inter", "Noto Sans Devanagari", system-ui, sans-serif`;
  const lines = wrapLines(ctx, text.slice(0, 38), maxW - u * 0.45).slice(0, 2);
  const lineH = u * 0.38;
  const bh = Math.max(u * 0.88, lines.length * lineH + u * 0.4);
  const bw = Math.max(u * 1.6, Math.min(maxW, Math.max(...lines.map((l) => ctx.measureText(l).width)) + u * 0.6));
  const x = -bw / 2;
  const y = -bh / 2;

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.6, u * 0.075);
  roundRect(ctx, x, y, bw, bh, u * 0.24);
  ctx.fill();
  ctx.stroke();

  // Crisp speech bubble tail pointing toward speaker
  ctx.beginPath();
  ctx.moveTo(-u * 0.18, y + bh - 2);
  ctx.lineTo(-u * 0.4, y + bh + u * 0.32);
  ctx.lineTo(u * 0.16, y + bh - 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#111317';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = -((lines.length - 1) * lineH) / 2;
  lines.forEach((line, i) => ctx.fillText(line, 0, startY + i * lineH));
}

function wrapLines(ctx, text, maxWidth) {
  const words = (text || '').split(/\s+/).filter(Boolean);
  if (words.length === 0) return ['...'];
  const lines = [];
  let cur = words[0];
  for (let i = 1; i < words.length; i++) {
    const next = cur + ' ' + words[i];
    if (ctx.measureText(next).width <= maxWidth) cur = next;
    else {
      lines.push(cur);
      cur = words[i];
    }
  }
  lines.push(cur);
  return lines;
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
