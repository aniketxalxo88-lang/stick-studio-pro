// Storytime Cartoon Props & Reactions (bold black outlines)
// Smartphone, Coffee Mug, Cash/Money Stack, Playing Cards, Hairdryer, Speech Bubbles, Comic Sweat/Anger
// Plus Lightbulb, Charts, Arrows, Question Mark

function easeOutBack(x) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function drawProps(ctx, w, h, scene, sceneTime, sceneProgress, bgIsDark) {
  const propList = scene.props || [];
  if (propList.length === 0) return;

  const isPortrait = h > w;
  const unit = Math.min(w, h) * (isPortrait ? 0.115 : 0.12);
  const outline = '#111317';
  const accent = bgIsDark ? '#00F0FF' : '#FF6B35';
  const dual = Boolean(scene.dualMode);

  const slots = isPortrait
    ? [
        { x: w * 0.22, y: h * 0.24 },
        { x: w * 0.78, y: h * 0.24 },
        { x: w * 0.5, y: h * 0.16 },
        { x: w * 0.22, y: h * 0.36 },
        { x: w * 0.78, y: h * 0.36 },
      ]
    : dual
      ? [
          { x: w * 0.5, y: h * 0.24 },
          { x: w * 0.85, y: h * 0.25 },
          { x: w * 0.15, y: h * 0.25 },
          { x: w * 0.42, y: h * 0.43 },
          { x: w * 0.58, y: h * 0.43 },
        ]
      : [
          { x: w * 0.75, y: h * 0.32 },
          { x: w * 0.22, y: h * 0.26 },
          { x: w * 0.84, y: h * 0.56 },
          { x: w * 0.56, y: h * 0.22 },
          { x: w * 0.16, y: h * 0.54 },
        ];

  propList.forEach((propId, idx) => {
    const pos = slots[idx % slots.length];
    const pop = Math.min(1, Math.max(0, (sceneTime - idx * 0.16) / 0.38));
    const scale = pop > 0 ? easeOutBack(pop) : 0;
    if (scale <= 0.01) return;

    const bob = Math.sin(sceneTime * 2.6 + idx * 1.4) * (unit * 0.06);

    // Subtle soft ambient drop shadow underneath prop for depth
    ctx.save();
    ctx.translate(pos.x, pos.y + unit * 0.82);
    ctx.scale(scale * (1 - bob * 0.012), scale);
    ctx.fillStyle = bgIsDark ? 'rgba(0, 0, 0, 0.34)' : 'rgba(15, 23, 42, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 0, unit * 0.56, unit * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(pos.x, pos.y + bob);
    ctx.scale(scale, scale);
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
        drawGrowthChart(ctx, unit, Math.min(1, Math.max(0.18, sceneProgress * 2.4)), outline, accent);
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
  ctx.rotate(Math.sin(t * 2.2) * 0.08);
  const pw = u * 0.85;
  const ph = u * 1.42;
  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.5, u * 0.07);
  roundRect(ctx, -pw / 2, -ph / 2, pw, ph, u * 0.16);
  ctx.fill();
  ctx.stroke();

  // Bright screen
  ctx.fillStyle = '#38BDF8';
  roundRect(ctx, -pw * 0.4, -ph * 0.38, pw * 0.8, ph * 0.72, u * 0.08);
  ctx.fill();

  // Animated chat bubbles on screen
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, -pw * 0.32, -ph * 0.25, pw * 0.5, ph * 0.16, u * 0.06);
  ctx.fill();
  ctx.fillStyle = '#FACC15';
  roundRect(ctx, -pw * 0.16, -ph * 0.02, pw * 0.48, ph * 0.16, u * 0.06);
  ctx.fill();

  // Notification red badge popping
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.arc(pw * 0.42, -ph * 0.42, u * 0.18 * (0.9 + Math.sin(t * 6) * 0.1), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${Math.round(u * 0.22)}px "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', pw * 0.42, -ph * 0.41);
}

function drawCoffeeMug(ctx, u, t, outline) {
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.5, u * 0.07);

  // Steam wisps
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = Math.max(2.5, u * 0.06);
  for (let i = -1; i <= 1; i++) {
    const sx = i * u * 0.22;
    const wave = Math.sin(t * 3.5 + i * 1.4) * u * 0.09;
    ctx.beginPath();
    ctx.moveTo(sx, -u * 0.38);
    ctx.quadraticCurveTo(sx + wave, -u * 0.65, sx - wave * 0.6, -u * 0.92);
    ctx.stroke();
  }

  // Handle
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(3, u * 0.12);
  ctx.beginPath();
  ctx.arc(u * 0.45, u * 0.08, u * 0.24, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();
  ctx.strokeStyle = '#F97316';
  ctx.lineWidth = Math.max(1.8, u * 0.06);
  ctx.stroke();

  // Mug body
  ctx.fillStyle = '#F97316';
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.5, u * 0.07);
  roundRect(ctx, -u * 0.44, -u * 0.32, u * 0.88, u * 0.84, u * 0.14);
  ctx.fill();
  ctx.stroke();

  // Coffee rim
  ctx.fillStyle = '#451A03';
  ctx.beginPath();
  ctx.ellipse(0, -u * 0.28, u * 0.38, u * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute smiley stripe
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(-u * 0.36, u * 0.06, u * 0.72, u * 0.16);
}

function drawMoneyStack(ctx, u, t, outline) {
  ctx.rotate(Math.sin(t * 2.0) * 0.06);
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.5, u * 0.07);

  // Stacked green bills
  for (let i = 2; i >= 0; i--) {
    const oy = -i * u * 0.12;
    ctx.fillStyle = i === 0 ? '#16A34A' : i === 1 ? '#22C55E' : '#4ADE80';
    roundRect(ctx, -u * 0.78, -u * 0.25 + oy, u * 1.56, u * 0.62, u * 0.08);
    ctx.fill();
    ctx.stroke();
  }

  // White paper band
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(-u * 0.22, -u * 0.49, u * 0.44, u * 0.62);
  ctx.strokeRect(-u * 0.22, -u * 0.49, u * 0.44, u * 0.62);

  // Bold $ symbol
  ctx.fillStyle = '#14532D';
  ctx.font = `900 ${Math.round(u * 0.48)}px "Inter", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$', 0, -u * 0.18);

  // Sparkle coins
  ctx.fillStyle = '#FACC15';
  const sp = 0.8 + Math.sin(t * 5) * 0.25;
  ctx.beginPath();
  ctx.arc(u * 0.85, -u * 0.42, u * 0.14 * sp, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawPlayingCards(ctx, u, t, outline) {
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.2, u * 0.06);

  [-0.3, 0, 0.3].forEach((rot, idx) => {
    ctx.save();
    ctx.rotate(rot + Math.sin(t * 2.2 + idx) * 0.04);
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, -u * 0.34, -u * 0.62, u * 0.68, u * 1.0, u * 0.1);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = idx === 1 ? '#111317' : '#EF4444';
    ctx.font = `900 ${Math.round(u * 0.4)}px "Inter", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(idx === 1 ? '♠' : '♥', 0, -u * 0.12);
    ctx.restore();
  });
}

