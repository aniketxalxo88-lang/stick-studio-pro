// Auto-Save Storage Service: IndexedDB for long projects + localStorage fallback & settings

const DB_NAME = 'StickStudioProDB';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const LS_FALLBACK_KEY = 'stickstudio_projects_v1';
const LS_LAST_ID_KEY = 'stickstudio_last_project_id';
const LS_SETTINGS_KEY = 'stickstudio_settings_v1';

const DEFAULT_SETTINGS = {
  ttsProvider: 'system', // 'system' | 'elevenlabs' | 'openai'
  elevenLabsApiKey: '',
  elevenLabsVoiceId: '21m00Tcm4TlvDq8ikWAM', // Rachel default ID
  openAiApiKey: '',
  openAiVoice: 'alloy',
  exportQuality: '720p',
};

let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    if (!('indexedDB' in window)) {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
          const store = db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
          store.createIndex('updatedAt', 'updatedAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

function readFallbackProjects() {
  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeFallbackProjects(list) {
  try {
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(list));
  } catch {
    // Quota reached on localStorage fallback
  }
}

export async function saveProject(project) {
  if (!project || !project.id) return false;
  project.updatedAt = Date.now();
  try {
    localStorage.setItem(LS_LAST_ID_KEY, project.id);
  } catch {}

  const db = await openDB();
  if (db) {
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_PROJECTS, 'readwrite');
        tx.objectStore(STORE_PROJECTS).put(structuredCloneSafe(project));
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => {
          saveFallbackSingle(project);
          resolve(true);
        };
      } catch {
        saveFallbackSingle(project);
        resolve(true);
      }
    });
  }

  saveFallbackSingle(project);
  return true;
}

function saveFallbackSingle(project) {
  const list = readFallbackProjects();
  const idx = list.findIndex((p) => p.id === project.id);
  if (idx >= 0) list[idx] = project;
  else list.unshift(project);
  writeFallbackProjects(list.slice(0, 12));
}

export async function listProjects() {
  const db = await openDB();
  if (db) {
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_PROJECTS, 'readonly');
        const req = tx.objectStore(STORE_PROJECTS).getAll();
        req.onsuccess = () => {
          const items = (req.result || []).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
          resolve(items);
        };
        req.onerror = () => resolve(readFallbackProjects());
      } catch {
        resolve(readFallbackProjects());
      }
    });
  }
  return readFallbackProjects().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export async function loadProject(id) {
  const db = await openDB();
  if (db && id) {
    const found = await new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_PROJECTS, 'readonly');
        const req = tx.objectStore(STORE_PROJECTS).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    if (found) return found;
  }
  const all = readFallbackProjects();
  return all.find((p) => p.id === id) || null;
}

export async function loadLastProject() {
  let lastId = null;
  try {
    lastId = localStorage.getItem(LS_LAST_ID_KEY);
  } catch {}
  if (lastId) {
    const found = await loadProject(lastId);
    if (found) return found;
  }
  const all = await listProjects();
  return all[0] || null;
}

export async function deleteProject(id) {
  const db = await openDB();
  if (db) {
    await new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_PROJECTS, 'readwrite');
        tx.objectStore(STORE_PROJECTS).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  const list = readFallbackProjects().filter((p) => p.id !== id);
  writeFallbackProjects(list);
}

export function getSettings() {
  try {
    const raw = localStorage.getItem(LS_SETTINGS_KEY);
    return { ...DEFAULT_SETTINGS, ...(raw ? JSON.parse(raw) : {}) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(partial) {
  const next = { ...getSettings(), ...partial };
  try {
    localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function exportProjectJson(project) {
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (project.title || 'stickstudio-project').replace(/[^a-z0-9-_]+/gi, '_').toLowerCase();
  a.href = url;
  a.download = `${safeName}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function structuredCloneSafe(obj) {
  try {
    return structuredClone(obj);
  } catch {
    return JSON.parse(JSON.stringify(obj));
  }
}
