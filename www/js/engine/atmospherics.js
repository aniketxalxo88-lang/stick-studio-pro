// Atmospheric Post-FX: Window/Lamp Light Rays, Weather & Dust/Rain/Snow/Sparkle Particles,
// Theme Color Grading, and Cinematic Foreground Vignette

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Draws atmospheric color-grading tint, soft diagonal light rays, live weather particles,
 * and a soft cinematic vignette matching the selected theme.
 */
export function drawAtmosphericFX(ctx, w, h, theme, time = 0, parallaxX = 0) {
  if (!theme) return;
  ctx.save();

  // 1. Subtle theme color-grade wash
  if (theme.tint) {
    ctx.fillStyle = theme.tint;
    ctx.fillRect(0, 0, w, h);
  }

  // 2. Soft diagonal window / lamp light rays
  const rayPulse = 0.85 + Math.sin(time * 0.9) * 0.15;
  ctx.save();
  ctx.globalAlpha = rayPulse;
  const rays = [
    { x0: w * 0.08, width: w * 0.16, skew: w * 0.22 },
    { x0: w * 0.36, width: w * 0.12, skew: w * 0.26 },
    { x0: w * 0.72, width: w * 0.14, skew: w * 0.18 },
  ];
  const rayGrad = ctx.createLinearGradient(0, 0, 0, h * 0.86);
  rayGrad.addColorStop(0, theme.rayColor || 'rgba(255,255,255,0.18)');
  rayGrad.addColorStop(0.75, 'rgba(255,255,255,0.03)');
  rayGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = rayGrad;

  rays.forEach((r) => {
    const rx = r.x0 + parallaxX * 0.35;
    ctx.beginPath();
    ctx.moveTo(rx, 0);
    ctx.lineTo(rx + r.width, 0);
    ctx.lineTo(rx + r.width + r.skew, h * 0.88);
    ctx.lineTo(rx + r.skew * 0.75, h * 0.88);
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();

  // 3. Theme-matched live floating particles
  switch (theme.particle) {
    case 'rain':
      drawRainParticles(ctx, w, h, time);
      break;
    case 'snow':
      drawSnowParticles(ctx, w, h, time);
      break;
    case 'sparkle':
    case 'festive':
      drawSparkles(ctx, w, h, time, theme.particle === 'festive');
      break;
    case 'stars':
      drawTwinkleStars(ctx, w, h, time);
      break;
    case 'bokeh':
      drawBokehBubbles(ctx, w, h, time);
      break;
    case 'ember':
      drawEmbers(ctx, w, h, time);
      break;
    case 'dust':
    default:
      drawDustMotes(ctx, w, h, time, theme.isDark);
      break;
  }

  // 4. Soft cinematic foreground vignette
  const maxR = Math.max(w, h) * 0.78;
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.46, Math.min(w, h) * 0.28, w * 0.5, h * 0.5, maxR);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, theme.vignette || 'rgba(0,0,0,0.22)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();
}

function drawRainParticles(ctx, w, h, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.58)';
  ctx.lineCap = 'round';
  const count = 48;
  for (let i = 0; i < count; i++) {
    const speed = 420 + hash(i * 3.1) * 260;
    const xBase = hash(i * 7.3) * w * 1.2;
    const yRaw = (hash(i * 5.7) * h + t * speed) % (h + 60) - 30;
    const x = (xBase - t * 90) % w;
    const px = x < 0 ? x + w : x;
    const len = 14 + hash(i * 2.1) * 18;
    ctx.lineWidth = 1.4 + hash(i) * 1.1;
    ctx.beginPath();
    ctx.moveTo(px, yRaw);
    ctx.lineTo(px - len * 0.25, yRaw + len);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSnowParticles(ctx, w, h, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  const count = 40;
  for (let i = 0; i < count; i++) {
    const speed = 38 + hash(i * 2.7) * 44;
    const x = ((hash(i * 4.3) * w) + Math.sin(t * (0.9 + hash(i) * 0.9) + i) * 26 + w) % w;
    const y = (hash(i * 9.1) * h + t * speed) % (h + 20) - 10;
    const r = 2 + hash(i * 6.2) * 3.8;
    ctx.globalAlpha = 0.45 + hash(i * 1.7) * 0.48;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSparkles(ctx, w, h, t, festive) {
  ctx.save();
  const colors = festive
    ? ['#FDE047', '#F97316', '#F472B6', '#FFFFFF']
    : ['#00F0FF', '#F472B6', '#A855F7', '#FFFFFF'];
  const count = 28;
  for (let i = 0; i < count; i++) {
    const x = hash(i * 8.1) * w;
    const y = ((hash(i * 3.3) * h) - t * (12 + hash(i) * 16) + h) % h;
    const pulse = Math.abs(Math.sin(t * (1.8 + hash(i) * 2.2) + i));
    const r = (festive ? 3.5 : 2.6) + pulse * (festive ? 6.5 : 4.2);
    ctx.globalAlpha = 0.2 + pulse * 0.65;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTwinkleStars(ctx, w, h, t) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 24; i++) {
    const x = hash(i * 5.1) * w;
    const y = hash(i * 2.9) * h * 0.56;
    const pulse = 0.2 + Math.abs(Math.sin(t * (1.5 + hash(i) * 2.0) + i * 2.1)) * 0.8;
    ctx.globalAlpha = pulse;
    const r = 1.4 + hash(i * 7.7) * 2.2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBokehBubbles(ctx, w, h, t) {
  ctx.save();
  const colors = ['#F9A8D4', '#C4B5FD', '#A7F3D0', '#FEF08A', '#FFFFFF'];
  for (let i = 0; i < 16; i++) {
    const x = ((hash(i * 6.5) * w) + Math.sin(t * 0.5 + i) * 24 + w) % w;
    const y = ((hash(i * 4.2) * h) - t * 14 + h) % h;
    const r = 10 + hash(i * 3.8) * 18;
    ctx.globalAlpha = 0.12 + hash(i) * 0.12;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawEmbers(ctx, w, h, t) {
  ctx.save();
  for (let i = 0; i < 22; i++) {
    const x = ((hash(i * 7.9) * w) + Math.sin(t * 0.8 + i) * 22 + w) % w;
    const y = ((hash(i * 3.1) * h) - t * (18 + hash(i) * 22) + h) % h;
    const r = 2 + hash(i * 5.2) * 3.5;
    ctx.globalAlpha = 0.3 + Math.abs(Math.sin(t * 2 + i)) * 0.45;
    ctx.fillStyle = i % 2 === 0 ? '#FDE047' : '#FB923C';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDustMotes(ctx, w, h, t, isDark) {
  ctx.save();
  ctx.fillStyle = isDark ? 'rgba(226, 232, 240, 0.55)' : 'rgba(255, 250, 224, 0.65)';
  for (let i = 0; i < 20; i++) {
    const x = ((hash(i * 6.3) * w) + Math.sin(t * 0.45 + i * 1.3) * 18 + w) % w;
    const y = ((hash(i * 2.4) * h) - t * (7 + hash(i) * 9) + h) % h;
    const r = 1.6 + hash(i * 8.2) * 2.8;
    ctx.globalAlpha = 0.25 + Math.abs(Math.sin(t * 1.2 + i)) * 0.45;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
