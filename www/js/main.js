// StickStudio Pro — Main Application Controller

import {
  BACKGROUNDS,
  BASE_ENVIRONMENTS,
  ATMOSPHERE_THEMES,
  CAMERA_MOTIONS,
  PROPS,
  CAPTION_STYLES,
  MUSIC_TRACKS,
  SAMPLE_SCRIPTS,
  createDefaultProject,
} from './data/presets.js';
import {
  CHARACTERS,
  POSES,
  EXPRESSIONS,
  MAX_SCENE_CAST,
  getCharacter,
  getSceneCast,
  getActiveCastIndex,
  syncLegacyCastFields,
} from './data/characters.js';
import {
  parseScriptToScenes,
  countWords,
  estimateSpeechDuration,
  formatTime,
  getTotalDuration,
  detectPose,
  detectExpression,
  createBubbleText,
  autoRandomizeScenes,
} from './services/scriptParser.js';
import { renderSceneFrame } from './engine/renderer.js';
import { normalizeBgId } from './engine/backgrounds.js';
import { audioEngine } from './engine/audioEngine.js';
import {
  ttsService,
  getSampleTextForLang,
  getRoleSampleText,
  getVoiceQualityTag,
  detectVoiceGender,
} from './services/ttsService.js';
import {
  saveProject,
  listProjects,
  loadLastProject,
  deleteProject,
  getSettings,
  saveSettings,
  exportProjectJson,
} from './services/storage.js';
import { initAdHooks } from './services/adHooks.js';
import { exportProjectVideo, getExportResolution, triggerDownload } from './services/exporter.js';
import { renderCastPanel } from './ui/characterPicker.js';
import { icons } from './ui/icons.js';

const state = {
  project: createDefaultProject('16:9'),
  activeSceneIndex: 0,
  activeTab: 'script',
  targetSlotIndex: 0,
  charCategory: 'all',
  charSearch: '',
  isPlaying: false,
  speakingNow: false,
  mouthLevel: null,
  playElapsed: 0, // seconds within current scene
  globalClock: 0,
  lastRafTime: 0,
  exportQuality: '720p',
  exportAbort: null,
  saveTimer: null,
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

let stageCanvas;
let stageCtx;

function showToast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2500);
}

function getActiveScene() {
  if (!state.project.scenes || state.project.scenes.length === 0) return null;
  state.activeSceneIndex = Math.max(0, Math.min(state.project.scenes.length - 1, state.activeSceneIndex));
  return state.project.scenes[state.activeSceneIndex];
}

function scheduleAutoSave() {
  const dot = $('#save-dot');
  const label = $('#save-label');
  if (dot) dot.classList.add('saving');
  if (label) label.textContent = 'Saving...';

  clearTimeout(state.saveTimer);
  state.saveTimer = setTimeout(async () => {
    await saveProject(state.project);
    if (dot) dot.classList.remove('saving');
    if (label) label.textContent = 'Auto-saved';
  }, 450);
}

const stageSize = { logicalW: 1280, logicalH: 720, scale: 1 };

function syncCanvasDimensions() {
  const isPortrait = state.project.aspect === '9:16';
  const frame = $('#canvas-frame');
  frame.classList.toggle('portrait', isPortrait);

  const logicalW = isPortrait ? 720 : 1280;
  const logicalH = isPortrait ? 1280 : 720;
  const dpr = Math.max(1, Math.min(2.5, window.devicePixelRatio || 1));
  // Clamp buffer scale so preview hits razor-sharp 1080p+ on high-DPI phones while staying smooth at 60 FPS
  const bufferScale = isPortrait ? Math.min(2.0, dpr) : Math.min(1.5, dpr);

  stageSize.logicalW = logicalW;
  stageSize.logicalH = logicalH;
  stageSize.scale = bufferScale;

  stageCanvas.width = Math.round(logicalW * bufferScale);
  stageCanvas.height = Math.round(logicalH * bufferScale);
  stageCtx.setTransform(bufferScale, 0, 0, bufferScale, 0, 0);
  stageCtx.imageSmoothingEnabled = true;
  if ('imageSmoothingQuality' in stageCtx) stageCtx.imageSmoothingQuality = 'high';
  stageCtx.lineJoin = 'round';
  stageCtx.lineCap = 'round';

  $('#aspect-16-9').classList.toggle('active', !isPortrait);
  $('#aspect-9-16').classList.toggle('active', isPortrait);
  updateExportModalLabels();
}

function renderStaticIcons() {
  $('#btn-projects').innerHTML = icons.folder();
  $('#btn-settings').innerHTML = icons.settings();
  $('#ico-export-wrap').innerHTML = icons.download();
  $('#btn-prev-scene').innerHTML = icons.prev();
  $('#btn-play-pause').innerHTML = icons.play();
  $('#btn-next-scene').innerHTML = icons.next();
  $('#ico-mic-wrap').innerHTML = icons.mic();
  $('#btn-mute-bgm').innerHTML = icons.volume();
  $('#ico-upload-wrap').innerHTML = icons.upload();

  $('#tab-btn-script').innerHTML = `${icons.script()}<span>Script</span>`;
  $('#tab-btn-scenes').innerHTML = `${icons.layers()}<span>Scenes</span>`;
  $('#tab-btn-cast').innerHTML = `${icons.users()}<span>Cast</span>`;
  $('#tab-btn-fx').innerHTML = `${icons.sparkles()}<span>FX</span>`;

  $('#btn-generate-scenes').innerHTML = `${icons.wand()} Split into Scenes`;
  $('#btn-sync-all').innerHTML = `${icons.sync()} Sync Time`;
}

function updateScriptMetrics() {
  const text = $('#script-textarea').value;
  const words = countWords(text);
  const speed = Number(state.project.ttsSpeed) || 1.0;
  const est = Math.round(
    text
      .split(/\r?\n+/)
      .filter((l) => l.trim())
      .reduce((acc, l) => acc + estimateSpeechDuration(l, speed), 0)
  );
  $('#script-word-count').textContent = `${words} word${words === 1 ? '' : 's'}`;
  const pill = $('#script-duration-est');
  pill.textContent = `Est. ${formatTime(est)} ${est >= 60 && est <= 600 ? '· Great 1–10m length' : ''}`;
  pill.classList.toggle('ok', est >= 60 && est <= 600);
}

function renderSampleScripts() {
  const bar = $('#sample-scripts-bar');
  bar.innerHTML = SAMPLE_SCRIPTS.map(
    (s) => `<button type="button" class="chip" data-sample="${s.id}">${s.label}</button>`
  ).join('');
  bar.querySelectorAll('[data-sample]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sample = SAMPLE_SCRIPTS.find((x) => x.id === btn.dataset.sample);
      if (!sample) return;
      stopPlayback();
      state.project.scriptText = sample.script;
      state.project.aspect = sample.aspect;
      state.project.background = sample.background;
      state.project.ttsLang = sample.id.includes('-bho')
        ? 'bho-IN'
        : sample.id.includes('-hi')
          ? 'hi-IN'
          : 'en-US';
      $('#script-textarea').value = sample.script;
      $('#quick-voice-lang').value = state.project.ttsLang;
      syncCanvasDimensions();
      generateScenesFromScript();
      renderFxPanel();
      showToast(`Loaded "${sample.label}"`);
    });
  });
}

function generateScenesFromScript() {
  const text = $('#script-textarea').value.trim();
  if (!text) {
    showToast('Paste a script first to split into scenes.');
    return;
  }
  stopPlayback();
  const sentencesPerScene = Number($('#sentences-per-scene').value) || 2;
  const scenes = parseScriptToScenes(text, {
    speed: state.project.ttsSpeed,
    sentencesPerScene,
  });

  state.project.scriptText = text;
  state.project.scenes = scenes;
  if (scenes[0]?.background) {
    state.project.background = scenes[0].background;
  }
  state.activeSceneIndex = 0;
  state.playElapsed = 0;
  scheduleAutoSave();
  renderAllPanels();
  updateTimecodeUI();
  showToast(`Auto-Director built ${scenes.length} varied scenes!`);
}

