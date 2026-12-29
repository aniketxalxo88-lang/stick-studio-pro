// Rich procedural Canvas background presets (Whiteboard, Dark Neon, Slate Blackboard, Warm Paper)

function hash2d(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function drawBackground(ctx, width, height, bgId, time = 0) {
  ctx.save();

  switch (bgId) {
    case 'dark-neon':
      drawDarkNeon(ctx, width, height, time);
      break;
    case 'slate-blackboard':
      drawSlateBlackboard(ctx, width, height);
      break;
    case 'warm-paper':
      drawWarmPaper(ctx, width, height);
      break;
    case 'whiteboard':
    default:
      drawWhiteboard(ctx, width, height);
      break;
  }

  ctx.restore();
}

function drawWhiteboard(ctx, w, h) {
  const grad = ctx.createRadialGradient(w * 0.45, h * 0.35, w * 0.05, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.65, '#F6F8FB');
  grad.addColorStop(1, '#E6ECF2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle dry-erase studio sheen diagonal
  const sheen = ctx.createLinearGradient(0, 0, w, h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.45)');
  sheen.addColorStop(0.38, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.7, 'rgba(148,163,184,0.06)');
  sheen.addColorStop(1, 'rgba(100,116,139,0.1)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  // Very subtle floor anchor line
  const floorY = h > w ? h * 0.725 : h * 0.78;
  const floorGrad = ctx.createLinearGradient(w * 0.12, 0, w * 0.88, 0);
  floorGrad.addColorStop(0, 'rgba(30,36,43,0)');
  floorGrad.addColorStop(0.25, 'rgba(30,36,43,0.14)');
  floorGrad.addColorStop(0.75, 'rgba(30,36,43,0.14)');
  floorGrad.addColorStop(1, 'rgba(30,36,43,0)');
  ctx.strokeStyle = floorGrad;
  ctx.lineWidth = Math.max(1.5, h * 0.0028);
  ctx.beginPath();
  ctx.moveTo(w * 0.1, floorY);
  ctx.lineTo(w * 0.9, floorY);
  ctx.stroke();

  // Crisp subtle marker frame
  const pad = Math.min(w, h) * 0.025;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = Math.max(1, h * 0.002);
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  // Subtle marker tray bar along the bottom edge
  const trayH = Math.max(4, h * 0.009);
  ctx.fillStyle = 'rgba(203, 213, 225, 0.55)';
  ctx.fillRect(0, h - trayH, w, trayH);
}

function drawDarkNeon(ctx, w, h, time) {
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.05, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
  grad.addColorStop(0, '#131B2E');
  grad.addColorStop(0.55, '#0B101C');
  grad.addColorStop(1, '#06080E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Ambient cyan/coral rim glow softly breathing
  const pulse = 0.85 + Math.sin(time * 0.9) * 0.15;
  const cyanGlow = ctx.createRadialGradient(w * 0.22, h * 0.35, 10, w * 0.22, h * 0.35, w * 0.45);
  cyanGlow.addColorStop(0, `rgba(0, 240, 255, ${0.14 * pulse})`);
  cyanGlow.addColorStop(1, 'rgba(0, 240, 255, 0)');
  ctx.fillStyle = cyanGlow;
  ctx.fillRect(0, 0, w, h);

  const warmGlow = ctx.createRadialGradient(w * 0.8, h * 0.32, 10, w * 0.8, h * 0.32, w * 0.42);
  warmGlow.addColorStop(0, `rgba(255, 46, 147, ${0.12 * pulse})`);
  warmGlow.addColorStop(1, 'rgba(255, 46, 147, 0)');
  ctx.fillStyle = warmGlow;
  ctx.fillRect(0, 0, w, h);

  // Floor horizon reflection glow
  const floorY = h > w ? h * 0.725 : h * 0.78;
  const floorReflect = ctx.createLinearGradient(0, floorY - h * 0.05, 0, h);
  floorReflect.addColorStop(0, 'rgba(0, 240, 255, 0)');
  floorReflect.addColorStop(0.25, 'rgba(0, 240, 255, 0.09)');
  floorReflect.addColorStop(1, 'rgba(6, 8, 14, 0.75)');
  ctx.fillStyle = floorReflect;
  ctx.fillRect(0, floorY - h * 0.05, w, h - floorY + h * 0.05);

  // Glowing horizon line
  const lineGrad = ctx.createLinearGradient(w * 0.06, 0, w * 0.94, 0);
  lineGrad.addColorStop(0, 'rgba(0, 240, 255, 0)');
  lineGrad.addColorStop(0.25, 'rgba(0, 240, 255, 0.55)');
  lineGrad.addColorStop(0.75, 'rgba(255, 46, 147, 0.5)');
  lineGrad.addColorStop(1, 'rgba(255, 46, 147, 0)');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = Math.max(2, h * 0.003);
  ctx.beginPath();
  ctx.moveTo(w * 0.06, floorY);
  ctx.lineTo(w * 0.94, floorY);
  ctx.stroke();
}

function drawSlateBlackboard(ctx, w, h) {
  const grad = ctx.createRadialGradient(w * 0.45, h * 0.38, w * 0.08, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
  grad.addColorStop(0, '#284239');
  grad.addColorStop(0.65, '#1C302A');
  grad.addColorStop(1, '#13221D');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft erased chalk smudges
  ctx.fillStyle = 'rgba(255, 255, 255, 0.032)';
  for (let i = 0; i < 14; i++) {
    const cx = hash2d(i, 1.3) * w;
    const cy = hash2d(i, 4.7) * h * 0.8;
    const rx = w * (0.08 + hash2d(i, 9.1) * 0.14);
    const ry = h * (0.05 + hash2d(i, 2.5) * 0.1);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, (hash2d(i, 6.2) - 0.5) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Chalk dust speckles
  ctx.fillStyle = 'rgba(241, 245, 249, 0.08)';
  for (let i = 0; i < 42; i++) {
    const x = hash2d(i * 3.1, 7.2) * w;
    const y = hash2d(i * 2.3, 1.9) * h;
    const r = Math.max(0.8, h * (0.001 + hash2d(i, 8.4) * 0.0016));
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Chalk floor line (slightly hand-drawn feel)
  const floorY = h > w ? h * 0.725 : h * 0.78;
  ctx.strokeStyle = 'rgba(244, 246, 244, 0.32)';
  ctx.lineWidth = Math.max(2, h * 0.0032);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.1, floorY);
  ctx.quadraticCurveTo(w * 0.5, floorY - 2, w * 0.9, floorY + 1);
  ctx.stroke();

  // Warm wood chalk ledge at bottom
  const railH = Math.max(8, h * 0.022);
  const railGrad = ctx.createLinearGradient(0, h - railH, 0, h);
  railGrad.addColorStop(0, '#785032');
  railGrad.addColorStop(0.35, '#5C3B22');
  railGrad.addColorStop(1, '#3D2514');
  ctx.fillStyle = railGrad;
  ctx.fillRect(0, h - railH, w, railH);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(0, h - railH, w, Math.max(1.5, railH * 0.12));
}

function drawWarmPaper(ctx, w, h) {
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.4, w * 0.05, w * 0.5, h * 0.5, Math.max(w, h) * 0.88);
  grad.addColorStop(0, '#FCF8F0');
  grad.addColorStop(0.65, '#F3EBD8');
  grad.addColorStop(1, '#E3D5B8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle paper fibers
  ctx.strokeStyle = 'rgba(138, 108, 72, 0.07)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 48; i++) {
    const x = hash2d(i, 3.7) * w;
    const y = hash2d(i, 8.9) * h;
    const len = 8 + hash2d(i, 5.1) * 18;
    const ang = hash2d(i, 1.4) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  // Sketchy warm ink baseline
  const floorY = h > w ? h * 0.725 : h * 0.78;
  ctx.strokeStyle = 'rgba(72, 54, 34, 0.28)';
  ctx.lineWidth = Math.max(1.8, h * 0.003);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.12, floorY + 1);
  ctx.quadraticCurveTo(w * 0.5, floorY - 1.5, w * 0.88, floorY + 0.5);
  ctx.stroke();

  // Gentle warm vignette border
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.35, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
  vig.addColorStop(0, 'rgba(92, 68, 38, 0)');
  vig.addColorStop(1, 'rgba(92, 68, 38, 0.12)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}