function drawHairdryer(ctx, u, t, outline) {
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.4, u * 0.07);

  // Animated air puff swirls
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = Math.max(2.4, u * 0.065);
  for (let i = -1; i <= 1; i++) {
    const push = ((t * 1.6 + i * 0.2) % 1) * u * 0.45;
    ctx.globalAlpha = 1 - push / (u * 0.5);
    ctx.beginPath();
    ctx.moveTo(u * 0.56 + push, -u * 0.14 + i * u * 0.18);
    ctx.lineTo(u * 0.85 + push, -u * 0.14 + i * u * 0.22);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Handle
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = outline;
  roundRect(ctx, -u * 0.45, -u * 0.05, u * 0.28, u * 0.68, u * 0.08);
  ctx.fill();
  ctx.stroke();

  // Glossy coral barrel
  ctx.fillStyle = '#FF6B35';
  roundRect(ctx, -u * 0.64, -u * 0.44, u * 1.06, u * 0.56, u * 0.22);
  ctx.fill();
  ctx.stroke();

  // Nozzle tip
  ctx.fillStyle = '#1E293B';
  roundRect(ctx, u * 0.34, -u * 0.36, u * 0.24, u * 0.4, u * 0.06);
  ctx.fill();
  ctx.stroke();
}

function drawComicReactions(ctx, u, t, outline) {
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.2, u * 0.06);

  // Blue comic sweat drop
  const dropY = Math.sin(t * 4.5) * u * 0.12;
  ctx.save();
  ctx.translate(-u * 0.35, -u * 0.15 + dropY);
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.moveTo(0, -u * 0.45);
  ctx.quadraticCurveTo(u * 0.36, 0, 0, u * 0.34);
  ctx.quadraticCurveTo(-u * 0.36, 0, 0, -u * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Pulsing red cartoon anger vein pop!
  const pulse = 0.92 + Math.sin(t * 8) * 0.16;
  ctx.save();
  ctx.translate(u * 0.38, -u * 0.2);
  ctx.scale(pulse, pulse);
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(5.5, u * 0.19);
  drawAngerCross(ctx, u * 0.34);
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = Math.max(2.8, u * 0.095);
  drawAngerCross(ctx, u * 0.34);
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
  const glow = 0.75 + Math.sin(t * 4.5) * 0.25;
  const r = u * 0.44;
  const halo = ctx.createRadialGradient(0, -u * 0.08, r * 0.2, 0, -u * 0.08, r * 2.1);
  halo.addColorStop(0, `rgba(250, 204, 21, ${0.52 * glow})`);
  halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -u * 0.08, r * 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = isDark ? '#FDE047' : '#F59E0B';
  ctx.lineWidth = Math.max(2.6, u * 0.07);
  for (let i = 0; i < 7; i++) {
    const ang = -Math.PI * 0.95 + (i / 6) * Math.PI * 0.9;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * r * 1.28, -u * 0.1 + Math.sin(ang) * r * 1.28);
    ctx.lineTo(Math.cos(ang) * r * 1.65, -u * 0.1 + Math.sin(ang) * r * 1.65);
    ctx.stroke();
  }

  ctx.fillStyle = '#FEF08A';
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.5, u * 0.075);
  ctx.beginPath();
  ctx.arc(0, -u * 0.1, r, Math.PI * 0.72, Math.PI * 2.28, false);
  ctx.quadraticCurveTo(r * 0.45, r * 0.65, r * 0.36, r * 0.85);
  ctx.lineTo(-r * 0.36, r * 0.85);
  ctx.quadraticCurveTo(-r * 0.45, r * 0.65, -r * 0.64, r * 0.56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#94A3B8';
  roundRect(ctx, -r * 0.35, r * 0.85, r * 0.7, r * 0.42, r * 0.12);
  ctx.fill();
  ctx.stroke();
}