function randomizeEntireVideo() {
  if (!state.project.scenes || state.project.scenes.length === 0) {
    generateScenesFromScript();
    return;
  }
  stopPlayback();
  state.project.scenes = autoRandomizeScenes(state.project.scenes);
  const act = getActiveScene();
  if (act?.background) {
    state.project.background = act.background;
  }
  state.playElapsed = 0;
  scheduleAutoSave();
  renderAllPanels();
  updateTimecodeUI();
  showToast(`Shuffled ${state.project.scenes.length} scenes (cast, backgrounds & props)!`);
}

function renderScenesTab() {
  const scenes = state.project.scenes || [];
  $('#scenes-count-label').textContent = `Scenes (${scenes.length}) · ${formatTime(getTotalDuration(scenes))}`;
  const list = $('#scene-list');

  if (scenes.length === 0) {
    list.innerHTML = `<p class="hint-text">No scenes yet. Paste a script in the Script tab and click "Split into Scenes".</p>`;
    return;
  }

  list.innerHTML = scenes
    .map((sc, idx) => {
      const isAct = idx === state.activeSceneIndex;
      const cast = getSceneCast(sc);
      const castNames = cast.map((m) => getCharacter(m.charId).name);
      const castSummary =
        cast.length === 1
          ? castNames[0]
          : cast.length === 2
            ? `Dialogue · ${castNames[0]} & ${castNames[1]}`
            : `Group (${cast.length}) · ${castNames.join(', ')}`;
      return `
        <article class="scene-card ${isAct ? 'active' : ''}" data-scene-idx="${idx}">
          <div class="scene-card-head">
            <span class="scene-num">Scene ${idx + 1} · ${Number(sc.duration).toFixed(1)}s</span>
            <div class="scene-tools">
              <button type="button" class="btn-icon" data-move-up="${idx}" title="Move Up" ${idx === 0 ? 'disabled' : ''}>${icons.up()}</button>
              <button type="button" class="btn-icon" data-move-down="${idx}" title="Move Down" ${idx === scenes.length - 1 ? 'disabled' : ''}>${icons.down()}</button>
              <button type="button" class="btn-icon" data-dup="${idx}" title="Duplicate">${icons.copy()}</button>
              <button type="button" class="btn-icon" data-del="${idx}" title="Delete">${icons.trash()}</button>
            </div>
          </div>
          <textarea class="scene-text-edit" data-edit-text="${idx}" rows="2">${escapeHtml(sc.text)}</textarea>
          <div class="scene-controls">
            <select class="select" style="padding:5px 8px;font-size:12px;" data-edit-pose="${idx}">
              ${POSES.map((p) => `<option value="${p.id}" ${sc.pose === p.id ? 'selected' : ''}>Pose: ${p.label}</option>`).join('')}
            </select>
            <input type="number" class="input" style="padding:5px 7px;font-size:12px;" min="1.5" max="30" step="0.5" value="${sc.duration}" data-edit-dur="${idx}" title="Scene duration in seconds" />
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:11px;color:var(--text-muted);gap:8px;">
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${castSummary}</span>
            <span style="flex-shrink:0;">${sc.customAudioName ? 'Real Audio' : sc.audioSynced ? 'Voice Synced' : 'Auto-Timed'}</span>
          </div>
          <div style="display:flex;gap:5px;align-items:center;margin-top:7px;flex-wrap:wrap;">
            <label class="btn btn-ghost btn-sm" style="padding:4px 8px;font-size:11px;cursor:pointer;" title="Upload real human MP3/WAV voice for this scene">
              ${sc.customAudioName ? 'Replace Voice' : 'Upload Custom Voice (MP3/WAV)'}
              <input type="file" accept="audio/*" data-upload-audio="${idx}" hidden />
            </label>
            ${sc.customAudioDataUrl ? `
              <button type="button" class="btn btn-secondary btn-sm" style="padding:4px 8px;font-size:11px;" data-play-custom="${idx}" title="Preview uploaded voice clip">Play</button>
              <button type="button" class="btn btn-ghost btn-sm" style="padding:4px 7px;font-size:11px;color:var(--danger);" data-remove-custom="${idx}" title="Remove custom audio">×</button>
              <span style="font-size:10.5px;color:var(--ok);max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(sc.customAudioName)}</span>
            ` : ''}
          </div>
          ${isAct ? `
            <div class="pose-grid">
              ${POSES.map((p) => `<button type="button" class="pose-btn ${sc.pose === p.id ? 'active' : ''}" data-quick-pose="${p.id}">${p.short}</button>`).join('')}
            </div>
            <div style="margin-top:8px;">
              <span class="field-label" style="margin-bottom:4px;">Expression / Mouth</span>
              <div class="chip-scroll">
                ${EXPRESSIONS.map((ex) => `<button type="button" class="chip ${(sc.expression || 'auto') === ex.id ? 'active' : ''}" data-quick-expr="${ex.id}">${ex.label}</button>`).join('')}
              </div>
            </div>
          ` : ''}
        </article>
      `;
    })
    .join('');

  // Wire scene cards
  list.querySelectorAll('.scene-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button, input, textarea, select')) return;
      selectScene(Number(card.dataset.sceneIdx));
    });
  });
  list.querySelectorAll('[data-edit-text]').forEach((el) => {
    el.addEventListener('input', () => {
      const i = Number(el.dataset.editText);
      const sc = state.project.scenes[i];
      if (!sc) return;
      sc.text = el.value;
      sc.duration = estimateSpeechDuration(sc.text, state.project.ttsSpeed);
      sc.audioSynced = false;
      // Auto-update face expression & pose live if script mentions gussa/angry/happy/khush/shocked
      const detectedPose = detectPose(sc.text, i, '');
      const detectedExpr = detectExpression(sc.text, detectedPose, i);
      if (['angry', 'shouting', 'laughing', 'shocked', 'sad', 'smug', 'thinking'].includes(detectedExpr)) {
        sc.pose = detectedPose;
        sc.expression = detectedExpr;
        const cast = getSceneCast(sc);
        const aIdx = getActiveCastIndex(sc, cast.length);
        if (cast[aIdx]) {
          cast[aIdx].pose = detectedPose;
          cast[aIdx].expression = detectedExpr;
        }
        syncLegacyCastFields(sc);
      }
      if (sc.props?.includes('speech-bubble') && !sc.bubbleText) {
        sc.bubbleText = createBubbleText(sc.text);
      }
      scheduleAutoSave();
      updateTimecodeUI();
      renderDesktopTimeline();
    });
  });
  list.querySelectorAll('[data-edit-pose]').forEach((el) => {
    el.addEventListener('change', () => {
      const i = Number(el.dataset.editPose);
      const sc = state.project.scenes[i];
      sc.pose = el.value;
      const cast = getSceneCast(sc);
      const aIdx = getActiveCastIndex(sc, cast.length);
      if (cast[aIdx]) cast[aIdx].pose = el.value;
      syncLegacyCastFields(sc);
      scheduleAutoSave();
      renderScenesTab();
    });
  });
  list.querySelectorAll('[data-quick-pose]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sc = getActiveScene();
      if (!sc) return;
      sc.pose = btn.dataset.quickPose;
      const cast = getSceneCast(sc);
      const aIdx = getActiveCastIndex(sc, cast.length);
      if (cast[aIdx]) cast[aIdx].pose = btn.dataset.quickPose;
      syncLegacyCastFields(sc);
      scheduleAutoSave();
      renderScenesTab();
    });
  });
  list.querySelectorAll('[data-quick-expr]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sc = getActiveScene();
      if (!sc) return;
      sc.expression = btn.dataset.quickExpr;
      const cast = getSceneCast(sc);
      const aIdx = getActiveCastIndex(sc, cast.length);
      if (cast[aIdx]) cast[aIdx].expression = btn.dataset.quickExpr;
      syncLegacyCastFields(sc);
      scheduleAutoSave();
      renderScenesTab();
    });
  });
  list.querySelectorAll('[data-edit-dur]').forEach((el) => {
    el.addEventListener('change', () => {
      const i = Number(el.dataset.editDur);
      const v = Math.max(1.5, Math.min(30, Number(el.value) || 3));
      state.project.scenes[i].duration = Math.round(v * 10) / 10;
      state.project.scenes[i].audioSynced = true;
      el.value = state.project.scenes[i].duration;
      scheduleAutoSave();
      updateTimecodeUI();
      renderDesktopTimeline();
    });
  });
  list.querySelectorAll('[data-move-up]').forEach((btn) => {
    btn.addEventListener('click', () => moveScene(Number(btn.dataset.moveUp), -1));
  });
  list.querySelectorAll('[data-move-down]').forEach((btn) => {
    btn.addEventListener('click', () => moveScene(Number(btn.dataset.moveDown), 1));
  });
  list.querySelectorAll('[data-dup]').forEach((btn) => {
    btn.addEventListener('click', () => duplicateScene(Number(btn.dataset.dup)));
  });
  list.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => removeScene(Number(btn.dataset.del)));
  });
  list.querySelectorAll('[data-upload-audio]').forEach((input) => {
    input.addEventListener('change', (e) => {
      const i = Number(input.dataset.uploadAudio);
      const sc = state.project.scenes[i];
      const file = e.target.files?.[0];
      if (!sc || !file) return;
      if (file.size > 4.5 * 1024 * 1024) {
        showToast('Please pick an audio clip under 4.5 MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result;
        const probe = new Audio(dataUrl);
        probe.onloadedmetadata = () => {
          const dur = Number.isFinite(probe.duration) ? Math.max(1.5, Math.round(probe.duration * 10) / 10) : sc.duration;
          sc.customAudioDataUrl = dataUrl;
          sc.customAudioName = file.name;
          sc.duration = dur;
          sc.audioSynced = true;
          scheduleAutoSave();
          renderScenesTab();
          renderDesktopTimeline();
          updateTimecodeUI();
          showToast(`Attached "${file.name}" (${dur.toFixed(1)}s)`);
        };
        probe.onerror = () => {
          showToast('Could not read audio duration — saved clip.');
          sc.customAudioDataUrl = dataUrl;
          sc.customAudioName = file.name;
          scheduleAutoSave();
          renderScenesTab();
        };
      };
      reader.readAsDataURL(file);
    });
  });
  list.querySelectorAll('[data-play-custom]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const i = Number(btn.dataset.playCustom);
      selectScene(i);
      const sc = state.project.scenes[i];
      if (!sc?.customAudioDataUrl) return;
      showToast(`Playing ${sc.customAudioName || 'custom audio'}...`);
      await ttsService.speak(sc.text, {
        customAudioUrl: sc.customAudioDataUrl,
        onStart: () => (state.speakingNow = true),
        onMouthLevel: (lvl) => (state.mouthLevel = lvl),
        onEnd: () => {
          state.speakingNow = false;
          state.mouthLevel = null;
        },
      });
    });
  });
  list.querySelectorAll('[data-remove-custom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.removeCustom);
      const sc = state.project.scenes[i];
      if (!sc) return;
      delete sc.customAudioDataUrl;
      delete sc.customAudioName;
      sc.audioSynced = false;
      sc.duration = estimateSpeechDuration(sc.text, state.project.ttsSpeed);
      scheduleAutoSave();
      renderScenesTab();
      renderDesktopTimeline();
      updateTimecodeUI();
      showToast('Removed custom voice clip');
    });
  });
}

