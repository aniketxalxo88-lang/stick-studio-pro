// Video Export Service using HTML5 Canvas captureStream + MediaRecorder + Web Audio mixing

import { renderSceneFrame } from '../engine/renderer.js';
import { audioEngine } from '../engine/audioEngine.js';
import { getTotalDuration } from './scriptParser.js';
import { ttsService } from './ttsService.js';
import { getSettings } from './storage.js';

function pickMimeType() {
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4',
  ];
  if (typeof MediaRecorder === 'undefined') return '';
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

export function getExportResolution(aspect, quality = '720p') {
  const is1080 = quality === '1080p';
  if (aspect === '9:16') {
    return is1080 ? { width: 1080, height: 1920 } : { width: 720, height: 1280 };
  }
  return is1080 ? { width: 1920, height: 1080 } : { width: 1280, height: 720 };
}

export async function exportProjectVideo(project, options = {}) {
  const {
    quality = '720p',
    fps = 30,
    showWatermark = true,
    onProgress,
    signal,
  } = options;

  const scenes = project.scenes || [];
  if (scenes.length === 0) {
    throw new Error('Add at least one scene before exporting.');
  }
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('MediaRecorder is not supported on this device/browser.');
  }

  const mimeType = pickMimeType();
  const { width, height } = getExportResolution(project.aspect, quality);
  const settings = getSettings();
  const hasCloudTts =
    (settings.ttsProvider === 'elevenlabs' && Boolean(settings.elevenLabsApiKey)) ||
    (settings.ttsProvider === 'openai' && Boolean(settings.openAiApiKey));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Optional cloud TTS pre-fetch so exported video includes synced AI voiceover
  const audioCtx = audioEngine.ensureContext();
  const voiceBuffers = new Array(scenes.length).fill(null);
  if (hasCloudTts && audioCtx) {
    for (let i = 0; i < scenes.length; i++) {
      if (signal?.aborted) throw new DOMException('Export canceled', 'AbortError');
      try {
        onProgress?.({
          percent: Math.round(((i + 0.5) / scenes.length) * 15),
          sceneIndex: i + 1,
          totalScenes: scenes.length,
          elapsed: 0,
          total: getTotalDuration(scenes),
          eta: 0,
        });
        const blob = await ttsService.fetchVoiceBlob(scenes[i].text, project.ttsSpeed || 1.0);
        if (blob) {
          const decoded = await audioCtx.decodeAudioData(await blob.arrayBuffer());
          voiceBuffers[i] = decoded;
          // Sync scene duration cleanly if voice clip is longer
          scenes[i].duration = Math.max(Number(scenes[i].duration) || 2.5, Math.round((decoded.duration + 0.25) * 10) / 10);
        }
      } catch (err) {
        console.warn(`Voice fetch failed for scene ${i + 1}:`, err);
      }
    }
  }

  const totalSec = getTotalDuration(scenes);

  // Combine video stream with procedural/custom Web Audio stream (+ optional voice buffers)
  const videoStream = canvas.captureStream(fps);
  const combinedTracks = [...videoStream.getVideoTracks()];

  let startedMusic = false;
  if (project.musicTrack && project.musicTrack !== 'none' && !project.musicMuted) {
    audioEngine.setVolume(project.musicVolume);
    audioEngine.setMuted(false);
    audioEngine.start(project.musicTrack);
    startedMusic = true;
  }

  const hasVoiceAudio = voiceBuffers.some(Boolean);
  if (startedMusic || hasVoiceAudio) {
    const audioStream = audioEngine.getAudioStream();
    if (audioStream) {
      audioStream.getAudioTracks().forEach((t) => combinedTracks.push(t));
    }
  }

  const activeVoiceSources = [];
  const stopVoiceSources = () => {
    activeVoiceSources.forEach((src) => {
      try {
        src.stop();
      } catch {}
    });
    activeVoiceSources.length = 0;
  };

  const stream = new MediaStream(combinedTracks);
  const bitrate = quality === '1080p' ? 5_500_000 : 2_800_000;
  const recorderOpts = mimeType ? { mimeType, videoBitsPerSecond: bitrate } : { videoBitsPerSecond: bitrate };
  const recorder = new MediaRecorder(stream, recorderOpts);

  const chunks = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopPromise = new Promise((resolve, reject) => {
    recorder.onstop = () => {
      stopVoiceSources();
      if (startedMusic) audioEngine.stop();
      videoStream.getTracks().forEach((t) => t.stop());
      const blobType = mimeType || 'video/webm';
      resolve(new Blob(chunks, { type: blobType }));
    };
    recorder.onerror = (err) => {
      stopVoiceSources();
      if (startedMusic) audioEngine.stop();
      videoStream.getTracks().forEach((t) => t.stop());
      reject(err?.error || new Error('Recording failed during export.'));
    };
  });

  recorder.start(250);

  // Build scene timing map
  let acc = 0;
  const timeline = scenes.map((sc, idx) => {
    const start = acc;
    const dur = Math.max(0.8, Number(sc.duration) || 3);
    acc += dur;
    return { scene: sc, idx, start, end: acc, dur, voicePlayed: false };
  });

  const startedAt = performance.now();
  let aborted = false;

  const onAbort = () => {
    aborted = true;
    stopVoiceSources();
    if (recorder.state !== 'inactive') recorder.stop();
  };
  signal?.addEventListener('abort', onAbort, { once: true });

  await new Promise((resolve) => {
    const renderTick = () => {
      if (aborted) {
        resolve();
        return;
      }

      const elapsedSec = (performance.now() - startedAt) / 1000;
      if (elapsedSec >= totalSec) {
        // Render final crisp frame
        const last = timeline[timeline.length - 1];
        renderSceneFrame(ctx, width, height, project, last.scene, {
          sceneTime: last.dur,
          globalTime: totalSec,
          sceneIndex: last.idx,
          speaking: false,
          showWatermark,
        });
        onProgress?.({
          percent: 100,
          sceneIndex: scenes.length,
          totalScenes: scenes.length,
          elapsed: totalSec,
          total: totalSec,
          eta: 0,
        });
        if (recorder.state !== 'inactive') recorder.stop();
        resolve();
        return;
      }

      const entry = timeline.find((t) => elapsedSec >= t.start && elapsedSec < t.end) || timeline[timeline.length - 1];
      const sceneTime = elapsedSec - entry.start;

      // Trigger pre-fetched cloud TTS clip right as this scene begins
      if (!entry.voicePlayed && voiceBuffers[entry.idx] && audioCtx && audioEngine.streamDest) {
        entry.voicePlayed = true;
        const src = audioCtx.createBufferSource();
        src.buffer = voiceBuffers[entry.idx];
        const vGain = audioCtx.createGain();
        vGain.gain.value = 1.0;
        src.connect(vGain);
        vGain.connect(audioEngine.streamDest);
        vGain.connect(audioCtx.destination);
        src.start(0);
        activeVoiceSources.push(src);
      }

      renderSceneFrame(ctx, width, height, project, entry.scene, {
        sceneTime,
        globalTime: elapsedSec,
        sceneIndex: entry.idx,
        speaking: true,
        showWatermark,
      });

      const percent = Math.min(99, Math.round((elapsedSec / totalSec) * 100));
      onProgress?.({
        percent,
        sceneIndex: entry.idx + 1,
        totalScenes: scenes.length,
        elapsed: elapsedSec,
        total: totalSec,
        eta: Math.max(0, Math.ceil(totalSec - elapsedSec)),
      });

      setTimeout(() => requestAnimationFrame(renderTick), Math.max(0, 1000 / fps - 4));
    };

    renderTick();
  });

  signal?.removeEventListener('abort', onAbort);

  const blob = await stopPromise;
  if (aborted) {
    throw new DOMException('Export canceled', 'AbortError');
  }

  const ext = (mimeType || '').includes('mp4') ? 'mp4' : 'webm';
  const safeTitle = (project.title || 'stickstudio-video').replace(/[^a-z0-9-_]+/gi, '_').toLowerCase();
  const filename = `${safeTitle}_${project.aspect.replace(':', 'x')}_${quality}.${ext}`;

  return { blob, filename, mimeType: blob.type, size: blob.size };
}

export function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