function drawQuestionMark(ctx, u, t, outline, accent) {
  ctx.rotate(Math.sin(t * 2.8) * 0.12);
  ctx.font = `900 ${Math.round(u * 1.28)}px "Inter", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(6, u * 0.22);
  ctx.strokeStyle = outline;
  ctx.strokeText('?', 0, u * 0.05);
  ctx.fillStyle = '#FACC15';
  ctx.fillText('?', 0, u * 0.05);
  ctx.font = `900 ${Math.round(u * 0.48)}px "Inter", sans-serif`;
  ctx.fillStyle = accent;
  ctx.fillText('?', u * 0.56, -u * 0.42);
}

function drawGrowthChart(ctx, u, grow, outline, accent) {
  const cw = u * 1.75;
  const ch = u * 1.25;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.6, u * 0.07);
  roundRect(ctx, -cw / 2, -ch / 2, cw, ch, u * 0.16);
  ctx.fill();
  ctx.stroke();

  const axX = -cw / 2 + cw * 0.14;
  const axY = -ch / 2 + ch * 0.82;
  ctx.beginPath();
  ctx.moveTo(axX, -ch / 2 + ch * 0.18);
  ctx.lineTo(axX, axY);
  ctx.lineTo(cw / 2 - cw * 0.12, axY);
  ctx.stroke();

  [0.24, 0.42, 0.62, 0.88].forEach((hf, i) => {
    const bw = cw * 0.12;
    const bx = axX + cw * 0.05 + i * (bw + cw * 0.055);
    const bh = ch * 0.6 * hf * grow;
    ctx.fillStyle = i === 3 ? '#10B981' : i === 2 ? accent : '#38BDF8';
    roundRect(ctx, bx, axY - bh, bw, Math.max(2, bh), u * 0.04);
    ctx.fill();
    ctx.stroke();
  });
}

function drawArrows(ctx, u, t, outline, accent) {
  const pulse = Math.sin(t * 4) * (u * 0.06);
  ctx.translate(pulse * 0.6, -pulse * 0.6);
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(7, u * 0.24);
  ctx.beginPath();
  ctx.moveTo(-u * 0.62, u * 0.35);
  ctx.quadraticCurveTo(-u * 0.1, u * 0.28, u * 0.52, -u * 0.35);
  ctx.moveTo(u * 0.18, -u * 0.36);
  ctx.lineTo(u * 0.55, -u * 0.38);
  ctx.lineTo(u * 0.48, -u * 0.01);
  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(3.5, u * 0.12);
  ctx.stroke();
}

function drawSpeechBubble(ctx, u, text, outline, isPortrait) {
  const maxW = isPortrait ? u * 2.5 : u * 2.4;
  ctx.font = `800 ${Math.round(u * 0.27)}px "Inter", "Noto Sans Devanagari", system-ui, sans-serif`;
  const lines = wrapLines(ctx, text.slice(0, 40), maxW - u * 0.42).slice(0, 2);
  const lineH = u * 0.34;
  const bh = Math.max(u * 0.82, lines.length * lineH + u * 0.38);
  const bw = Math.max(u * 1.5, Math.min(maxW, Math.max(...lines.map((l) => ctx.measureText(l).width)) + u * 0.55));
  const x = -bw / 2;
  const y = -bh / 2;

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.6, u * 0.075);
  roundRect(ctx, x, y, bw, bh, u * 0.22);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-u * 0.18, y + bh - 2);
  ctx.lineTo(-u * 0.4, y + bh + u * 0.3);
  ctx.lineTo(u * 0.14, y + bh - 2);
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