function renderDesktopTimeline() {
  const strip = $('#dt-strip');
  const scenes = state.project.scenes || [];
  $('#dt-summary').textContent = `Timeline · ${scenes.length} scene${scenes.length === 1 ? '' : 's'} · ${formatTime(getTotalDuration(scenes))}`;
  strip.innerHTML = scenes
    .map(
      (sc, idx) => `
      <button type="button" class="dt-card ${idx === state.activeSceneIndex ? 'active' : ''}" data-dt-idx="${idx}">
        <div class="dt-card-top">
          <span>#${idx + 1}</span>
          <span>${Number(sc.duration).toFixed(1)}s</span>
        </div>
        <div class="dt-card-text">${escapeHtml(sc.text || 'Empty scene')}</div>
      </button>
    `
    )
    .join('');

  strip.querySelectorAll('[data-dt-idx]').forEach((btn) => {
    btn.addEventListener('click', () => selectScene(Number(btn.dataset.dtIdx)));
  });
}

function renderCast() {
  const container = $('#pane-cast');
  const activeSc = getActiveScene();
  const cast = getSceneCast(activeSc);
  if (state.targetSlotIndex >= cast.length) state.targetSlotIndex = Math.max(0, cast.length - 1);

  renderCastPanel(
    container,
    {
      project: state.project,
      activeScene: activeSc,
      targetSlotIndex: state.targetSlotIndex,
      charCategory: state.charCategory,
      charSearch: state.charSearch,
    },
    {
      onAddCastSlot() {
        const sc = getActiveScene();
        if (!sc) return;
        const curCast = getSceneCast(sc);
        if (curCast.length >= MAX_SCENE_CAST) {
          showToast(`Max ${MAX_SCENE_CAST} characters per scene`);
          return;
        }
        const usedIds = new Set(curCast.map((m) => m.charId));
        const nextChar = CHARACTERS.find((c) => !usedIds.has(c.id)) || CHARACTERS[curCast.length % CHARACTERS.length];
        curCast.push({
          charId: nextChar.id,
          pose: curCast.length % 2 === 0 ? 'explaining' : 'thinking',
          expression: 'auto',
        });
        sc.cast = curCast;
        state.targetSlotIndex = curCast.length - 1;
        syncLegacyCastFields(sc);
        scheduleAutoSave();
        renderCast();
        renderScenesTab();
        showToast(`Added ${nextChar.name} (${curCast.length}/${MAX_SCENE_CAST})`);
      },
      onRemoveCastSlot(idx) {
        const sc = getActiveScene();
        if (!sc) return;
        const curCast = getSceneCast(sc);
        if (curCast.length <= 1) return;
        const removed = getCharacter(curCast[idx]?.charId).name;
        curCast.splice(idx, 1);
        sc.cast = curCast;
        if (sc.activeCastIndex >= curCast.length) sc.activeCastIndex = curCast.length - 1;
        if (state.targetSlotIndex >= curCast.length) state.targetSlotIndex = curCast.length - 1;
        syncLegacyCastFields(sc);
        scheduleAutoSave();
        renderCast();
        renderScenesTab();
        showToast(`Removed ${removed}`);
      },
      onRotateCast() {
        const sc = getActiveScene();
        if (!sc) return;
        const curCast = getSceneCast(sc);
        if (curCast.length < 2) return;
        // Rotate right by 1 slot (simple swap for 2 characters)
        const last = curCast.pop();
        curCast.unshift(last);
        sc.cast = curCast;
        sc.activeCastIndex = (getActiveCastIndex(sc, curCast.length) + 1) % curCast.length;
        syncLegacyCastFields(sc);
        scheduleAutoSave();
        renderCast();
        renderScenesTab();
      },
      onSelectSlot(idx) {
        state.targetSlotIndex = idx;
        renderCast();
      },
      onSetSpeakerIndex(idx) {
        const sc = getActiveScene();
        if (!sc) return;
        const curCast = getSceneCast(sc);
        const clamped = Math.max(0, Math.min(curCast.length - 1, idx));
        sc.activeCastIndex = clamped;
        const spMember = curCast[clamped];
        sc.speaker = spMember.name || getCharacter(spMember.charId).name;
        // Carry over the scene's current emotion/pose so switching speaker keeps angry/happy expressions active
        if (sc.pose) spMember.pose = sc.pose;
        if (sc.expression && sc.expression !== 'auto') spMember.expression = sc.expression;
        syncLegacyCastFields(sc);
        scheduleAutoSave();
        renderCast();
      },
      onFilterCategory(cat) {
        state.charCategory = cat;
        renderCast();
      },
      onSearch(q) {
        state.charSearch = q;
        // Re-render only grid without losing input focus
        renderCast();
        const input = $('#char-search');
        if (input) {
          input.focus();
          input.setSelectionRange(q.length, q.length);
        }
      },
      onPickCharacter(charId) {
        const sc = getActiveScene();
        if (!sc) return;
        const curCast = getSceneCast(sc);
        const safeIdx = Math.max(0, Math.min(curCast.length - 1, state.targetSlotIndex));
        curCast[safeIdx].charId = charId;
        delete curCast[safeIdx].name;
        sc.cast = curCast;
        if (safeIdx === getActiveCastIndex(sc, curCast.length) && curCast.length >= 2) {
          sc.speaker = getCharacter(charId).name;
        }
        syncLegacyCastFields(sc);
        scheduleAutoSave();
        renderCast();
        renderScenesTab();
        showToast(`Selected ${getCharacter(charId).name}`);
      },
      onSetInk(color) {
        state.project.inkColor = color;
        scheduleAutoSave();
        renderCast();
      },
      onSetStroke(weightId) {
        state.project.strokeWeight = weightId;
        scheduleAutoSave();
        renderCast();
      },
    }
  );
}

