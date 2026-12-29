// Monetization Placeholders: window.AdHooks
// Replace the mock rewarded ad modal with @capacitor-community/admob calls in production.

const state = {
  unlocked1080p: false,
  watermarkRemoved: false,
};

function showMockRewardedAd(label, durationSec = 4) {
  return new Promise((resolve) => {
    const existing = document.getElementById('ad-mock-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'ad-mock-overlay';
    overlay.className = 'ad-overlay';
    overlay.innerHTML = `
      <div class="ad-card" role="dialog" aria-modal="true" aria-labelledby="ad-title">
        <div class="ad-badge">SPONSORED PREVIEW</div>
        <h3 id="ad-title">${label}</h3>
        <p class="ad-desc">AdHooks placeholder active. Connect AdMob Rewarded Video ID in <code>js/services/adHooks.js</code> for live Android monetization.</p>
        <div class="ad-timer-ring">
          <span id="ad-countdown">${durationSec}</span>
        </div>
        <div class="ad-progress-track">
          <div class="ad-progress-fill" id="ad-progress-fill"></div>
        </div>
        <div class="ad-actions">
          <button type="button" class="btn btn-ghost" id="ad-cancel-btn">Cancel</button>
          <button type="button" class="btn btn-primary" id="ad-claim-btn" disabled>Claim Reward (${durationSec}s)</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const countdownEl = overlay.querySelector('#ad-countdown');
    const fillEl = overlay.querySelector('#ad-progress-fill');
    const claimBtn = overlay.querySelector('#ad-claim-btn');
    const cancelBtn = overlay.querySelector('#ad-cancel-btn');

    let remaining = durationSec;
    const started = performance.now();
    const totalMs = durationSec * 1000;

    const rafTick = () => {
      const elapsed = performance.now() - started;
      const pct = Math.min(100, (elapsed / totalMs) * 100);
      fillEl.style.width = `${pct}%`;
      if (elapsed < totalMs && overlay.isConnected) {
        requestAnimationFrame(rafTick);
      }
    };
    requestAnimationFrame(rafTick);

    const timer = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(timer);
        countdownEl.textContent = '✓';
        claimBtn.disabled = false;
        claimBtn.textContent = 'Claim Reward';
      } else {
        countdownEl.textContent = String(remaining);
        claimBtn.textContent = `Claim Reward (${remaining}s)`;
      }
    }, 1000);

    cancelBtn.addEventListener('click', () => {
      clearInterval(timer);
      overlay.remove();
      resolve(false);
    });

    claimBtn.addEventListener('click', () => {
      clearInterval(timer);
      overlay.remove();
      resolve(true);
    });
  });
}

export function initAdHooks(onChange) {
  const api = {
    is1080pUnlocked() {
      return state.unlocked1080p;
    },
    isWatermarkRemoved() {
      return state.watermarkRemoved;
    },
    async watchAdToExport1080p() {
      if (state.unlocked1080p) return true;
      // Production hook example:
      // if (window.Capacitor?.Plugins?.AdMob) { ... }
      const rewarded = await showMockRewardedAd('Watch Ad to Export 1080p', 4);
      if (rewarded) {
        state.unlocked1080p = true;
        onChange?.({ ...state });
      }
      return rewarded;
    },
    async watchAdToRemoveWatermark() {
      if (state.watermarkRemoved) return true;
      const rewarded = await showMockRewardedAd('Watch Ad to Remove Watermark', 4);
      if (rewarded) {
        state.watermarkRemoved = true;
        onChange?.({ ...state });
      }
      return rewarded;
    },
    async showInterstitial(reason = 'export_complete') {
      console.info('[AdHooks] Interstitial hook triggered:', reason);
      return true;
    },
    resetSessionUnlocks() {
      state.unlocked1080p = false;
      state.watermarkRemoved = false;
      onChange?.({ ...state });
    },
  };

  window.AdHooks = api;
  return api;
}
