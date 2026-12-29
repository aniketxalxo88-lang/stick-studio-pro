// Interactive 24-Character Picker Grid with live Canvas thumbnails & 2-character slot support

import { CHARACTERS, CHARACTER_CATEGORIES, getCharacter } from '../data/characters.js';
import { INK_SWATCHES, STROKE_WEIGHTS } from '../data/presets.js';
import { renderCharacterThumbnail, getBgMeta } from '../engine/renderer.js';
import { icons } from './icons.js';

export function renderCastPanel(container, state, callbacks) {
  const { project, activeScene, targetSlot = 'left', charCategory = 'all', charSearch = '' } = state;
  const bgMeta = getBgMeta(activeScene?.background || project.background);

  const leftChar = getCharacter(activeScene?.charLeft || 'classic-man');
  const rightChar = getCharacter(activeScene?.charRight || 'professor');
  const dualMode = Boolean(activeScene?.dualMode);

  const filtered = CHARACTERS.filter((c) => {
    const matchCat = charCategory === 'all' || c.category === charCategory;
    const matchQ = !charSearch || c.name.toLowerCase().includes(charSearch.toLowerCase());
    return matchCat && matchQ;
  });

  container.innerHTML = `
    <div class="panel-section">
      <div class="slot-toolbar">
        <label class="toggle-chip ${dualMode ? 'active' : ''}">
          <input type="checkbox" id="toggle-dual-mode" ${dualMode ? 'checked' : ''} />
          <span>2-Character Dialogue</span>
        </label>
        ${dualMode ? `<button type="button" class="btn btn-sm btn-ghost" id="btn-swap-chars" title="Swap Left & Right">${icons.swap()} Swap</button>` : ''}
      </div>

      <div class="active-slots ${dualMode ? 'dual' : 'single'}">
        <button type="button" class="slot-card ${targetSlot === 'left' ? 'selected' : ''}" data-slot="left">
          <canvas class="slot-thumb" width="72" height="72" data-char-id="${leftChar.id}"></canvas>
          <div class="slot-meta">
            <span class="slot-label">${dualMode ? 'Slot 1 · Left' : 'Lead Character'}</span>
            <strong>${leftChar.name}</strong>
            ${dualMode && activeScene?.activeSlot === 'left' ? '<span class="speaking-pill">Active</span>' : ''}
          </div>
        </button>

        ${dualMode ? `
        <button type="button" class="slot-card ${targetSlot === 'right' ? 'selected' : ''}" data-slot="right">
          <canvas class="slot-thumb" width="72" height="72" data-char-id="${rightChar.id}"></canvas>
          <div class="slot-meta">
            <span class="slot-label">Slot 2 · Right</span>
            <strong>${rightChar.name}</strong>
            ${activeScene?.activeSlot === 'right' ? '<span class="speaking-pill">Active</span>' : ''}
          </div>
        </button>` : ''}
      </div>

      ${dualMode ? `
      <div class="field-row compact-row">
        <span class="field-label">Active Speaker</span>
        <div class="seg-group">
          <button type="button" class="seg-btn ${activeScene?.activeSlot === 'left' ? 'active' : ''}" data-speaker-slot="left">${leftChar.name}</button>
          <button type="button" class="seg-btn ${activeScene?.activeSlot === 'right' ? 'active' : ''}" data-speaker-slot="right">${rightChar.name}</button>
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
          const isPicked =
            (targetSlot === 'left' && activeScene?.charLeft === ch.id) ||
            (targetSlot === 'right' && dualMode && activeScene?.charRight === ch.id);
          return `
            <button type="button" class="char-card ${isPicked ? 'picked' : ''}" data-pick-char="${ch.id}">
              <canvas class="char-thumb" width="96" height="96" data-char-id="${ch.id}"></canvas>
              <span class="char-name">${ch.name}</span>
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
  container.querySelector('#toggle-dual-mode')?.addEventListener('change', (e) => {
    callbacks.onToggleDual(e.target.checked);
  });
  container.querySelector('#btn-swap-chars')?.addEventListener('click', () => {
    callbacks.onSwapChars();
  });
  container.querySelectorAll('[data-slot]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onSelectSlot(btn.dataset.slot));
  });
  container.querySelectorAll('[data-speaker-slot]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onSetSpeakerSlot(btn.dataset.speakerSlot));
  });
  container.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onFilterCategory(btn.dataset.cat));
  });
  container.querySelector('#char-search')?.addEventListener('input', (e) => {
    callbacks.onSearch(e.target.value);
  });
  container.querySelectorAll('[data-pick-char]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onPickCharacter(btn.dataset.pickChar));
  });
  container.querySelectorAll('[data-ink]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onSetInk(btn.dataset.ink));
  });
  container.querySelector('#custom-ink-color')?.addEventListener('input', (e) => {
    callbacks.onSetInk(e.target.value);
  });
  container.querySelectorAll('[data-stroke]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onSetStroke(btn.dataset.stroke));
  });
}