function renderFxPanel() {
  const sc = getActiveScene();
  const activeBg = normalizeBgId(sc?.background || state.project.background || 'cozy-cafe__sunny');
  const envFilter = state.bgEnvFilter || 'all';
  const themeFilter = state.bgThemeFilter || 'all';
  const q = (state.bgSearch || '').trim().toLowerCase();

  // Populate Theme filter select once
  const themeSel = $('#bg-theme-filter');
  if (themeSel && themeSel.options.length === 0) {
    themeSel.innerHTML =
      `<option value="all">All Themes</option>` +
      ATMOSPHERE_THEMES.map((t) => `<option value="${t.id}">${t.name}</option>`).join('');
    themeSel.addEventListener('change', (e) => {
      state.bgThemeFilter = e.target.value;
      renderFxPanel();
    });
  }
  if (themeSel) themeSel.value = themeFilter;

  // Bind search input once
  const bgSearch = $('#bg-search');
  if (bgSearch && !bgSearch.dataset.bound) {
    bgSearch.dataset.bound = '1';
    bgSearch.addEventListener('input', (e) => {
      state.bgSearch = e.target.value;
      renderFxPanel();
    });
  }

  // Bind Random BG button once
  const randBgBtn = $('#btn-random-bg');
  if (randBgBtn && !randBgBtn.dataset.bound) {
    randBgBtn.dataset.bound = '1';
    randBgBtn.addEventListener('click', () => {
      const cur = getActiveScene();
      const pick = BACKGROUNDS[Math.floor(Math.random() * BACKGROUNDS.length)];
      if (cur) cur.background = pick.id;
      else state.project.background = pick.id;
      scheduleAutoSave();
      renderFxPanel();
      renderCast();
      showToast(`Scene BG: ${pick.name}`);
    });
  }

  // Environment category chips
  const envChips = $('#bg-env-chips');
  if (envChips) {
    envChips.innerHTML = [
      { id: 'all', short: `All (${BACKGROUNDS.length})` },
      ...BASE_ENVIRONMENTS,
    ]
      .map(
        (env) => `<button type="button" class="chip ${envFilter === env.id ? 'active' : ''}" data-bg-env="${env.id}">${env.short}</button>`
      )
      .join('');
    envChips.querySelectorAll('[data-bg-env]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.bgEnvFilter = btn.dataset.bgEnv;
        renderFxPanel();
      });
    });
  }

  // Filter all backgrounds
  const filteredBgs = BACKGROUNDS.filter((bg) => {
    const matchEnv = envFilter === 'all' || bg.envId === envFilter;
    const matchTheme = themeFilter === 'all' || bg.themeId === themeFilter;
    const matchQ = !q || bg.name.toLowerCase().includes(q) || bg.envName.toLowerCase().includes(q) || bg.themeName.toLowerCase().includes(q);
    return matchEnv && matchTheme && matchQ;
  });

  const countLabel = $('#bg-count-label');
  if (countLabel) {
    countLabel.textContent = filteredBgs.length === BACKGROUNDS.length
      ? `Backgrounds (${BACKGROUNDS.length})`
      : `Backgrounds (${filteredBgs.length} / ${BACKGROUNDS.length})`;
  }

  const bgGrid = $('#bg-grid');
  if (filteredBgs.length === 0) {
    bgGrid.innerHTML = `<p class="hint-text" style="grid-column:1/-1;margin:6px 0;">No backgrounds match your filter.</p>`;
  } else {
    bgGrid.innerHTML = filteredBgs
      .map(
        (bg) => `
          <button type="button" class="bg-card ${activeBg === bg.id ? 'active' : ''}" data-bg="${bg.id}" title="${escapeAttr(bg.envName + ' — ' + bg.themeName)}">
            <span class="bg-swatch" style="background:${bg.swatch}"></span>
            <span class="bg-card-meta">
              <strong>${escapeHtml(bg.envName)}</strong>
              <small>${escapeHtml(bg.themeName)}</small>
            </span>
          </button>
        `
      )
      .join('');
    bgGrid.querySelectorAll('[data-bg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (sc) sc.background = btn.dataset.bg;
        else state.project.background = btn.dataset.bg;
        scheduleAutoSave();
        renderFxPanel();
        renderCast();
      });
    });
  }

  // Camera motion
  const activeCam = sc?.cameraMotion || 'auto';
  const camRow = $('#camera-motion-row');
  camRow.innerHTML = CAMERA_MOTIONS.map(
    (m) => `<button type="button" class="chip ${activeCam === m.id ? 'active' : ''}" data-cam="${m.id}">${m.label}</button>`
  ).join('');
  camRow.querySelectorAll('[data-cam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!sc) return;
      sc.cameraMotion = btn.dataset.cam;
      scheduleAutoSave();
      renderFxPanel();
    });
  });

  // Props
  const activeProps = new Set(sc?.props || []);
  const propGrid = $('#prop-grid');
  propGrid.innerHTML = PROPS.map(
    (p) => `<button type="button" class="chip ${activeProps.has(p.id) ? 'active' : ''}" data-prop="${p.id}">${p.label}</button>`
  ).join('');
  propGrid.querySelectorAll('[data-prop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!sc) return;
      const set = new Set(sc.props || []);
      const pid = btn.dataset.prop;
      if (set.has(pid)) set.delete(pid);
      else set.add(pid);
      sc.props = [...set];
      if (pid === 'speech-bubble' && set.has(pid) && !sc.bubbleText) {
        sc.bubbleText = createBubbleText(sc.text);
      }
      scheduleAutoSave();
      renderFxPanel();
    });
  });

  const bubbleWrap = $('#bubble-text-wrap');
  const showBubbleInput = activeProps.has('speech-bubble');
  bubbleWrap.classList.toggle('hidden', !showBubbleInput);
  if (showBubbleInput) {
    $('#bubble-text-input').value = sc?.bubbleText || '';
  }

  // Captions
  $('#toggle-captions').checked = Boolean(state.project.showCaptions);
  const capRow = $('#caption-style-row');
  capRow.innerHTML = CAPTION_STYLES.map(
    (cs) => `<button type="button" class="chip ${state.project.captionStyle === cs.id ? 'active' : ''}" data-cap-style="${cs.id}">${cs.label}</button>`
  ).join('');
  capRow.querySelectorAll('[data-cap-style]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.project.captionStyle = btn.dataset.capStyle;
      scheduleAutoSave();
      renderFxPanel();
    });
  });

  // Music tracks
  const musicSel = $('#music-track-select');
  musicSel.innerHTML = MUSIC_TRACKS.map(
    (t) => `<option value="${t.id}" ${state.project.musicTrack === t.id ? 'selected' : ''}>${t.label}${t.id === 'custom' && audioEngine.customFileName ? ` (${audioEngine.customFileName})` : ''}</option>`
  ).join('');
  $('#music-volume').value = state.project.musicVolume;
  $('#music-volume-val').textContent = `${Math.round(state.project.musicVolume * 100)}%`;
  $('#btn-mute-bgm').innerHTML = state.project.musicMuted ? icons.mute() : icons.volume();
}

