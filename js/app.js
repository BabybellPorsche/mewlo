import { soundEngine } from './audio.js?v=1.0.1';
import { SPEED_PROFILES, WORLD_THEMES } from './preys.js?v=1.0.1';
import { GameEngine } from './engine.js?v=1.0.1';
import { CardPreviews } from './previews.js?v=1.0.1';

const PREFS_KEY = 'mewlo_prefs_v1';
const BANNER_DISMISSED_KEY = 'mewlo_install_dismissed';
const EXIT_HOLD_MS = 2500;
const RING_CIRCUMFERENCE = 2 * Math.PI * 20;
const SPEED_ORDER = ['calm', 'normal', 'kitten'];

const WORLD_NAMES = {
  koi: 'Koi',
  firefly: 'Firefly',
  mouse: 'Mouse',
  laser: 'Laser',
  spider: 'Spider',
  feather: 'Feather',
};

function sanitizePrefs(raw) {
  const world = raw && WORLD_THEMES[raw.world] ? raw.world : 'koi';
  const speed = raw && SPEED_PROFILES[raw.speed] ? raw.speed : 'normal';
  const parsedCount = Number(raw && raw.count);
  const count = parsedCount === 2 || parsedCount === 3 ? parsedCount : 1;
  const sound = raw && typeof raw.sound === 'boolean' ? raw.sound : true;
  return { world, speed, count, sound };
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return sanitizePrefs(raw ? JSON.parse(raw) : null);
  } catch {
    return sanitizePrefs(null);
  }
}

function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors in private browsing
  }
}

function formatDuration(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m === 0 ? `${s}s` : `${m}m ${String(s).padStart(2, '0')}s`;
}

function isIosSafariNotStandalone() {
  const ua = navigator.userAgent || '';
  const isIos =
    /iP(hone|od|ad)/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone =
    window.navigator.standalone === true ||
    window.matchMedia('(display-mode: standalone)').matches;
  return isIos && !isStandalone;
}

class MewloApp {
  constructor() {
    if (
      window.navigator.standalone === true ||
      window.matchMedia('(display-mode: standalone)').matches
    ) {
      document.documentElement.classList.add('is-standalone');
      // Nudge iOS standalone WebKit compositor on cold launch to clear stale top-edge haze
      window.addEventListener('load', () => {
        const probe = document.createElement('div');
        probe.style.cssText =
          'position:fixed;top:0;left:0;width:100%;height:1px;background:rgba(255,255,255,0.01);z-index:2147483647;pointer-events:none;';
        document.body.appendChild(probe);
        void probe.offsetWidth;
        setTimeout(() => probe.remove(), 250);
      });
    }

    this.prefs = loadPrefs();
    this.view = 'home'; // home | play | summary
    this.wakeLock = null;
    this.swReg = null;

    this.exitHold = {
      active: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      startTime: 0,
      rafId: null,
    };
    this.exitIntroTimer = null;
    this.exitHintTimer = null;

    this.cacheDom();
    this.engine = new GameEngine(this.dom.gameCanvas);
    this.previews = new CardPreviews();
    this.previews.setConfig({ count: this.prefs.count, speed: this.prefs.speed });

    soundEngine.setEnabled(this.prefs.sound);

    this.bindEvents();
    this.syncControlsUI();
    this.updateInstallBanner();
    this.setChromeColor('#000000');

    requestAnimationFrame(() => {
      this.previews.mount(Array.from(this.dom.previewCanvases));
      this.previews.start();
    });

    this.registerServiceWorker();
  }

  cacheDom() {
    const q = (sel) => document.querySelector(sel);
    const qa = (sel) => document.querySelectorAll(sel);

    this.dom = {
      themeColorMeta: q('#themeColorMeta'),
      statusBarAnchor: q('#statusBarAnchor'),
      homeScreen: q('#homeScreen'),
      playScreen: q('#playScreen'),
      gameCanvas: q('#gameCanvas'),
      summaryBackdrop: q('#summaryBackdrop'),

      installBanner: q('#installBanner'),
      installDismiss: q('#installDismiss'),

      worldCards: qa('.world-card'),
      previewCanvases: qa('canvas[data-preview]'),

      speedControl: q('#speedControl'),
      speedThumb: q('#speedThumb'),
      speedButtons: qa('#speedControl .seg-btn'),

      countControl: q('#countControl'),
      countThumb: q('#countThumb'),
      countButtons: qa('#countControl .seg-btn'),

      soundToggle: q('#soundToggle'),
      startBtn: q('#startBtn'),

      exitZone: q('#exitZone'),
      exitButton: q('#exitButton'),
      exitProgressCircle: q('#exitProgressCircle'),
      exitCalloutText: q('#exitCalloutText'),

      summaryTitle: q('#summaryTitle'),
      summaryCatchesVal: q('#summaryCatchesVal'),
      summaryDurationVal: q('#summaryDurationVal'),
      summaryTapsVal: q('#summaryTapsVal'),
      playAgainBtn: q('#playAgainBtn'),
      backHomeBtn: q('#backHomeBtn'),
    };
  }

