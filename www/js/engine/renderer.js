// Master Scene Compositor for 16:9 YouTube Long & 9:16 Shorts
// High-DPI crisp rendering, smooth scene entrances, per-background ambient lighting/vignettes,
// and consistent rounded anti-aliased strokes.

import { BACKGROUNDS, STROKE_WEIGHTS } from '../data/presets.js';
import { getSceneCast, getActiveCastIndex, getSlotLayout } from '../data/characters.js';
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
 * Renders one full frame of the active scene onto a 2D Canvas context
 * using canonical logical dimensions (w, h). Callers may apply DPR scaling via ctx.setTransform().
 */
export function renderSceneFrame(ctx, w, h, project, scene, options = {}) {
  const {
    sceneTime = 0,
    globalTime = 0,
    sceneIndex = 0,
    speaking = false,
    mouthLevel = null,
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

  // 1. Rich Illustrated Cartoon Background (10 envs × 10 themes + multi-layer parallax + live particles/rays)
  const parallaxX = isThumbnail ? 0 : cam.tx * 1.4 + Math.sin(progress * Math.PI) * 10 - 5;
  drawBackground(ctx, w, h, bgId, globalTime, parallaxX);

  if (scene) {
    // 2. Storytime Props (with subtle contact shadows)
    drawProps(ctx, w, h, scene, sceneTime, progress, bgMeta.isDark);

    // 3. Cartoon Stickman Character(s) — supports flexible 1 to 4 character scene casts!
    const floorY = isPortrait ? h * 0.725 : h * 0.78;
    const baseCharHeight = isPortrait ? h * 0.34 : h * 0.56;
    const cast = getSceneCast(scene);
    const castCount = cast.length;
    const activeIdx = getActiveCastIndex(scene, castCount);
    const hasRightProp = (scene.props || []).length > 0 && !isPortrait && castCount === 1;
    const layout = getSlotLayout(castCount, w, h, hasRightProp);
    const rigPrefix = isExport ? 'exp-' : 'stage-';

    cast.forEach((member, i) => {
      const slot = layout.slots[i];
      const isSpeaker = i === activeIdx;
      const memberPose = isSpeaker
        ? (scene.pose || member.pose || 'explaining')
        : (member.pose || (i % 2 === 0 ? 'thinking' : 'happy'));
      const isMoving = memberPose === 'walking' || memberPose === 'running';
      const motionDrift = isMoving
        ? castCount === 1
          ? (progress - 0.5) * w * 0.28
          : Math.sin(sceneTime * 1.4 + i) * w * (castCount >= 3 ? 0.015 : 0.028)
        : 0;
      const slideSign = castCount === 1 ? -0.6 : slot.facing === 1 ? -1 : 1;

      drawStickman(ctx, {
        rigKey: `${rigPrefix}slot-${i}`,
        charId: member.charId || 'classic-man',
        x: slot.x + motionDrift + slideSign * enterSlide * (castCount >= 3 ? 0.7 : 1),
        y: floorY,
        height: baseCharHeight * layout.scale,
        enterScale: enterPop,
        pose: memberPose,
        expression: isSpeaker ? (scene.expression || member.expression || 'auto') : (member.expression || 'auto'),
        time: globalTime + i * 0.55,
        facing: slot.facing,
        inkOverride: project.inkColor,
        strokeMultiplier: strokeMult,
        bgIsDark: bgMeta.isDark,
        speaking: speaking && isSpeaker,
        mouthLevel: speaking && isSpeaker ? mouthLevel : null,
        dimmed: speaking && castCount > 1 && !isSpeaker,
        seed: 2 + sceneIndex * 3 + i * 7,
      });
    });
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

  // 5. Crisp YouTube-style bottom captions (screen-locked, unaffected by camera pan/zoom)
  if (!isThumbnail && project.showCaptions && scene?.text) {
    const captionCastCount = getSceneCast(scene).length;
    drawCaptions(
      ctx,
      w,
      h,
      scene.text,
      progress,
      project.captionStyle || 'youtube-yellow',
      bgMeta.isDark,
      captionCastCount >= 2 ? scene.speaker : ''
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