function renderAllPanels() {
  $('#project-title-input').value = state.project.title || '';
  $('#script-textarea').value = state.project.scriptText || '';
  $('#quick-voice-lang').value = state.project.ttsLang || 'en-US';
  $('#quick-speed').value = state.project.ttsSpeed || 1.0;
  $('#quick-speed-val').textContent = `${Number(state.project.ttsSpeed || 1.0).toFixed(2).replace(/\.00$/, '.0')}x`;
  $('#quick-pitch').value = state.project.ttsPitch || 1.0;
  $('#quick-pitch-val').textContent = `${Number(state.project.ttsPitch || 1.0).toFixed(1)}`;
  updateScriptMetrics();
  renderScenesTab();
  renderDesktopTimeline();
  renderCast();
  renderFxPanel();
  updateTimecodeUI();
}

function selectScene(index) {
  const scenes = state.project.scenes || [];
  if (scenes.length === 0) return;
  state.activeSceneIndex = Math.max(0, Math.min(scenes.length - 1, index));
  state.playElapsed = 0;
  if (state.isPlaying) {
    speakCurrentSceneIfPlaying();
  }
  renderScenesTab();
  renderDesktopTimeline();
  renderCast();
  renderFxPanel();
  updateTimecodeUI();
}

function addScene() {
  const active = getActiveScene();
  const baseCast = active ? getSceneCast(active).map((m) => ({ ...m })) : [{ charId: 'classic-man', pose: 'explaining', expression: 'auto' }];
  const newScene = syncLegacyCastFields({
    id: `scene_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    text: 'Here is a new key point to share with your viewers.',
    speaker: '',
    duration: 4.0,
    pose: 'explaining',
    expression: 'auto',
    cast: baseCast,
    activeCastIndex: 0,
    background: null,
    cameraMotion: 'zoom-in',
    props: [],
    bubbleText: '',
    lang: state.project.ttsLang || 'en-US',
    audioSynced: false,
  });
  const insertAt = state.project.scenes.length > 0 ? state.activeSceneIndex + 1 : 0;
  state.project.scenes.splice(insertAt, 0, newScene);
  state.activeSceneIndex = insertAt;
  state.playElapsed = 0;
  scheduleAutoSave();
  renderAllPanels();
}

function duplicateScene(idx) {
  const src = state.project.scenes[idx];
  if (!src) return;
  const copy = JSON.parse(JSON.stringify(src));
  copy.id = `scene_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
  state.project.scenes.splice(idx + 1, 0, copy);
  state.activeSceneIndex = idx + 1;
  scheduleAutoSave();
  renderAllPanels();
}

function removeScene(idx) {
  if (state.project.scenes.length <= 1) {
    showToast('Keep at least 1 scene in your timeline.');
    return;
  }
  state.project.scenes.splice(idx, 1);
  state.activeSceneIndex = Math.max(0, Math.min(state.activeSceneIndex, state.project.scenes.length - 1));
  state.playElapsed = 0;
  scheduleAutoSave();
  renderAllPanels();
}

function moveScene(idx, delta) {
  const target = idx + delta;
  const arr = state.project.scenes;
  if (target < 0 || target >= arr.length) return;
  const [item] = arr.splice(idx, 1);
  arr.splice(target, 0, item);
  state.activeSceneIndex = target;
  scheduleAutoSave();
  renderAllPanels();
}

function getCumulativeBefore(idx) {
  return (state.project.scenes || [])
    .slice(0, idx)
    .reduce((sum, sc) => sum + (Number(sc.duration) || 3), 0);
}

function updateTimecodeUI() {
  const scenes = state.project.scenes || [];
  const total = getTotalDuration(scenes);
  const current = Math.min(total, getCumulativeBefore(state.activeSceneIndex) + state.playElapsed);
  $('#tc-current').textContent = formatTime(current);
  $('#tc-total').textContent = formatTime(total);
  $('#scrub-fill').style.width = `${total > 0 ? Math.min(100, (current / total) * 100) : 0}%`;
  $('#stage-badge').textContent = scenes.length > 0 ? `Scene ${state.activeSceneIndex + 1} / ${scenes.length}` : 'Empty Stage';
}

function speakCurrentSceneIfPlaying() {
  const sc = getActiveScene();
  if (!sc || (!sc.text && !sc.customAudioDataUrl)) return;
  const cast = getSceneCast(sc);
  const activeIdx = getActiveCastIndex(sc, cast.length);
  const speakerMember = cast[activeIdx] || cast[0];

  ttsService.speak(sc.text || '', {
    lang: state.project.ttsLang === 'bho-IN' ? 'bho-IN' : (sc.lang || state.project.ttsLang || 'en-US'),
    voiceName: state.project.ttsVoiceName,
    speed: state.project.ttsSpeed,
    pitch: state.project.ttsPitch,
    charId: speakerMember?.charId,
    slotIndex: activeIdx,
    expression: sc.expression || speakerMember?.expression || 'neutral',
    customAudioUrl: sc.customAudioDataUrl || null,
    onMouthLevel: (lvl) => {
      state.mouthLevel = lvl;
    },
    onStart: () => {
      state.speakingNow = true;
    },
    onEnd: (actualDur) => {
      state.speakingNow = false;
      state.mouthLevel = null;
      // Sync scene duration subtly when voice finishes
      if (actualDur && actualDur >= 1.5 && actualDur <= 24) {
        sc.duration = Math.max(Number(sc.duration) || 2.5, actualDur);
        sc.audioSynced = true;
        scheduleAutoSave();
        updateTimecodeUI();
      }
    },
  });
}

function startPlayback() {
  if ((state.project.scenes || []).length === 0) {
    showToast('Add a scene first.');
    return;
  }
  state.isPlaying = true;
  $('#btn-play-pause').innerHTML = icons.pause();
  audioEngine.setVolume(state.project.musicVolume);
  audioEngine.setMuted(state.project.musicMuted);
  if (state.project.musicTrack && state.project.musicTrack !== 'none') {
    audioEngine.start(state.project.musicTrack);
  }
  speakCurrentSceneIfPlaying();
}

function stopPlayback() {
  state.isPlaying = false;
  state.speakingNow = false;
  state.mouthLevel = null;
  $('#btn-play-pause').innerHTML = icons.play();
  ttsService.stop();
  audioEngine.stop();
}

function togglePlayback() {
  if (state.isPlaying) {
    stopPlayback();
  } else {
    // Restart from scene 1 if at end
    const sc = getActiveScene();
    if (sc && state.activeSceneIndex === state.project.scenes.length - 1 && state.playElapsed >= sc.duration - 0.1) {
      state.activeSceneIndex = 0;
      state.playElapsed = 0;
    }
    startPlayback();
  }
}

function startRenderLoop() {
  state.lastRafTime = performance.now();

  const frame = (now) => {
    const dt = Math.min(0.1, Math.max(0, (now - state.lastRafTime) / 1000));
    state.lastRafTime = now;
    state.globalClock += dt;

    const scenes = state.project.scenes || [];
    const sc = getActiveScene();

    if (state.isPlaying && sc) {
      state.playElapsed += dt;
      if (state.playElapsed >= (Number(sc.duration) || 3)) {
        if (state.activeSceneIndex < scenes.length - 1) {
          state.activeSceneIndex += 1;
          state.playElapsed = 0;
          renderScenesTab();
          renderDesktopTimeline();
          renderCast();
          renderFxPanel();
          speakCurrentSceneIfPlaying();
        } else {
          state.playElapsed = sc.duration;
          stopPlayback();
        }
      }
      updateTimecodeUI();
    }

    const watermarkVisible = !(window.AdHooks && window.AdHooks.isWatermarkRemoved());
    stageCtx.setTransform(stageSize.scale, 0, 0, stageSize.scale, 0, 0);
    renderSceneFrame(stageCtx, stageSize.logicalW, stageSize.logicalH, state.project, sc, {
      sceneTime: state.isPlaying ? state.playElapsed : state.globalClock % Math.max(2, Number(sc?.duration) || 4),
      globalTime: state.globalClock,
      sceneIndex: state.activeSceneIndex,
      speaking: state.isPlaying || state.speakingNow,
      mouthLevel: state.mouthLevel,
      showWatermark: watermarkVisible,
    });

    requestAnimationFrame(frame);
  };

  requestAnimationFrame(frame);
}

// Modals
function openModal(id) {
  const el = $(`#${id}`);
  if (!el) return;
  el.classList.add('open');
  el.setAttribute('aria-hidden', 'false');
}

function closeModal(id) {
  const el = $(`#${id}`);
  if (!el) return;
  el.classList.remove('open');
  el.setAttribute('aria-hidden', 'true');
}

function populateVoiceSelect() {
  const voices = ttsService.getSortedVoices(state.project.ttsLang || '');
  const selects = [$('#quick-voice-select'), $('#settings-voice-select')].filter(Boolean);
  if (selects.length === 0) return;

  const html = voices.length === 0
    ? `<option value="">Auto Best Neural Voice (Madhur / Swara / Google)</option>`
    : `<option value="">Auto Best Neural Voice (${voices.length} detected)</option>` +
      voices
        .map((v) => {
          const tag = getVoiceQualityTag(v);
          const gender = detectVoiceGender(v);
          const gLabel = gender === 'male' ? ' · Male' : gender === 'female' ? ' · Female' : '';
          return `<option value="${escapeAttr(v.name)}" ${state.project.ttsVoiceName === v.name ? 'selected' : ''}>[${tag}] ${escapeHtml(v.name)} (${v.lang}${gLabel})</option>`;
        })
        .join('');

  selects.forEach((sel) => {
    sel.innerHTML = html;
    sel.value = state.project.ttsVoiceName || '';
  });
}

function syncSettingsModal() {
  const s = getSettings();
  $('#settings-tts-provider').value = s.ttsProvider;
  $('#settings-voice-lang').value = state.project.ttsLang || 'en-US';
  $('#settings-el-key').value = s.elevenLabsApiKey || '';
  $('#settings-el-voice').value = s.elevenLabsVoiceId || '21m00Tcm4TlvDq8ikWAM';
  $('#settings-oa-key').value = s.openAiApiKey || '';
  $('#settings-oa-voice').value = s.openAiVoice || 'alloy';
  $('#settings-speed').value = state.project.ttsSpeed || 1.0;
  $('#settings-speed-val').textContent = `${Number(state.project.ttsSpeed || 1.0).toFixed(2).replace(/\.00$/, '.0')}x`;
  $('#settings-pitch').value = state.project.ttsPitch || 1.0;
  $('#settings-pitch-val').textContent = `${Number(state.project.ttsPitch || 1.0).toFixed(1)}`;
  populateVoiceSelect();
}

async function renderProjectsModal() {
  const list = await listProjects();
  const box = $('#project-list');
  if (list.length === 0) {
    box.innerHTML = `<p class="hint-text">No saved projects yet.</p>`;
    return;
  }
  box.innerHTML = list
    .map(
      (p) => `
      <div class="project-item ${p.id === state.project.id ? 'active' : ''}">
        <div class="project-item-info">
          <strong>${escapeHtml(p.title || 'Untitled')}</strong>
          <small>${p.aspect || '16:9'} · ${(p.scenes || []).length} scenes · ${formatTime(getTotalDuration(p.scenes))}</small>
        </div>
        <div style="display:flex;gap:5px;">
          <button type="button" class="btn btn-secondary btn-sm" data-open-proj="${p.id}">Open</button>
          <button type="button" class="btn-icon" data-del-proj="${p.id}" title="Delete">${icons.trash()}</button>
        </div>
      </div>
    `
    )
    .join('');

  box.querySelectorAll('[data-open-proj]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = list.find((x) => x.id === btn.dataset.openProj);
      if (!target) return;
      stopPlayback();
      state.project = target;
      state.activeSceneIndex = 0;
      state.playElapsed = 0;
      syncCanvasDimensions();
      renderAllPanels();
      closeModal('modal-projects');
      showToast(`Opened "${target.title}"`);
    });
  });

  box.querySelectorAll('[data-del-proj]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.delProj;
      await deleteProject(id);
      if (id === state.project.id) {
        state.project = createDefaultProject('16:9');
        state.project.scenes = parseScriptToScenes(state.project.scriptText, { speed: 1.0 });
        await saveProject(state.project);
        syncCanvasDimensions();
        renderAllPanels();
      }
      renderProjectsModal();
      showToast('Project deleted');
    });
  });
}

