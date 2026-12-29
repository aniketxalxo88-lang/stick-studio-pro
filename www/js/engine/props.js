// Animated Canvas Props: Arrows, Charts, Lightbulb, Speech Bubble, Question Mark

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
  const ink = bgIsDark ? '#F1F5F9' : '#1E242B';
  const accent = bgIsDark ? '#00F0FF' : '#FF6B35';
  const dual = Boolean(scene.dualMode);

  // Anchor coordinates tuned for 16:9 and 9:16 so props never collide with characters or captions
  const slots = isPortrait
    ? [
        { x: w * 0.24, y: h * 0.24 },
        { x: w * 0.76, y: h * 0.24 },
        { x: w * 0.5, y: h * 0.18 },
      ]
    : dual
      ? [
          { x: w * 0.5, y: h * 0.25 },
          { x: w * 0.84, y: h * 0.27 },
          { x: w * 0.16, y: h * 0.27 },
        ]
      : [
          { x: w * 0.74, y: h * 0.34 },
          { x: w * 0.24, y: h * 0.28 },
          { x: w * 0.78, y: h * 0.56 },
        ];

  propList.forEach((propId, idx) => {
    const pos = slots[idx % slots.length];
    const pop = Math.min(1, Math.max(0, (sceneTime - idx * 0.18) / 0.42));
    const scale = pop > 0 ? easeOutBack(pop) : 0;
    if (scale <= 0.01) return;

    const bob = Math.sin(sceneTime * 2.4 + idx * 1.4) * (unit * 0.055);

    ctx.save();
    ctx.translate(pos.x, pos.y + bob);
    ctx.scale(scale, scale);

    switch (propId) {
      case 'lightbulb':
        drawLightbulb(ctx, unit, sceneTime, ink, bgIsDark);
        break;
      case 'question-mark':
        drawQuestionMark(ctx, unit, sceneTime, ink, accent, bgIsDark);
        break;
      case 'charts':
        drawGrowthChart(ctx, unit, Math.min(1, Math.max(0.15, sceneProgress * 2.4)), ink, accent, bgIsDark);
        break;
      case 'arrows':
        drawArrows(ctx, unit, sceneTime, ink, accent, bgIsDark);
        break;
      case 'speech-bubble':
        drawSpeechBubble(ctx, unit, scene.bubbleText || 'Key Point!', ink, bgIsDark, isPortrait);
        break;
      default:
        break;
    }

    ctx.restore();
  });
}

function drawLightbulb(ctx, u, t, ink, isDark) {
  const glow = 0.75 + Math.sin(t * 4.5) * 0.25;
  const r = u * 0.42;

  // Warm ambient halo
  const halo = ctx.createRadialGradient(0, -u * 0.08, r * 0.2, 0, -u * 0.08, r * 2.1);
  halo.addColorStop(0, `rgba(250, 204, 21, ${0.48 * glow})`);
  halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -u * 0.08, r * 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Rays
  ctx.strokeStyle = isDark ? '#FDE047' : '#F59E0B';
  ctx.lineWidth = Math.max(2, u * 0.06);
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const ang = -Math.PI * 0.95 + (i / 6) * Math.PI * 0.9;
    const d1 = r * 1.25;
    const d2 = r * (1.58 + (i % 2) * 0.14) * (0.94 + glow * 0.1);
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * d1, -u * 0.1 + Math.sin(ang) * d1);
    ctx.lineTo(Math.cos(ang) * d2, -u * 0.1 + Math.sin(ang) * d2);
    ctx.stroke();
  }

  // Bulb glass
  ctx.fillStyle = '#FEF08A';
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(2.2, u * 0.065);
  ctx.beginPath();
  ctx.arc(0, -u * 0.1, r, Math.PI * 0.72, Math.PI * 2.28, false);
  ctx.quadraticCurveTo(r * 0.45, r * 0.65, r * 0.36, r * 0.85);
  ctx.lineTo(-r * 0.36, r * 0.85);
  ctx.quadraticCurveTo(-r * 0.45, r * 0.65, -r * 0.64, r * 0.56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Filament
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = Math.max(1.8, u * 0.045);
  ctx.beginPath();
  ctx.moveTo(-r * 0.2, r * 0.65);
  ctx.lineTo(-r * 0.2, r * 0.05);
  ctx.lineTo(0, -r * 0.12);
  ctx.lineTo(r * 0.2, r * 0.05);
  ctx.lineTo(r * 0.2, r * 0.65);
  ctx.stroke();

  // Screw base
  ctx.fillStyle = '#94A3B8';
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(2, u * 0.055);
  roundRect(ctx, -r * 0.35, r * 0.85, r * 0.7, r * 0.42, r * 0.12);
  ctx.fill();
  ctx.stroke();
}

