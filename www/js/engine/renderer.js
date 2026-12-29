// Master Scene Compositor for 16:9 YouTube Long & 9:16 Shorts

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

function getCameraTransform(motion, progress, w, h, sceneIndex) {
  const m = motion === 'auto' ? ['zoom-in', 'pan-right', 'zoom-out', 'pan-left'][sceneIndex % 4] : motion;
  const p = Math.max(0, Math.min(1, progress));
  // Smooth ease in-out
  const eased = p * p * (3 - 2 * p);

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

/**
 * Renders one full frame of the active scene onto a 2D Canvas context.
 */
export function renderSceneFrame(ctx, w, h, project, scene, options = {}) {
  const {
    sceneTime = 0,
    globalTime = 0,
    sceneIndex = 0,
    speaking = false,
    showWatermark = true,
    isThumbnail = false,
  } = options;

  const duration = Math.max(0.5, Number(scene?.duration) || 3);
  const progress = Math.max(0, Math.min(1, sceneTime / duration));
  const bgId = normalizeBgId(scene?.background || project.background || 'cozy-cafe');
  const bgMeta = getBgMeta(bgId);
  const strokeMult = getStrokeMultiplier(project.strokeWeight);
  const isPortrait = h > w;

  ctx.save();
  ctx.clearRect(0, 0, w, h);

  // Subtle camera pan/zoom applied to world (background + characters + props)
  const cam = isThumbnail
    ? { scale: 1.0, tx: 0, ty: 0 }
    : getCameraTransform(scene?.cameraMotion || 'auto', progress, w, h, sceneIndex);

  ctx.save();
  ctx.translate(w / 2 + cam.tx, h / 2 + cam.ty);
  ctx.scale(cam.scale, cam.scale);
  ctx.translate(-w / 2, -h / 2);

  // 1. Rich Cartoon Background
  drawBackground(ctx, w, h, bgId, globalTime);

  if (scene) {
    // 2. Storytime Props
    drawProps(ctx, w, h, scene, sceneTime, progress, bgMeta.isDark);

    // 3. Cartoon Stickman Character(s)
    const floorY = isPortrait ? h * 0.725 : h * 0.78;
    const charHeight = isPortrait ? h * 0.34 : h * 0.56;
    const dual = Boolean(scene.dualMode);
    const activeSlot = scene.activeSlot || 'left';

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

      // Left character
      drawStickman(ctx, {
        charId: scene.charLeft || 'classic-man',
        x: leftX + driftL,
        y: floorY,
        height: charHeight * 0.96,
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

      // Right character
      drawStickman(ctx, {
        charId: scene.charRight || 'professor',
        x: rightX + driftR,
        y: floorY,
        height: charHeight * 0.96,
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
        charId: scene.charLeft || 'classic-man',
        x: baseX + travelX,
        y: floorY,
        height: charHeight,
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
      charId: 'classic-man',
      x: w * 0.5,
      y: h * 0.78,
      height: isPortrait ? h * 0.34 : h * 0.56,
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

  // 4. Crisp YouTube-style bottom captions (screen-locked, unaffected by camera pan/zoom)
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

  // 5. Optional subtle corner watermark (removable via window.AdHooks)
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
    ctx.fillStyle = bgMeta.isDark ? 'rgba(15, 23, 42, 0.52)' : 'rgba(255, 255, 255, 0.68)';
    ctx.beginPath();
    ctx.roundRect(w - padX - tw, padY, tw, th, th / 2);
    ctx.fill();
    ctx.fillStyle = bgMeta.isDark ? 'rgba(241, 245, 249, 0.78)' : 'rgba(30, 36, 43, 0.7)';
    ctx.fillText(text, w - padX - wmSize * 0.55, padY + wmSize * 0.42);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draws a clean miniature character preview onto a square canvas for the Character Picker grid.
 */
export function renderCharacterThumbnail(canvas, charId, bgIsDark = false, inkOverride = 'auto') {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const grad = ctx.createRadialGradient(w * 0.5, h * 0.35, 4, w * 0.5, h * 0.5, w * 0.8);
  if (bgIsDark) {
    grad.addColorStop(0, '#3B2C5A');
    grad.addColorStop(1, '#201A36');
  } else {
    grad.addColorStop(0, '#FFFDF9');
    grad.addColorStop(1, '#EAEFF6');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  drawStickman(ctx, {
    charId,
    x: w * 0.5,
    y: h * 0.9,
    height: h * 0.72,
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
