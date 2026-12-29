// Crisp YouTube-Style Bottom Captions
// Thick dark stroke outlines, soft drop shadows, high-contrast active word pop highlight,
// clean YouTube Long / Shorts safe margins, and full Devanagari (Hindi / Bhojpuri) + Latin support.

export function drawCaptions(ctx, w, h, text, progress, styleId, bgIsDark, speaker = '') {
  const clean = (text || '').trim();
  if (!clean) return;

  const isPortrait = h > w;
  const fontSize = Math.round(isPortrait ? w * 0.054 : h * 0.056);
  const lineHeight = Math.round(fontSize * 1.3);
  // Generous side & bottom safe margins for YouTube / Shorts UI controls
  const maxWidth = isPortrait ? w * 0.84 : w * 0.8;
  const maxWordsPerChunk = isPortrait ? 6 : 9;
  const bottomMargin = isPortrait ? h * 0.13 : h * 0.088;

  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length === 0) return;

  const activeWordGlobal = Math.min(
    words.length - 1,
    Math.max(0, Math.floor(progress * words.length))
  );
  const chunkIndex = Math.floor(activeWordGlobal / maxWordsPerChunk);
  const startIdx = chunkIndex * maxWordsPerChunk;
  const chunkWords = words.slice(startIdx, startIdx + maxWordsPerChunk);
  const localActive = activeWordGlobal - startIdx;

  ctx.save();
  ctx.font = `800 ${fontSize}px "Inter", "Noto Sans Devanagari", system-ui, -apple-system, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.miterLimit = 2;

  const lines = [];
  let currentLine = [];
  let currentW = 0;
  const spaceW = ctx.measureText(' ').width * 1.08;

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

  const totalH = lines.length * lineHeight;
  const centerY = h - bottomMargin - totalH * 0.5;
  const widest = Math.max(...lines.map((l) => l.width));

  // Optional crisp speaker badge above caption block
  if (speaker) {
    const tagFont = Math.round(fontSize * 0.45);
    ctx.font = `800 ${tagFont}px "Inter", system-ui, sans-serif`;
    const tagText = speaker.toUpperCase();
    const tw = ctx.measureText(tagText).width + tagFont * 1.25;
    const th = tagFont * 1.6;
    const tx = (w - tw) / 2;
    const ty = centerY - totalH / 2 - th - fontSize * 0.46;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = Math.max(4, fontSize * 0.2);
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = styleId === 'neon-glow' ? '#00F0FF' : '#FF6B35';
    ctx.strokeStyle = '#0A0D12';
    ctx.lineWidth = Math.max(2, tagFont * 0.14);
    roundRect(ctx, tx, ty, tw, th, th / 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();
    ctx.fillStyle = styleId === 'neon-glow' ? '#061018' : '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(tagText, w / 2, ty + th / 2 + 0.5);
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.font = `800 ${fontSize}px "Inter", "Noto Sans Devanagari", system-ui, -apple-system, sans-serif`;
  }

  // Backdrop box for Clean Box / Classic Sub
  if (styleId === 'clean-box' || styleId === 'minimal') {
    const padX = fontSize * (styleId === 'clean-box' ? 0.58 : 0.48);
    const padY = fontSize * (styleId === 'clean-box' ? 0.34 : 0.26);
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
    ctx.shadowBlur = Math.max(8, fontSize * 0.38);
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = styleId === 'clean-box' ? 'rgba(11, 14, 20, 0.88)' : 'rgba(0, 0, 0, 0.66)';
    roundRect(
      ctx,
      (w - widest) / 2 - padX,
      centerY - totalH / 2 - padY,
      widest + padX * 2,
      totalH + padY * 2,
      fontSize * (styleId === 'clean-box' ? 0.34 : 0.2)
    );
    ctx.fill();
    ctx.restore();
  }

  lines.forEach((line, rowIdx) => {
    let x = (w - line.width) / 2;
    const y = centerY - totalH / 2 + rowIdx * lineHeight + lineHeight / 2;

    line.items.forEach((item) => {
      const isActive = item.localIdx === localActive;
      const isPast = item.localIdx < localActive;
      const wordCenterX = x + item.w / 2;

      ctx.save();
      ctx.translate(wordCenterX, y);
      if (isActive) {
        ctx.scale(1.06, 1.06);
      }

      if (styleId === 'youtube-yellow') {
        if (isActive) {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
          ctx.shadowBlur = Math.max(6, fontSize * 0.28);
          ctx.shadowOffsetY = 2;
          ctx.fillStyle = '#FACC15';
          ctx.strokeStyle = '#0A0D12';
          ctx.lineWidth = Math.max(2.5, fontSize * 0.1);
          roundRect(ctx, -item.w / 2 - fontSize * 0.15, -fontSize * 0.58, item.w + fontSize * 0.3, fontSize * 1.16, fontSize * 0.2);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.stroke();
          ctx.fillStyle = '#090D16';
          ctx.textAlign = 'center';
          ctx.fillText(item.word, 0, 0);
        } else {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
          ctx.shadowBlur = Math.max(6, fontSize * 0.24);
          ctx.shadowOffsetY = 3;
          ctx.lineWidth = Math.max(6, fontSize * 0.26);
          ctx.strokeStyle = '#0A0D12';
          ctx.textAlign = 'center';
          ctx.strokeText(item.word, 0, 0);
          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;
          ctx.fillStyle = isPast ? '#FFFFFF' : '#FDE047';
          ctx.fillText(item.word, 0, 0);
        }
      } else if (styleId === 'clean-box') {
        ctx.textAlign = 'center';
        ctx.lineWidth = Math.max(3, fontSize * 0.12);
        ctx.strokeStyle = '#090C10';
        ctx.strokeText(item.word, 0, 0);
        ctx.fillStyle = isActive ? '#FF7F50' : isPast ? '#FFFFFF' : 'rgba(241, 245, 249, 0.82)';
        ctx.fillText(item.word, 0, 0);
      } else if (styleId === 'neon-glow') {
        ctx.textAlign = 'center';
        ctx.shadowColor = isActive ? '#00F0FF' : '#E879F9';
        ctx.shadowBlur = isActive ? 20 : 10;
        ctx.lineWidth = Math.max(5.5, fontSize * 0.22);
        ctx.strokeStyle = '#050811';
        ctx.strokeText(item.word, 0, 0);
        ctx.fillStyle = isActive ? '#00F0FF' : '#FFFFFF';
        ctx.fillText(item.word, 0, 0);
      } else {
        ctx.textAlign = 'center';
        ctx.lineWidth = Math.max(4, fontSize * 0.18);
        ctx.strokeStyle = '#0A0D12';
        ctx.strokeText(item.word, 0, 0);
        ctx.fillStyle = isActive ? '#FACC15' : '#FFFFFF';
        ctx.fillText(item.word, 0, 0);
      }

      ctx.restore();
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
