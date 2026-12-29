// Crisp YouTube-style bottom captions with word-by-word active karaoke highlight

export function drawCaptions(ctx, w, h, text, progress, styleId, bgIsDark, speaker = '') {
  const clean = (text || '').trim();
  if (!clean) return;

  const isPortrait = h > w;
  const fontSize = Math.round(isPortrait ? w * 0.052 : h * 0.054);
  const lineHeight = Math.round(fontSize * 1.28);
  const maxWidth = isPortrait ? w * 0.86 : w * 0.82;
  const maxWordsPerChunk = isPortrait ? 6 : 9;

  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length === 0) return;

  // Determine current active word index from scene progress
  const activeWordGlobal = Math.min(
    words.length - 1,
    Math.max(0, Math.floor(progress * words.length))
  );

  // Show a crisp chunk centered around the active word (YouTube Shorts style)
  const chunkIndex = Math.floor(activeWordGlobal / maxWordsPerChunk);
  const startIdx = chunkIndex * maxWordsPerChunk;
  const chunkWords = words.slice(startIdx, startIdx + maxWordsPerChunk);
  const localActive = activeWordGlobal - startIdx;

  ctx.save();
  ctx.font = `800 ${fontSize}px "Inter", "Noto Sans Devanagari", system-ui, -apple-system, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  // Wrap chunk words into 1-2 lines
  const lines = [];
  let currentLine = [];
  let currentW = 0;
  const spaceW = ctx.measureText(' ').width * 1.05;

  chunkWords.forEach((word, i) => {
    const ww = ctx.measureText(word).width;
    if (currentLine.length > 0 && currentW + spaceW + ww > maxWidth) {
      lines.push({ items: currentLine, width: currentW });
      currentLine = [{ word, w: ww, localIdx: i }];
      currentW = ww;
    } else {
      if (currentLine.length > 0) currentW += spaceW;
      currentLine.push({ word, w: ww, localIdx: i });
      currentW += ww;
    }
  });
  if (currentLine.length > 0) lines.push({ items: currentLine, width: currentW });

  const bottomMargin = isPortrait ? h * 0.115 : h * 0.082;
  const totalH = lines.length * lineHeight;
  const centerY = h - bottomMargin - totalH * 0.5;
  const widest = Math.max(...lines.map((l) => l.width));

  // Optional clean speaker tag
  if (speaker) {
    const tagFont = Math.round(fontSize * 0.48);
    ctx.font = `700 ${tagFont}px "Inter", system-ui, sans-serif`;
    const tagText = speaker.toUpperCase();
    const tw = ctx.measureText(tagText).width + tagFont * 1.1;
    const th = tagFont * 1.55;
    const tx = (w - tw) / 2;
    const ty = centerY - totalH / 2 - th - fontSize * 0.42;
    ctx.fillStyle = styleId === 'neon-glow' ? '#00F0FF' : '#FF6B35';
    roundRect(ctx, tx, ty, tw, th, th / 2);
    ctx.fill();
    ctx.fillStyle = styleId === 'neon-glow' ? '#081018' : '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(tagText, w / 2, ty + th / 2 + 0.5);
    ctx.textAlign = 'left';
    ctx.font = `800 ${fontSize}px "Inter", "Noto Sans Devanagari", system-ui, -apple-system, sans-serif`;
  }

  // Backdrop box for Clean Box and Minimal styles
  if (styleId === 'clean-box') {
    const padX = fontSize * 0.55;
    const padY = fontSize * 0.32;
    ctx.fillStyle = bgIsDark ? 'rgba(10, 14, 22, 0.84)' : 'rgba(17, 24, 39, 0.88)';
    roundRect(
      ctx,
      (w - widest) / 2 - padX,
      centerY - totalH / 2 - padY,
      widest + padX * 2,
      totalH + padY * 2,
      fontSize * 0.32
    );
    ctx.fill();
  } else if (styleId === 'minimal') {
    const padX = fontSize * 0.45;
    const padY = fontSize * 0.22;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
    roundRect(
      ctx,
      (w - widest) / 2 - padX,
      centerY - totalH / 2 - padY,
      widest + padX * 2,
      totalH + padY * 2,
      fontSize * 0.16
    );
    ctx.fill();
  }

  lines.forEach((line, rowIdx) => {
    let x = (w - line.width) / 2;
    const y = centerY - totalH / 2 + rowIdx * lineHeight + lineHeight / 2;

    line.items.forEach((item) => {
      const isActive = item.localIdx === localActive;
      const isPast = item.localIdx < localActive;

      if (styleId === 'youtube-yellow') {
        if (isActive) {
          ctx.fillStyle = 'rgba(250, 204, 21, 0.96)';
          const bx = x - fontSize * 0.12;
          const by = y - fontSize * 0.56;
          roundRect(ctx, bx, by, item.w + fontSize * 0.24, fontSize * 1.12, fontSize * 0.18);
          ctx.fill();
          ctx.fillStyle = '#0F172A';
          ctx.fillText(item.word, x, y);
        } else {
          ctx.lineWidth = Math.max(5, fontSize * 0.22);
          ctx.lineJoin = 'round';
          ctx.strokeStyle = '#0B0F19';
          ctx.strokeText(item.word, x, y);
          ctx.fillStyle = isPast ? '#FFFFFF' : '#FACC15';
          ctx.fillText(item.word, x, y);
        }
      } else if (styleId === 'clean-box') {
        ctx.fillStyle = isActive ? '#FF6B35' : isPast ? '#FFFFFF' : 'rgba(255,255,255,0.78)';
        ctx.fillText(item.word, x, y);
      } else if (styleId === 'neon-glow') {
        ctx.shadowColor = isActive ? '#00F0FF' : '#FF2E93';
        ctx.shadowBlur = isActive ? 18 : 8;
        ctx.lineWidth = Math.max(4, fontSize * 0.16);
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#050811';
        ctx.strokeText(item.word, x, y);
        ctx.fillStyle = isActive ? '#00F0FF' : '#F8FAFC';
        ctx.fillText(item.word, x, y);
        ctx.shadowBlur = 0;
      } else {
        ctx.fillStyle = isActive ? '#FDE047' : '#FFFFFF';
        ctx.fillText(item.word, x, y);
      }

      x += item.w + spaceW;
    });
  });

  ctx.restore();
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
