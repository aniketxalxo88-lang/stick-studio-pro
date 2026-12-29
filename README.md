# StickStudio Pro

A mobile-first **Automatic Stickman Video Studio** built with **HTML5 Canvas**, modular **ES Modules JavaScript**, **Vanilla CSS**, and **Capacitor 7** for Android — supporting both **16:9 YouTube Long** and **9:16 Shorts**.

## Features

1. **Script-to-Scene Timeline (1–10 min)**
   - Paste long English or Hindi scripts and split automatically into editable 1–2 sentence scenes.
   - Smart speaker detection (`Student: ...` / `Professor: ...`) automatically sets up 2-character dialogue scenes.
   - Auto-detects poses (`Explaining`, `Thinking`, `Pointing`, `Happy`, `Angry`, `Shocked`, `Walking`, `Running`) and relevant props.
   - Built-in starter scripts (English Explainer, 2-Character Dialogue, Hindi Story Short).

2. **Built-in AI Voice Generator (TTS)**
   - Uses Web Speech API with automatic `window.Capacitor.Plugins.TextToSpeech` bridge on Android.
   - Hindi (`hi-IN`) & English (`en-US`, `en-IN`, `en-GB`) selector, Speed slider (`0.8x–1.3x`), and Pitch slider.
   - Optional **Custom API Key** slots in Settings for **ElevenLabs** and **OpenAI TTS**.
   - Automatic duration sync estimates scene length and calibrates live during voice playback.

3. **24 Distinct Stickman Characters**
   - Procedural Canvas rig with smooth breathing, natural blinking, lip-sync, and 8 animated poses:
     - **Everyday (6)**: Classic Man, Woman, Kid, Grandpa, Grandma, Athlete
     - **Business (5)**: CEO/Boss, Office Worker, Rich Investor, Support Agent, Shopkeeper
     - **Tech & Study (4)**: Professor, Student, Scientist, Coder/Gamer
     - **Action & Roles (5)**: Police Officer, Doctor, Chef, Superhero, Ninja
     - **Special (4)**: Neon Cyberpunk, Shadow Villain, Ghost, Robot
   - Live miniature Canvas picker grid, 2-character dialogue slots, swap button, and one-click ink/outline color switcher.

4. **Backgrounds, Props, Music & Captions**
   - Presets: **Whiteboard**, **Dark Neon**, **Slate Blackboard**, **Warm Paper**.
   - Smooth camera motion: `Auto Motion`, `Static`, `Zoom In`, `Zoom Out`, `Pan Left`, `Pan Right`.
   - Animated props: `Arrows`, `Charts`, `Lightbulb`, `Speech Bubble`, `Question Mark`.
   - Procedural Web Audio background music (5 royalty-free tracks) + custom MP3/WAV upload + volume slider.
   - Crisp YouTube-style bottom captions with word-by-word karaoke highlight and Hindi Devanagari support.

5. **Auto-Save & Video Export**
   - Auto-saves long projects in **IndexedDB** (with `localStorage` fallback) plus JSON backup export/import.
   - Real-time `MediaRecorder` video export (`720p` free / `1080p` unlocked via `AdHooks`) with live progress bar, ETA, and Cancel button.

6. **Monetization Hooks & Android APK Build**
   - Clean `window.AdHooks` interface (`watchAdToExport1080p`, `watchAdToRemoveWatermark`, `showInterstitial`) in `www/js/services/adHooks.js`.
   - GitHub Actions workflow `.github/workflows/build-apk.yml` using **Node 22** and **Java 21** to build and upload `app-debug.apk`.

## Run Locally

```bash
npm run dev
```
Open `http://localhost:4173`.

Verify file structure and ES module syntax:
```bash
npm run build
```

## Build Android APK

### Option A: GitHub Actions (Recommended)
Push this repository to GitHub (`main` or `master` branch). The workflow in `.github/workflows/build-apk.yml` automatically sets up Node 22, Java 21, Android SDK 35, Capacitor Android, builds `app-debug.apk`, and uploads it under **Actions → Artifacts → StickStudio-Pro-debug-apk**.

### Option B: Local Android Build
```bash
npm install
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```
The APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.
