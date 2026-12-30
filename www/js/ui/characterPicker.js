// Interactive 24-Character Picker Grid with live Canvas thumbnails & flexible 1–4 character Scene Cast

import {
  CHARACTERS,
  CHARACTER_CATEGORIES,
  MAX_SCENE_CAST,
  getCharacter,
  getSceneCast,
  getActiveCastIndex,
  getSlotLabels,
} from '../data/characters.js';
import { getCharacterVoiceProfile } from '../services/ttsService.js';
import { INK_SWATCHES, STROKE_WEIGHTS } from '../data/presets.js';
import { renderCharacterThumbnail, getBgMeta } from '../engine/renderer.js';
import { icons } from './icons.js';

export function renderCastPanel(container, state, callbacks) {
  const { project, activeScene, targetSlotIndex = 0, charCategory = 'all', charSearch = '' } = state;
  const bgMeta = getBgMeta(activeScene?.background || project.background);

  const cast = getSceneCast(activeScene);
  const castCount = cast.length;
  const labels = getSlotLabels(castCount);
  const activeIdx = getActiveCastIndex(activeScene, castCount);
  const safeTargetIdx = Math.max(0, Math.min(castCount - 1, Number(targetSlotIndex) || 0));
  const usedIds = new Set(cast.map((m) => m.charId));

  const filtered = CHARACTERS.filter((c) => {
    const matchCat = charCategory === 'all' || c.category === charCategory;
    const matchQ = !charSearch || c.name.toLowerCase().includes(charSearch.toLowerCase());
    return matchCat && matchQ;
  });

  const gridColsClass = castCount >= 3 ? 'quad' : castCount === 2 ? 'dual' : 'single';

  container.innerHTML = `
    <div class="panel-section">
      <div class="slot-toolbar">
        <span class="field-label" style="margin:0;">Scene Cast (${castCount} / ${MAX_SCENE_CAST})</span>
        <div style="display:flex;gap:6px;align-items:center;">
          ${castCount >= 2 ? `<button type="button" class="btn btn-sm btn-ghost" id="btn-swap-chars" title="Rotate character positions">${icons.swap()} ${castCount === 2 ? 'Swap' : 'Rotate'}</button>` : ''}
          <button type="button" class="btn btn-sm btn-primary" id="btn-add-cast-slot" ${castCount >= MAX_SCENE_CAST ? 'disabled' : ''}>+ Add Character</button>
        </div>
      </div>

      <div class="active-slots ${gridColsClass}">
        ${cast.map((member, idx) => {
          const ch = getCharacter(member.charId);
          const vProf = getCharacterVoiceProfile(member.charId, idx, member.expression || 'neutral');
          const isSelected = idx === safeTargetIdx;
          const isSpeaker = idx === activeIdx;
          return `
            <div class="slot-card ${isSelected ? 'selected' : ''}" data-slot-idx="${idx}" role="button" tabindex="0">
              <canvas class="slot-thumb" width="72" height="72" data-char-id="${ch.id}"></canvas>
              <div class="slot-meta">
                <span class="slot-label">${labels[idx]}</span>
                <strong>${ch.name}</strong>
                <div class="slot-badges">
                  <span class="voice-pill" title="Auto TTS voice profile">${vProf.label}</span>
                  ${castCount >= 2 && isSpeaker ? '<span class="speaking-pill">Active</span>' : ''}
                </div>
              </div>
              ${castCount > 1 ? `<button type="button" class="slot-remove-btn" data-remove-slot="${idx}" title="Remove ${ch.name}" aria-label="Remove ${ch.name}">×</button>` : ''}
            </div>
          `;
        }).join('')}
      </div>

      ${castCount >= 2 ? `
      <div class="field-row compact-row" style="margin-top:10px;">
        <span class="field-label">Active Speaker (Distinct Voice)</span>
        <div class="seg-group seg-wrap">
          ${cast.map((member, idx) => {
            const ch = getCharacter(member.charId);
            return `<button type="button" class="seg-btn ${idx === activeIdx ? 'active' : ''}" data-speaker-idx="${idx}">${labels[idx]} · ${ch.name}</button>`;
          }).join('')}
        </div>
      </div>` : ''}
    </div>

    <div class="panel-section">
      <div class="section-head-inline">
        <span class="field-label">One-Click Ink &amp; Outline</span>
        <div class="seg-group seg-sm">
          ${STROKE_WEIGHTS.map((w) => `
            <button type="button" class="seg-btn ${project.strokeWeight === w.id ? 'active' : ''}" data-stroke="${w.id}">${w.label}</button>
          `).join('')}
        </div>
      </div>
      <div class="ink-row">
        ${INK_SWATCHES.map((s) => `
          <button
            type="button"
            class="ink-swatch ${project.inkColor === s.color ? 'active' : ''} ${s.color === 'auto' ? 'swatch-auto' : ''}"
            data-ink="${s.color}"
            title="${s.label}"
            style="${s.color !== 'auto' ? `background:${s.color}` : ''}"
          >${s.color === 'auto' ? 'Auto' : ''}</button>
        `).join('')}
        <label class="ink-picker-wrap" title="Custom Color">
          <input type="color" id="custom-ink-color" value="${project.inkColor !== 'auto' ? project.inkColor : '#FF6B35'}" />
          <span>+</span>
        </label>
      </div>
    </div>

    <div class="panel-section">
      <div class="section-head-inline" style="margin-bottom:6px;">
        <span class="field-label" style="margin:0;">Pick for: <strong>${labels[safeTargetIdx]}</strong> (${getCharacter(cast[safeTargetIdx].charId).name})</span>
      </div>
      <div class="picker-filters">
        <input type="search" id="char-search" class="input input-sm" placeholder="Search 24 characters..." value="${charSearch}" />
        <div class="chip-scroll">
          ${CHARACTER_CATEGORIES.map((cat) => `
            <button type="button" class="chip ${charCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}">${cat.label}</button>
          `).join('')}
        </div>
      </div>

      <div class="char-grid">
        ${filtered.map((ch) => {
          const isPicked = cast[safeTargetIdx]?.charId === ch.id;
          const inScene = !isPicked && usedIds.has(ch.id);
          return `
            <button type="button" class="char-card ${isPicked ? 'picked' : ''} ${inScene ? 'in-scene' : ''}" data-pick-char="${ch.id}">
              <canvas class="char-thumb" width="96" height="96" data-char-id="${ch.id}"></canvas>
              <span class="char-name">${ch.name}</span>
              ${inScene ? '<span class="in-scene-dot">In Cast</span>' : ''}
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;

  // Render bright crisp cartoon Character Picker thumbnails
  container.querySelectorAll('canvas.char-thumb').forEach((cvs) => {
    renderCharacterThumbnail(cvs, cvs.dataset.charId, false, project.inkColor);
  });
  // Keep slot previews matching active scene background tone
  container.querySelectorAll('canvas.slot-thumb').forEach((cvs) => {
    renderCharacterThumbnail(cvs, cvs.dataset.charId, bgMeta.isDark, project.inkColor);
  });

  // Wire events
  container.querySelector('#btn-add-cast-slot')?.addEventListener('click', () => {
    callbacks.onAddCastSlot?.();
  });
  container.querySelector('#btn-swap-chars')?.addEventListener('click', () => {
    callbacks.onRotateCast?.();
  });
  container.querySelectorAll('[data-slot-idx]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-remove-slot]')) return;
      callbacks.onSelectSlot?.(Number(card.dataset.slotIdx));
    });
  });
  container.querySelectorAll('[data-remove-slot]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onRemoveCastSlot?.(Number(btn.dataset.removeSlot));
    });
  });
  container.querySelectorAll('[data-speaker-idx]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onSetSpeakerIndex?.(Number(btn.dataset.speakerIdx)));
  });
  container.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onFilterCategory?.(btn.dataset.cat));
  });
  container.querySelector('#char-search')?.addEventListener('input', (e) => {
    callbacks.onSearch?.(e.target.value);
  });
  container.querySelectorAll('[data-pick-char]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onPickCharacter?.(btn.dataset.pickChar));
  });
  container.querySelectorAll('[data-ink]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onSetInk?.(btn.dataset.ink));
  });
  container.querySelector('#custom-ink-color')?.addEventListener('input', (e) => {
    callbacks.onSetInk?.(e.target.value);
  });
  container.querySelectorAll('[data-stroke]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onSetStroke?.(btn.dataset.stroke));
  });
}