function drawQuestionMark(ctx, u, t, ink, accent, isDark) {
  const tilt = Math.sin(t * 2.8) * 0.12;
  ctx.rotate(tilt);

  // Soft circular backing badge
  ctx.fillStyle = isDark ? 'rgba(0, 240, 255, 0.12)' : 'rgba(255, 107, 53, 0.11)';
  ctx.beginPath();
  ctx.arc(0, 0, u * 0.74, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = `800 ${Math.round(u * 1.15)}px "Inter", "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, u * 0.09);
  ctx.strokeStyle = isDark ? '#0B101C' : '#FFFFFF';
  ctx.strokeText('?', 0, u * 0.05);
  ctx.fillStyle = accent;
  ctx.fillText('?', 0, u * 0.05);

  // Small echo question marks
  ctx.font = `700 ${Math.round(u * 0.45)}px "Inter", system-ui, sans-serif`;
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.55;
  ctx.fillText('?', u * 0.58, -u * 0.42);
  ctx.fillText('?', -u * 0.55, -u * 0.34);
  ctx.globalAlpha = 1;
}

function drawGrowthChart(ctx, u, grow, ink, accent, isDark) {
  const cw = u * 1.75;
  const ch = u * 1.25;
  const x0 = -cw * 0.5;
  const y0 = -ch * 0.5;

  // Board card
  ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.86)' : 'rgba(255, 255, 255, 0.94)';
  ctx.strokeStyle = isDark ? 'rgba(241, 245, 249, 0.32)' : 'rgba(30, 36, 43, 0.22)';
  ctx.lineWidth = Math.max(2, u * 0.045);
  roundRect(ctx, x0, y0, cw, ch, u * 0.14);
  ctx.fill();
  ctx.stroke();

  // Axes
  const axX = x0 + cw * 0.14;
  const axY = y0 + ch * 0.82;
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(2, u * 0.045);
  ctx.beginPath();
  ctx.moveTo(axX, y0 + ch * 0.16);
  ctx.lineTo(axX, axY);
  ctx.lineTo(x0 + cw * 0.88, axY);
  ctx.stroke();

  // Bars
  const heights = [0.24, 0.42, 0.58, 0.86];
  const barW = cw * 0.12;
  const gap = cw * 0.055;
  heights.forEach((hf, i) => {
    const bh = ch * 0.6 * hf * grow;
    const bx = axX + gap + i * (barW + gap);
    ctx.fillStyle = i === 3 ? '#10B981' : i === 2 ? accent : isDark ? '#38BDF8' : '#64748B';
    roundRect(ctx, bx, axY - bh, barW, Math.max(2, bh), u * 0.04);
    ctx.fill();
  });

  // Trend arrow line
  if (grow > 0.25) {
    ctx.strokeStyle = isDark ? '#FDE047' : '#FF6B35';
    ctx.lineWidth = Math.max(2.2, u * 0.055);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(axX + gap, axY - ch * 0.22 * grow);
    ctx.lineTo(axX + gap + (barW + gap) * 1.4, axY - ch * 0.36 * grow);
    ctx.lineTo(axX + gap + (barW + gap) * 2.5, axY - ch * 0.5 * grow);
    ctx.lineTo(x0 + cw * 0.84, axY - ch * 0.68 * grow);
    ctx.stroke();

    const tipX = x0 + cw * 0.84;
    const tipY = axY - ch * 0.68 * grow;
    ctx.beginPath();
    ctx.moveTo(tipX - u * 0.14, tipY + u * 0.03);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(tipX - u * 0.03, tipY + u * 0.14);
    ctx.stroke();
  }
}

function drawArrows(ctx, u, t, ink, accent, isDark) {
  const pulse = Math.sin(t * 4) * (u * 0.06);
  ctx.save();
  ctx.translate(pulse * 0.6, -pulse * 0.6);

  // Dynamic upward curved arrow
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(3.5, u * 0.12);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-u * 0.62, u * 0.35);
  ctx.quadraticCurveTo(-u * 0.1, u * 0.28, u * 0.52, -u * 0.35);
  ctx.stroke();

  // Arrow head
  ctx.beginPath();
  ctx.moveTo(u * 0.2, -u * 0.36);
  ctx.lineTo(u * 0.55, -u * 0.38);
  ctx.lineTo(u * 0.48, -u * 0.03);
  ctx.stroke();

  // Accent secondary motion streaks
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(30,36,43,0.32)';
  ctx.lineWidth = Math.max(2, u * 0.055);
  ctx.beginPath();
  ctx.moveTo(-u * 0.52, u * 0.06);
  ctx.lineTo(-u * 0.16, -u * 0.12);
  ctx.stroke();
  ctx.restore();
}

function drawSpeechBubble(ctx, u, text, ink, isDark, isPortrait) {
  const maxW = isPortrait ? u * 2.5 : u * 2.4;
  ctx.font = `700 ${Math.round(u * 0.25)}px "Inter", "Noto Sans Devanagari", system-ui, sans-serif`;
  const lines = wrapLines(ctx, text.slice(0, 40), maxW - u * 0.42).slice(0, 2);
  const lineH = u * 0.32;
  const bh = Math.max(u * 0.78, lines.length * lineH + u * 0.38);
  const bw = Math.max(u * 1.45, Math.min(maxW, Math.max(...lines.map((l) => ctx.measureText(l).width)) + u * 0.5));

  const x = -bw * 0.5;
  const y = -bh * 0.5;

  ctx.fillStyle = isDark ? '#F8FAFC' : '#FFFFFF';
  ctx.strokeStyle = isDark ? '#00F0FF' : ink;
  ctx.lineWidth = Math.max(2.2, u * 0.055);

  ctx.beginPath();
  roundRect(ctx, x, y, bw, bh, u * 0.2);
  ctx.fill();
  ctx.stroke();

  // Tail pointing toward character
  ctx.fillStyle = isDark ? '#F8FAFC' : '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(-u * 0.18, y + bh - 2);
  ctx.lineTo(-u * 0.38, y + bh + u * 0.28);
  ctx.lineTo(u * 0.12, y + bh - 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-u * 0.18, y + bh);
  ctx.lineTo(-u * 0.38, y + bh + u * 0.28);
  ctx.lineTo(u * 0.12, y + bh);
  ctx.stroke();

  ctx.fillStyle = '#111827';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = -((lines.length - 1) * lineH) / 2;
  lines.forEach((line, i) => {
    ctx.fillText(line, 0, startY + i * lineH);
  });
}

function wrapLines(ctx, text, maxWidth) {
  const words = (text || '').split(/\s+/).filter(Boolean);
  if (words.length === 0) return ['...'];
  const lines = [];
  let cur = words[0];
  for (let i = 1; i < words.length; i++) {
    const next = cur + ' ' + words[i];
    if (ctx.measureText(next).width <= maxWidth) {
      cur = next;
    } else {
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