  setChromeColor(hex) {
    document.documentElement.style.backgroundColor = hex;
    document.body.style.backgroundColor = hex;
    if (this.dom.statusBarAnchor) {
      this.dom.statusBarAnchor.style.backgroundColor = hex;
    }
    if (this.dom.themeColorMeta) {
      this.dom.themeColorMeta.setAttribute('content', hex);
    }
  }

  bindSegmentedControl(container, buttons, onSelectIndex) {
    let lastPointerTime = 0;

    container.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      e.preventDefault();
      lastPointerTime = performance.now();

      const btn = e.target.closest('.seg-btn');
      let idx = btn ? Array.from(buttons).indexOf(btn) : -1;
      if (idx < 0) {
        const rect = container.getBoundingClientRect();
        if (rect.width > 0) {
          idx = Math.min(buttons.length - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * buttons.length)));
        }
      }
      if (idx >= 0) onSelectIndex(idx);
    });

    // Keyboard / assistive technology click handler
    container.addEventListener('click', (e) => {
      if (performance.now() - lastPointerTime < 450) return;
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      const idx = Array.from(buttons).indexOf(btn);
      if (idx >= 0) onSelectIndex(idx);
    });
  }

  bindEvents() {
    this.dom.installDismiss.addEventListener('click', () => {
      this.dom.installBanner.hidden = true;
      try {
        localStorage.setItem(BANNER_DISMISSED_KEY, '1');
      } catch {
        // Ignore
      }
      requestAnimationFrame(() => {
        if (this.view === 'home') {
          this.previews.mount(Array.from(this.dom.previewCanvases));
        }
      });
    });

    // Prey card selection (instant touch + keyboard accessible)
    this.dom.worldCards.forEach((card) => {
      let lastDown = 0;
      const selectCard = () => {
        const world = card.dataset.world;
        if (!world || !WORLD_THEMES[world]) return;
        if (this.prefs.world === world) return;
        this.prefs.world = world;
        savePrefs(this.prefs);
        soundEngine.playUiTick();
        this.syncControlsUI();
      };

      card.addEventListener('pointerup', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        lastDown = performance.now();
        selectCard();
      });

      card.addEventListener('click', () => {
        if (performance.now() - lastDown < 450) return;
        selectCard();
      });
    });

    // Speed segmented control (0ms response across entire track)
    this.bindSegmentedControl(this.dom.speedControl, this.dom.speedButtons, (idx) => {
      const nextSpeed = SPEED_ORDER[idx] || 'normal';
      if (this.prefs.speed === nextSpeed) return;
      this.prefs.speed = nextSpeed;
      savePrefs(this.prefs);
      this.previews.setConfig({ count: this.prefs.count, speed: this.prefs.speed });
      soundEngine.playUiTick();
      this.syncControlsUI();
    });

    // Prey count segmented control (0ms response across entire track + live preview update)
    this.bindSegmentedControl(this.dom.countControl, this.dom.countButtons, (idx) => {
      const nextCount = idx + 1;
      if (this.prefs.count === nextCount) return;
      this.prefs.count = nextCount;
      savePrefs(this.prefs);
      this.previews.setConfig({ count: this.prefs.count, speed: this.prefs.speed });
      soundEngine.playUiTick();
      this.syncControlsUI();
    });

    this.dom.soundToggle.addEventListener('change', (e) => {
      this.prefs.sound = Boolean(e.target.checked);
      savePrefs(this.prefs);
      soundEngine.setEnabled(this.prefs.sound);
      if (this.prefs.sound) soundEngine.playUiTick();
    });

    this.dom.startBtn.addEventListener('click', () => {
      soundEngine.unlock();
      soundEngine.playUiTick();
      this.startPlay();
    });

    this.dom.playAgainBtn.addEventListener('click', () => {
      soundEngine.unlock();
      soundEngine.playUiTick();
      this.closeSummary();
      this.startPlay();
    });

    this.dom.backHomeBtn.addEventListener('click', () => {
      soundEngine.playUiTick();
      this.closeSummary();
      this.showHome();
    });

    const blockGesture = (e) => {
      if (this.view === 'play') e.preventDefault();
    };
    document.addEventListener('gesturestart', blockGesture, { passive: false });
    document.addEventListener('gesturechange', blockGesture, { passive: false });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        if (this.swReg) this.swReg.update().catch(() => {});
        if (this.view === 'play') {
          this.requestWakeLock();
          soundEngine.unlock();
        }
      } else {
        this.engine.clearPointers();
        if (this.exitHold.active) this.cancelExitHold(false);
      }
    });

    window.addEventListener('blur', () => {
      this.engine.clearPointers();
      if (this.exitHold.active) this.cancelExitHold(false);
    });

    let resizeDebounce = null;
    window.addEventListener('resize', () => {
      if (this.view !== 'home') return;
      clearTimeout(resizeDebounce);
      resizeDebounce = setTimeout(() => {
        this.previews.mount(Array.from(this.dom.previewCanvases));
      }, 120);
    });

    this.bindExitButton();
  }

  bindExitButton() {
    const btn = this.dom.exitButton;

    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    btn.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });

    btn.addEventListener('pointerdown', (e) => {
      if (this.view !== 'play') return;
      e.preventDefault();
      e.stopPropagation();

      if (this.exitHold.active) return;

      try {
        btn.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }

      clearTimeout(this.exitIntroTimer);
      clearTimeout(this.exitHintTimer);

      this.exitHold.active = true;
      this.exitHold.pointerId = e.pointerId;
      this.exitHold.startX = e.clientX;
      this.exitHold.startY = e.clientY;
      this.exitHold.startTime = performance.now();

      this.dom.exitZone.classList.remove('is-intro', 'is-hint');
      this.dom.exitZone.classList.add('is-holding');
      this.updateExitProgressLoop();
    });

    btn.addEventListener('pointermove', (e) => {
      if (!this.exitHold.active || e.pointerId !== this.exitHold.pointerId) return;
      const drift = Math.hypot(
        e.clientX - this.exitHold.startX,
        e.clientY - this.exitHold.startY
      );
      if (drift > 28) {
        this.cancelExitHold(false);
      }
    });

    const onRelease = (e) => {
      if (!this.exitHold.active || e.pointerId !== this.exitHold.pointerId) return;
      const heldMs = performance.now() - this.exitHold.startTime;
      this.cancelExitHold(heldMs < 1600);
    };

    btn.addEventListener('pointerup', onRelease);
    btn.addEventListener('pointercancel', onRelease);
  }

  updateExitProgressLoop() {
    if (!this.exitHold.active) return;

    const elapsed = performance.now() - this.exitHold.startTime;
    const progress = Math.min(1, elapsed / EXIT_HOLD_MS);
    const remainingSec = Math.max(0.1, (EXIT_HOLD_MS - elapsed) / 1000).toFixed(1);

    const offset = RING_CIRCUMFERENCE * (1 - progress);
    this.dom.exitProgressCircle.style.strokeDashoffset = `${offset}`;
    this.dom.exitCalloutText.textContent = `Hold… ${remainingSec}s`;

    if (progress >= 1) {
      this.completeExitHold();
      return;
    }

    this.exitHold.rafId = requestAnimationFrame(() => this.updateExitProgressLoop());
  }

  cancelExitHold(showReminder) {
    if (this.exitHold.rafId) {
      cancelAnimationFrame(this.exitHold.rafId);
      this.exitHold.rafId = null;
    }
    this.exitHold.active = false;
    this.exitHold.pointerId = null;

    this.dom.exitZone.classList.remove('is-holding');
    this.dom.exitProgressCircle.style.strokeDashoffset = `${RING_CIRCUMFERENCE}`;

    if (showReminder && this.view === 'play') {
      this.dom.exitCalloutText.textContent = 'Hold 2.5s to exit';
      this.dom.exitZone.classList.add('is-hint');
      clearTimeout(this.exitHintTimer);
      this.exitHintTimer = setTimeout(() => {
        this.dom.exitZone.classList.remove('is-hint');
      }, 2000);
    }
  }

  completeExitHold() {
    if (this.exitHold.rafId) {
      cancelAnimationFrame(this.exitHold.rafId);
      this.exitHold.rafId = null;
    }
    this.exitHold.active = false;
    this.exitHold.pointerId = null;

    this.dom.exitZone.classList.remove('is-holding', 'is-intro', 'is-hint');
    this.dom.exitProgressCircle.style.strokeDashoffset = `${RING_CIRCUMFERENCE}`;

    soundEngine.playExitDone();
    this.finishPlay();
  }

  startPlay() {
    this.view = 'play';
    this.previews.stop();

    const theme = WORLD_THEMES[this.prefs.world] || WORLD_THEMES.koi;
    document.body.classList.add('is-playing');
    this.setChromeColor(theme.bgTop);
    this.dom.playScreen.style.backgroundColor = theme.bgTop;

    this.dom.homeScreen.classList.add('is-hidden');
    this.dom.playScreen.classList.add('is-active');
    this.dom.playScreen.setAttribute('aria-hidden', 'false');

    this.dom.exitProgressCircle.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
    this.dom.exitProgressCircle.style.strokeDashoffset = `${RING_CIRCUMFERENCE}`;
    this.dom.exitCalloutText.textContent = 'Hold 2.5s to exit';

    this.dom.exitZone.classList.remove('is-holding', 'is-hint');
    this.dom.exitZone.classList.add('is-intro');

    clearTimeout(this.exitIntroTimer);
    this.exitIntroTimer = setTimeout(() => {
      if (!this.exitHold.active) {
        this.dom.exitZone.classList.remove('is-intro');
      }
    }, 4500);

    this.engine.start({
      world: this.prefs.world,
      speed: this.prefs.speed,
      count: this.prefs.count,
    });

    this.requestWakeLock();
  }

  finishPlay() {
    const stats = this.engine.stop();
    this.releaseWakeLock();

    this.view = 'summary';
    this.openSummary(stats);
  }

  openSummary(stats) {
    this.dom.summaryTitle.textContent = WORLD_NAMES[this.prefs.world] || 'Mewlo';
    this.dom.summaryCatchesVal.textContent = String(stats.catches);
    this.dom.summaryDurationVal.textContent = formatDuration(stats.durationSec);
    this.dom.summaryTapsVal.textContent = String(stats.taps);

    this.dom.summaryBackdrop.classList.add('is-visible');
    this.dom.summaryBackdrop.setAttribute('aria-hidden', 'false');
  }

  closeSummary() {
    this.dom.summaryBackdrop.classList.remove('is-visible');
    this.dom.summaryBackdrop.setAttribute('aria-hidden', 'true');
  }

  showHome() {
    this.view = 'home';
    document.body.classList.remove('is-playing');
    this.setChromeColor('#000000');
    this.dom.playScreen.classList.remove('is-active');
    this.dom.playScreen.setAttribute('aria-hidden', 'true');
    this.dom.homeScreen.classList.remove('is-hidden');

    requestAnimationFrame(() => {
      this.previews.setConfig({ count: this.prefs.count, speed: this.prefs.speed });
      this.previews.mount(Array.from(this.dom.previewCanvases));
      this.previews.start();
    });
  }

  syncControlsUI() {
    this.dom.worldCards.forEach((card) => {
      const selected = card.dataset.world === this.prefs.world;
      card.classList.toggle('is-selected', selected);
      card.setAttribute('aria-checked', String(selected));
    });

    const speedIdx = Math.max(0, SPEED_ORDER.indexOf(this.prefs.speed));
    this.dom.speedThumb.style.transform = `translateX(${speedIdx * 100}%)`;
    this.dom.speedButtons.forEach((btn, i) => {
      const active = i === speedIdx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const countIdx = Math.max(0, Math.min(2, this.prefs.count - 1));
    this.dom.countThumb.style.transform = `translateX(${countIdx * 100}%)`;
    this.dom.countButtons.forEach((btn, i) => {
      const active = i === countIdx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    this.dom.soundToggle.checked = Boolean(this.prefs.sound);
  }

  updateInstallBanner() {
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(BANNER_DISMISSED_KEY) === '1';
    } catch {
      dismissed = false;
    }
    this.dom.installBanner.hidden = dismissed || !isIosSafariNotStandalone();
  }

  async requestWakeLock() {
    if (!('wakeLock' in navigator)) return;
    try {
      if (this.wakeLock) return;
      this.wakeLock = await navigator.wakeLock.request('screen');
      this.wakeLock.addEventListener('release', () => {
        this.wakeLock = null;
      });
    } catch {
      // Ignore if unsupported
    }
  }

  releaseWakeLock() {
    if (this.wakeLock) {
      this.wakeLock.release().catch(() => {});
      this.wakeLock = null;
    }
  }

  registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('./sw.js?v=1.0.1', { scope: './' })
          .then((reg) => {
            this.swReg = reg;
            reg.update().catch(() => {});
          })
          .catch(() => {});
      });
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new MewloApp();
});