function updateExportModalLabels() {
  const res720 = getExportResolution(state.project.aspect, '720p');
  const res1080 = getExportResolution(state.project.aspect, '1080p');
  const u1080 = window.AdHooks?.is1080pUnlocked();
  const wmOff = window.AdHooks?.isWatermarkRemoved();

  $('#q-720p-res').textContent = `${res720.width}×${res720.height} · 4.5 Mbps · 30 FPS · Free`;
  $('#q-1080p-res').textContent = `${res1080.width}×${res1080.height} · 8 Mbps · 30 FPS · ${u1080 ? 'Unlocked ✓' : 'Watch Ad'}`;
  $('#ad-1080p-status').textContent = u1080 ? 'Unlocked for this session!' : 'Locked — watch a short ad to unlock';
  $('#btn-ad-1080p').textContent = u1080 ? 'Unlocked' : 'Watch Ad';
  $('#btn-ad-1080p').disabled = Boolean(u1080);

  $('#ad-wm-status').textContent = wmOff ? 'Watermark removed for this session!' : 'Active on free exports';
  $('#btn-ad-watermark').textContent = wmOff ? 'Removed' : 'Watch Ad';
  $('#btn-ad-watermark').disabled = Boolean(wmOff);

  $('#q-720p').classList.toggle('active', state.exportQuality === '720p');
  $('#q-1080p').classList.toggle('active', state.exportQuality === '1080p');
}

