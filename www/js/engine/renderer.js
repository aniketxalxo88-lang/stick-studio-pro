// Master Scene Compositor for 16:9 YouTube Long & 9:16 Shorts
// High-DPI crisp rendering, smooth scene entrances, per-background ambient lighting/vignettes,
// and consistent rounded anti-aliased strokes.

import { BACKGROUNDS, STROKE_WEIGHTS } from '../data/presets.js';
import { drawBackground, normalizeBgId } from './backgrounds.js';
import { drawStickman } from './stickmanRig.js';
import { drawProps } from './props.js';
import { drawCaptions } from './captions.js';

export function getBgMeta(bgId) {
  const norm = normalizeBgId(bgId);
  return BACKGROUNDS.find((b) => b.id === norm) || BACKGROUNDS[0];
}

export function getStrokeMultiplier(weightId) {
  return (STROKE_WEIGHTS.find((w) => w.id === weightId) || STROKE_WEIGHTS[1]).multiplier;
}

function easeInOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutBackSoft(x) {
  const t = Math.max(0, Math.min(1, x));
  const c1 = 1.25;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function getCameraTransform(motion, progress, w, h, sceneIndex) {
  const m = motion === 'auto' ? ['zoom-in', 'pan-right', 'zoom-out', 'pan-left'][sceneIndex % 4] : motion;
  const eased = easeInOutCubic(progress);

  switch (m) {
    case 'zoom-in':
      return { scale: 1.0 + eased * 0.085, tx: 0, ty: -h * eased * 0.014 };
    case 'zoom-out':
      return { scale: 1.085 - eased * 0.085, tx: 0, ty: -h * (1 - eased) * 0.014 };
    case 'pan-left':
      return { scale: 1.06, tx: w * (0.024 - eased * 0.048), ty: 0 };
    case 'pan-right':
      return { scale: 1.06, tx: w * (-0.024 + eased * 0.048), ty: 0 };
    case 'static':
    default:
      return { scale: 1.0, tx: 0, ty: 0 };
  }
}

function configureCrispContext(ctx) {
  ctx.imageSmoothingEnabled = true;
  if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.miterLimit = 2;
}

/**
 * Adds soft cinematic ambient lighting and subtle background-matched vignette overlays.
 */
function drawAmbientLighting(ctx, w, h, bgId, time) {
  ctx.save();
  const maxR = Math.max(w, h) * 0.78;
  const breathe = 0.92 + Math.sin(time * 1.1) * 0.08;

  if (bgId === 'cozy-cafe') {
    const warm = ctx.createRadialGradient(w * 0.5, h * 0.14, w * 0.05, w * 0.5, h * 0.35, maxR * 0.9);
    warm.addColorStop(0, `rgba(255, 224, 140, ${0.22 * breathe})`);
    warm.addColorStop(0.55, 'rgba(255, 190, 110, 0.06)');
    warm.addColorStop(1, 'rgba(58, 32, 16, 0.24)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, w, h);
  } else if (bgId === 'purple-neon-bedroom') {
    // Pink/magenta rim top-left + cyan rim right
    const pinkRim = ctx.createRadialGradient(w * 0.18, h * 0.08, 10, w * 0.18, h * 0.28, maxR * 0.8);
    pinkRim.addColorStop(0, `rgba(232, 121, 249, ${0.24 * breathe})`);
    pinkRim.addColorStop(1, 'rgba(232, 121, 249, 0)');
    ctx.fillStyle = pinkRim;
    ctx.fillRect(0, 0, w, h);

    const cyanRim = ctx.createRadialGradient(w * 0.84, h * 0.32, 10, w * 0.84, h * 0.32, maxR * 0.65);
    cyanRim.addColorStop(0, `rgba(34, 211, 238, ${0.15 * breathe})`);
    cyanRim.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = cyanRim;
    ctx.fillRect(0, 0, w, h);

    const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.28, w * 0.5, h * 0.5, maxR);
    vig.addColorStop(0, 'rgba(15, 10, 32, 0)');
    vig.addColorStop(1, 'rgba(10, 6, 24, 0.36)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  } else if (bgId === 'car-interior') {
    const sunFlare = ctx.createRadialGradient(w * 0.5, h * 0.12, 8, w * 0.5, h * 0.25, maxR * 0.85);
    sunFlare.addColorStop(0, `rgba(255, 250, 220, ${0.22 * breathe})`);
    sunFlare.addColorStop(0.6, 'rgba(186, 230, 253, 0.04)');
    sunFlare.addColorStop(1, 'rgba(15, 23, 42, 0.28)');
    ctx.fillStyle = sunFlare;
    ctx.fillRect(0, 0, w, h);
  } else if (bgId === 'modern-bathroom') {
    const bounce = ctx.createRadialGradient(w * 0.5, h * 0.1, 8, w * 0.5, h * 0.4, maxR);
    bounce.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    bounce.addColorStop(0.6, 'rgba(204, 251, 241, 0.02)');
    bounce.addColorStop(1, 'rgba(14, 116, 144, 0.18)');
    ctx.fillStyle = bounce;
    ctx.fillRect(0, 0, w, h);
  } else if (bgId === 'sunny-street') {
    const golden = ctx.createRadialGradient(w * 0.84, h * 0.16, 12, w * 0.72, h * 0.25, maxR);
    golden.addColorStop(0, `rgba(254, 240, 138, ${0.28 * breathe})`);
    golden.addColorStop(0.55, 'rgba(253, 224, 71, 0.05)');
    golden.addColorStop(1, 'rgba(12, 74, 110, 0.16)');
    ctx.fillStyle = golden;
    ctx.fillRect(0, 0, w, h);
  } else {
    // office-desk daylight beam
    const day = ctx.createRadialGradient(w * 0.15, h * 0.18, 10, w * 0.4, h * 0.4, maxR);
    day.addColorStop(0, 'rgba(255, 248, 220, 0.22)');
    day.addColorStop(0.6, 'rgba(255, 248, 220, 0)');
    day.addColorStop(1, 'rgba(30, 41, 59, 0.18)');
    ctx.fillStyle = day;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.restore();
}

/**
 * Renders one full frame of the active scene onto a 2D Canvas context
 * using canonical logical dimensions (w, h). Callers may apply DPR scaling via ctx.setTransform().
 */
export function renderSceneFrame(ctx, w, h, project, scene, options = {}) {
  const {
    sceneTime = 0,
    globalTime = 0,
    sceneIndex = 0,
    speaking = false,
    showWatermark = true,
    isThumbnail = false,
    isExport = false,
  } = options;

  const duration = Math.max(0.5, Number(scene?.duration) || 3);
  const progress = Math.max(0, Math.min(1, sceneTime / duration));
  const bgId = normalizeBgId(scene?.background || project.background || 'cozy-cafe');
  const bgMeta = getBgMeta(bgId);
  const strokeMult = getStrokeMultiplier(project.strokeWeight);
  const isPortrait = h > w;

  // Smooth ease-out-back scene entrance settle (0 → 0.42s)
  const enterT = isThumbnail ? 1 : Math.min(1, Math.max(0, sceneTime / 0.42));
  const enterPop = isThumbnail ? 1 : easeOutBackSoft(enterT);
  const enterSlide = isThumbnail ? 0 : (1 - easeInOutCubic(enterT)) * (isPortrait ? w * 0.06 : w * 0.045);

  ctx.save();
  configureCrispContext(ctx);
  ctx.clearRect(0, 0, w, h);

  // Subtle camera pan/zoom applied to world
  const cam = isThumbnail
    ? { scale: 1.0, tx: 0, ty: 0 }
    : getCameraTransform(scene?.cameraMotion || 'auto', progress, w, h, sceneIndex);

  ctx.save();
  ctx.translate(w / 2 + cam.tx, h / 2 + cam.ty);
  ctx.scale(cam.scale, cam.scale);
  ctx.translate(-w / 2, -h / 2);

  // 1. Rich Illustrated Cartoon Background
  drawBackground(ctx, w, h, bgId, globalTime);

  if (scene) {
    // 2. Storytime Props (with subtle contact shadows)
    drawProps(ctx, w, h, scene, sceneTime, progress, bgMeta.isDark);

    // 3. Cartoon Stickman Character(s)
    const floorY = isPortrait ? h * 0.725 : h * 0.78;
    const charHeight = isPortrait ? h * 0.34 : h * 0.56;
    const dual = Boolean(scene.dualMode);
    const activeSlot = scene.activeSlot || 'left';
    const rigPrefix = isExport ? 'exp-' : 'stage-';

    if (dual) {
      const leftX = isPortrait ? w * 0.29 : w * 0.31;
      const rightX = isPortrait ? w * 0.71 : w * 0.69;

      const driftL =
        scene.pose === 'walking' || scene.pose === 'running'
          ? Math.sin(sceneTime * 1.4) * w * 0.03
          : 0;
      const driftR =
        scene.poseRight === 'walking' || scene.poseRight === 'running'
          ? Math.sin(sceneTime * 1.4 + 1) * w * 0.03
          : 0;

      // Left character glides in gently from left
      drawStickman(ctx, {
        rigKey: `${rigPrefix}left`,
        charId: scene.charLeft || 'classic-man',
        x: leftX + driftL - enterSlide,
        y: floorY,
        height: charHeight * 0.96,
        enterScale: enterPop,
        pose: activeSlot === 'left' ? scene.pose || 'explaining' : scene.pose === 'happy' ? 'happy' : 'thinking',
        expression: activeSlot === 'left' ? scene.expression || 'auto' : 'auto',
        time: globalTime,
        facing: 1,
        inkOverride: project.inkColor,
        strokeMultiplier: strokeMult,
        bgIsDark: bgMeta.isDark,
        speaking: speaking && activeSlot === 'left',
        dimmed: speaking && activeSlot !== 'left',
        seed: 2 + sceneIndex,
      });

      // Right character glides in gently from right
      drawStickman(ctx, {
        rigKey: `${rigPrefix}right`,
        charId: scene.charRight || 'professor',
        x: rightX + driftR + enterSlide,
        y: floorY,
        height: charHeight * 0.96,
        enterScale: enterPop,
        pose: activeSlot === 'right' ? scene.pose || 'explaining' : scene.poseRight || 'thinking',
        expression: activeSlot === 'right' ? scene.expression || 'auto' : 'auto',
        time: globalTime + 0.6,
        facing: -1,
        inkOverride: project.inkColor,
        strokeMultiplier: strokeMult,
        bgIsDark: bgMeta.isDark,
        speaking: speaking && activeSlot === 'right',
        dimmed: speaking && activeSlot !== 'right',
        seed: 9 + sceneIndex,
      });
    } else {
      const hasRightProp = (scene.props || []).length > 0 && !isPortrait;
      const baseX = hasRightProp ? w * 0.38 : w * 0.5;
      const isMoving = scene.pose === 'walking' || scene.pose === 'running';
      const travelX = isMoving ? (progress - 0.5) * w * 0.28 : 0;

      drawStickman(ctx, {
        rigKey: `${rigPrefix}solo`,
        charId: scene.charLeft || 'classic-man',
        x: baseX + travelX - enterSlide * 0.6,
        y: floorY,
        height: charHeight,
        enterScale: enterPop,
        pose: scene.pose || 'explaining',
        expression: scene.expression || 'auto',
        time: globalTime,
        facing: 1,
        inkOverride: project.inkColor,
        strokeMultiplier: strokeMult,
        bgIsDark: bgMeta.isDark,
        speaking,
        seed: 3 + sceneIndex,
      });
    }
  } else {
    drawStickman(ctx, {
      rigKey: 'stage-empty',
      charId: 'classic-man',
      x: w * 0.5,
      y: h * 0.78,
      height: isPortrait ? h * 0.34 : h * 0.56,
      enterScale: 1,
      pose: 'explaining',
      expression: 'laughing',
      time: globalTime,
      facing: 1,
      inkOverride: project.inkColor,
      strokeMultiplier: strokeMult,
      bgIsDark: bgMeta.isDark,
      speaking: false,
      seed: 1,
    });
  }

  ctx.restore(); // end camera transform

  // 4. Soft Ambient Lighting & Background-Matched Vignette Overlay
  if (!isThumbnail) {
    drawAmbientLighting(ctx, w, h, bgId, globalTime);
  }

  // 5. Crisp YouTube-style bottom captions (screen-locked, unaffected by camera pan/zoom)
  if (!isThumbnail && project.showCaptions && scene?.text) {
    drawCaptions(
      ctx,
      w,
      h,
      scene.text,
      progress,
      project.captionStyle || 'youtube-yellow',
      bgMeta.isDark,
      scene.dualMode ? scene.speaker : ''
    );
  }

  // 6. Optional subtle corner watermark (removable via window.AdHooks)
  if (!isThumbnail && showWatermark) {
    ctx.save();
    const wmSize = Math.max(11, Math.round(Math.min(w, h) * 0.022));
    ctx.font = `700 ${wmSize}px "Inter", system-ui, sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    const text = 'StickStudio Pro';
    const padX = Math.max(12, w * 0.024);
    const padY = Math.max(10, h * 0.024);
    const tw = ctx.measureText(text).width + wmSize * 1.1;
    const th = wmSize * 1.85;
    ctx.fillStyle = bgMeta.isDark ? 'rgba(15, 23, 42, 0.58)' : 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.roundRect(w - padX - tw, padY, tw, th, th / 2);
    ctx.fill();
    ctx.fillStyle = bgMeta.isDark ? 'rgba(241, 245, 249, 0.85)' : 'rgba(17, 19, 23, 0.78)';
    ctx.fillText(text, w - padX - wmSize * 0.55, padY + wmSize * 0.42);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draws a high-DPI sharp character preview onto a square canvas for the Character Picker grid.
 */
export function renderCharacterThumbnail(canvas, charId, bgIsDark = false, inkOverride = 'auto') {
  const logicalW = Number(canvas.dataset.logicalW || canvas.getAttribute('width') || 96);
  const logicalH = Number(canvas.dataset.logicalH || canvas.getAttribute('height') || 96);
  canvas.dataset.logicalW = String(logicalW);
  canvas.dataset.logicalH = String(logicalH);

  const dpr = Math.min(2.5, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(logicalW * dpr) || canvas.height !== Math.round(logicalH * dpr)) {
    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);
  }

  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  configureCrispContext(ctx);
  ctx.clearRect(0, 0, logicalW, logicalH);

  const grad = ctx.createRadialGradient(logicalW * 0.5, logicalH * 0.35, 4, logicalW * 0.5, logicalH * 0.5, logicalW * 0.8);
  if (bgIsDark) {
    grad.addColorStop(0, '#3B2C5A');
    grad.addColorStop(1, '#201A36');
  } else {
    grad.addColorStop(0, '#FFFDF9');
    grad.addColorStop(1, '#EAEFF6');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, logicalW, logicalH);

  drawStickman(ctx, {
    rigKey: null, // static thumbnails do not share live transition cache
    charId,
    x: logicalW * 0.5,
    y: logicalH * 0.9,
    height: logicalH * 0.72,
    enterScale: 1,
    pose: 'explaining',
    expression: 'auto',
    time: 0.4,
    facing: 1,
    inkOverride,
    strokeMultiplier: 1.0,
    bgIsDark,
    speaking: false,
    seed: charId.length,
  });
}