function bindEvents() {
  // Aspect ratio
  $$('[data-aspect]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.project.aspect = btn.dataset.aspect;
      syncCanvasDimensions();
      scheduleAutoSave();
    });
  });

  // Tabs
  $$('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      state.activeTab = tab;
      $$('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      $$('.tab-pane').forEach((p) => p.classList.toggle('active', p.id === `pane-${tab}`));
      if (tab === 'cast') renderCast();
      if (tab === 'scenes') renderScenesTab();
      if (tab === 'fx') renderFxPanel();
    });
  });

  // Transport
  $('#btn-play-pause').addEventListener('click', togglePlayback);
  $('#btn-prev-scene').addEventListener('click', () => selectScene(state.activeSceneIndex - 1));
  $('#btn-next-scene').addEventListener('click', () => selectScene(state.activeSceneIndex + 1));

  $('#btn-preview-voice').addEventListener('click', async () => {
    const sc = getActiveScene();
    if (!sc) return;
    if (ttsService.speaking) {
      ttsService.stop();
      state.speakingNow = false;
      state.mouthLevel = null;
      return;
    }
    const cast = getSceneCast(sc);
    const activeIdx = getActiveCastIndex(sc, cast.length);
    const speakerMember = cast[activeIdx] || cast[0];
    const speakerName = speakerMember?.name || getCharacter(speakerMember?.charId).name;

    showToast(sc.customAudioDataUrl ? `Playing uploaded voice (${sc.customAudioName})...` : `Speaking as ${speakerName}...`);
    const res = await ttsService.speak(sc.text || '', {
      lang: state.project.ttsLang === 'bho-IN' ? 'bho-IN' : (sc.lang || state.project.ttsLang),
      voiceName: state.project.ttsVoiceName,
      speed: state.project.ttsSpeed,
      pitch: state.project.ttsPitch,
      charId: speakerMember?.charId,
      slotIndex: activeIdx,
      expression: sc.expression || speakerMember?.expression || 'neutral',
      customAudioUrl: sc.customAudioDataUrl || null,
      onMouthLevel: (lvl) => (state.mouthLevel = lvl),
      onStart: () => (state.speakingNow = true),
      onEnd: () => {
        state.speakingNow = false;
        state.mouthLevel = null;
      },
    });
    if (res?.duration) {
      sc.duration = res.duration;
      sc.audioSynced = true;
      scheduleAutoSave();
      renderScenesTab();
      renderDesktopTimeline();
      updateTimecodeUI();
      showToast(`${speakerName} (${res.voiceProfile || 'Voice'}) · ${res.duration.toFixed(1)}s`);
    }
  });

  $('#btn-mute-bgm').addEventListener('click', () => {
    state.project.musicMuted = !state.project.musicMuted;
    audioEngine.setMuted(state.project.musicMuted);
    $('#btn-mute-bgm').innerHTML = state.project.musicMuted ? icons.mute() : icons.volume();
    scheduleAutoSave();
  });

  // Scrub bar click
  $('#scrub-track').addEventListener('click', (e) => {
    const scenes = state.project.scenes || [];
    const total = getTotalDuration(scenes);
    if (total <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const targetSec = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * total;
    let acc = 0;
    for (let i = 0; i < scenes.length; i++) {
      const dur = Number(scenes[i].duration) || 3;
      if (targetSec <= acc + dur || i === scenes.length - 1) {
        state.activeSceneIndex = i;
        state.playElapsed = Math.max(0, targetSec - acc);
        break;
      }
      acc += dur;
    }
    renderScenesTab();
    renderDesktopTimeline();
    updateTimecodeUI();
  });

  // Project title & script
  $('#project-title-input').addEventListener('input', (e) => {
    state.project.title = e.target.value;
    scheduleAutoSave();
  });

  $('#script-textarea').addEventListener('input', (e) => {
    state.project.scriptText = e.target.value;
    updateScriptMetrics();
    scheduleAutoSave();
  });

  $('#btn-generate-scenes').addEventListener('click', generateScenesFromScript);
  $('#btn-auto-randomize').addEventListener('click', randomizeEntireVideo);
  $('#btn-scenes-randomize')?.addEventListener('click', randomizeEntireVideo);
  $('#btn-sync-all').addEventListener('click', () => {
    state.project.scenes.forEach((sc) => {
      sc.duration = estimateSpeechDuration(sc.text, state.project.ttsSpeed);
      sc.pose = sc.pose || detectPose(sc.text);
      sc.audioSynced = true;
    });
    scheduleAutoSave();
    renderScenesTab();
    renderDesktopTimeline();
    updateTimecodeUI();
    showToast(`Synced ${state.project.scenes.length} scene durations to ${state.project.ttsSpeed}x speed`);
  });

  // Quick voice controls
  const engineHint = $('#tts-engine-hint');
  if (engineHint && ttsService.isNativePlatform()) {
    engineHint.textContent = 'Native Android TTS active (@capacitor-community/text-to-speech). Bhojpuri tries bho-IN first, then falls back to hi-IN.';
  }
  $('#quick-voice-lang').addEventListener('change', (e) => {
    state.project.ttsLang = e.target.value;
    populateVoiceSelect();
    scheduleAutoSave();
  });
  $('#quick-voice-select')?.addEventListener('change', (e) => {
    state.project.ttsVoiceName = e.target.value;
    const settingsSel = $('#settings-voice-select');
    if (settingsSel) settingsSel.value = e.target.value;
    scheduleAutoSave();
  });
  $$('[data-test-role]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const role = btn.dataset.testRole;
      const lang = $('#quick-voice-lang').value || state.project.ttsLang || 'hi-IN';
      const charMap = { boy: 'student', 'old-man': 'grandpa', girl: 'woman' };
      const labelMap = { boy: 'Young Boy', 'old-man': 'Old Man', girl: 'Girl / Woman' };
      const sample = getRoleSampleText(role, lang);
      showToast(`Testing ${labelMap[role]} (${lang})...`);
      const res = await ttsService.speak(sample, {
        lang,
        voiceName: state.project.ttsVoiceName,
        speed: state.project.ttsSpeed,
        pitch: state.project.ttsPitch,
        charId: charMap[role] || 'classic-man',
        slotIndex: role === 'old-man' ? 1 : role === 'girl' ? 2 : 0,
        expression: 'neutral',
        onStart: () => (state.speakingNow = true),
        onEnd: () => (state.speakingNow = false),
      });
      if (res?.voiceName) {
        showToast(`${labelMap[role]}: ${res.voiceName} (pitch ${res.pitch}, rate ${res.rate})`);
      }
    });
  });
  $('#btn-quick-test-voice').addEventListener('click', async () => {
    const lang = $('#quick-voice-lang').value || state.project.ttsLang || 'hi-IN';
    const sample = getSampleTextForLang(lang);
    showToast(`Testing ${lang} voice...`);
    const res = await ttsService.speak(sample, {
      lang,
      voiceName: state.project.ttsVoiceName,
      speed: state.project.ttsSpeed,
      pitch: state.project.ttsPitch,
      onStart: () => (state.speakingNow = true),
      onEnd: () => (state.speakingNow = false),
    });
    if (res?.provider) {
      const vn = res.voiceName ? ` · ${res.voiceName}` : '';
      showToast(`Played via ${res.provider}${vn} (${res.lang})`);
    }
  });
  $('#quick-speed').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    state.project.ttsSpeed = v;
    $('#quick-speed-val').textContent = `${v.toFixed(2)}x`;
    updateScriptMetrics();
    scheduleAutoSave();
  });
  $('#quick-pitch').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    state.project.ttsPitch = v;
    $('#quick-pitch-val').textContent = v.toFixed(2);
    scheduleAutoSave();
  });

  // Add scenes
  $('#btn-add-scene').addEventListener('click', addScene);
  $('#btn-dt-add').addEventListener('click', addScene);

  // FX controls
  $('#bubble-text-input').addEventListener('input', (e) => {
    const sc = getActiveScene();
    if (!sc) return;
    sc.bubbleText = e.target.value;
    scheduleAutoSave();
  });
  $('#toggle-captions').addEventListener('change', (e) => {
    state.project.showCaptions = e.target.checked;
    scheduleAutoSave();
  });
  $('#music-track-select').addEventListener('change', (e) => {
    state.project.musicTrack = e.target.value;
    audioEngine.setTrack(e.target.value);
    scheduleAutoSave();
  });
  $('#music-volume').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    state.project.musicVolume = v;
    audioEngine.setVolume(v);
    $('#music-volume-val').textContent = `${Math.round(v * 100)}%`;
    scheduleAutoSave();
  });
  $('#music-file-input').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await audioEngine.loadCustomFile(file);
      state.project.musicTrack = 'custom';
      $('#upload-music-label').textContent = file.name.slice(0, 26);
      renderFxPanel();
      scheduleAutoSave();
      showToast(`Loaded audio: ${file.name}`);
    } catch {
      showToast('Could not decode audio file.');
    }
  });

  // Header modals
  $('#btn-settings').addEventListener('click', () => {
    syncSettingsModal();
    openModal('modal-settings');
  });
  $('#btn-projects').addEventListener('click', () => {
    renderProjectsModal();
    openModal('modal-projects');
  });
  $('#btn-open-export').addEventListener('click', () => {
    stopPlayback();
    updateExportModalLabels();
    openModal('modal-export');
  });

  $$('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  $$('.modal-backdrop').forEach((bd) => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd) closeModal(bd.id);
    });
  });

  // Settings save & test
  $('#settings-speed').addEventListener('input', (e) => {
    $('#settings-speed-val').textContent = `${Number(e.target.value).toFixed(2).replace(/\.00$/, '.0')}x`;
  });
  $('#settings-pitch').addEventListener('input', (e) => {
    $('#settings-pitch-val').textContent = Number(e.target.value).toFixed(1);
  });
  $('#btn-save-settings').addEventListener('click', () => {
    saveSettings({
      ttsProvider: $('#settings-tts-provider').value,
      elevenLabsApiKey: $('#settings-el-key').value.trim(),
      elevenLabsVoiceId: $('#settings-el-voice').value.trim() || '21m00Tcm4TlvDq8ikWAM',
      openAiApiKey: $('#settings-oa-key').value.trim(),
      openAiVoice: $('#settings-oa-voice').value,
    });
    state.project.ttsLang = $('#settings-voice-lang').value || 'en-US';
    state.project.ttsVoiceName = $('#settings-voice-select').value;
    state.project.ttsSpeed = Number($('#settings-speed').value);
    state.project.ttsPitch = Number($('#settings-pitch').value);
    scheduleAutoSave();
    renderAllPanels();
    closeModal('modal-settings');
    showToast('Voice & API settings saved');
  });
  $('#btn-test-voice').addEventListener('click', async () => {
    const lang = $('#settings-voice-lang').value || state.project.ttsLang || 'en-US';
    const sample = getSampleTextForLang(lang);
    showToast(`Testing ${lang} voice...`);
    const res = await ttsService.speak(sample, {
      lang,
      voiceName: $('#settings-voice-select').value,
      speed: Number($('#settings-speed').value),
      pitch: Number($('#settings-pitch').value),
    });
    if (res?.provider) {
      const fb = res.fallbackUsed ? ` (fallback: ${res.lang})` : ` (${res.lang})`;
      showToast(`Played via ${res.provider}${fb}`);
    }
  });

  // Projects actions
  $('#btn-new-project').addEventListener('click', async () => {
    stopPlayback();
    state.project = createDefaultProject(state.project.aspect);
    state.project.scenes = parseScriptToScenes(state.project.scriptText, { speed: 1.0 });
    state.activeSceneIndex = 0;
    state.playElapsed = 0;
    await saveProject(state.project);
    renderAllPanels();
    closeModal('modal-projects');
    showToast('New project created');
  });
  $('#btn-backup-json').addEventListener('click', () => {
    exportProjectJson(state.project);
    showToast('Exported project JSON');
  });
  $('#import-json-input').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || !Array.isArray(parsed.scenes)) throw new Error('Invalid project file');
      parsed.id = `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      state.project = parsed;
      state.activeSceneIndex = 0;
      await saveProject(state.project);
      syncCanvasDimensions();
      renderAllPanels();
      closeModal('modal-projects');
      showToast('Imported project successfully');
    } catch {
      showToast('Invalid StickStudio JSON file.');
    }
  });

  // Export & AdHooks
  $('#q-720p').addEventListener('click', () => {
    state.exportQuality = '720p';
    updateExportModalLabels();
  });
  $('#q-1080p').addEventListener('click', async () => {
    if (!window.AdHooks.is1080pUnlocked()) {
      const ok = await window.AdHooks.watchAdToExport1080p();
      if (!ok) return;
    }
    state.exportQuality = '1080p';
    updateExportModalLabels();
  });
  $('#btn-ad-1080p').addEventListener('click', async () => {
    const ok = await window.AdHooks.watchAdToExport1080p();
    if (ok) {
      state.exportQuality = '1080p';
      updateExportModalLabels();
      showToast('1080p Full HD unlocked!');
    }
  });
  $('#btn-ad-watermark').addEventListener('click', async () => {
    const ok = await window.AdHooks.watchAdToRemoveWatermark();
    if (ok) {
      updateExportModalLabels();
      showToast('Watermark removed!');
    }
  });

  $('#btn-start-export').addEventListener('click', async () => {
    if (state.exportQuality === '1080p' && !window.AdHooks.is1080pUnlocked()) {
      const ok = await window.AdHooks.watchAdToExport1080p();
      if (!ok) return;
    }

    const box = $('#export-progress-box');
    const startBtn = $('#btn-start-export');
    const cancelBtn = $('#btn-cancel-export');
    box.classList.remove('hidden');
    startBtn.disabled = true;
    cancelBtn.classList.remove('hidden');

    state.exportAbort = new AbortController();

    try {
      const result = await exportProjectVideo(state.project, {
        quality: state.exportQuality,
        fps: 30,
        showWatermark: !window.AdHooks.isWatermarkRemoved(),
        signal: state.exportAbort.signal,
        onProgress: (p) => {
          $('#export-progress-fill').style.width = `${p.percent}%`;
          $('#export-percent-text').textContent = `${p.percent}%`;
          $('#export-scene-text').textContent = `Scene ${p.sceneIndex} / ${p.totalScenes}`;
          $('#export-eta-text').textContent = `ETA ${p.eta}s`;
          $('#export-status-text').textContent = p.percent >= 100 ? 'Finalizing file...' : 'Rendering video...';
        },
      });
      triggerDownload(result.blob, result.filename);
      await window.AdHooks.showInterstitial('export_complete');
      showToast(`Exported ${result.filename}`);
      $('#export-status-text').textContent = 'Export complete!';
    } catch (err) {
      if (err?.name === 'AbortError') {
        $('#export-status-text').textContent = 'Export canceled';
        showToast('Export canceled');
      } else {
        $('#export-status-text').textContent = 'Export failed';
        showToast(err?.message || 'Export failed');
      }
    } finally {
      startBtn.disabled = false;
      cancelBtn.classList.add('hidden');
      state.exportAbort = null;
    }
  });

  $('#btn-cancel-export').addEventListener('click', () => {
    state.exportAbort?.abort();
  });

  // Spacebar shortcut (when not typing)
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      togglePlayback();
    }
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/"/g, '&quot;');
}

async function init() {
  stageCanvas = $('#stage-canvas');
  stageCtx = stageCanvas.getContext('2d');

  renderStaticIcons();
  renderSampleScripts();
  initAdHooks(() => updateExportModalLabels());
  ttsService.onVoicesChange(() => populateVoiceSelect());

  const saved = await loadLastProject();
  if (saved && Array.isArray(saved.scenes) && saved.scenes.length > 0) {
    state.project = saved;
  } else {
    state.project = createDefaultProject('16:9');
    state.project.scenes = parseScriptToScenes(state.project.scriptText, { speed: 1.0 });
    await saveProject(state.project);
  }

  syncCanvasDimensions();
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(syncCanvasDimensions, 150);
  });
  renderAllPanels();
  bindEvents();
  startRenderLoop();
}

init();
