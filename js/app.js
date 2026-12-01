import { detectInitialLang, getStrings, saveLang } from './i18n.js';
import { soundEngine } from './audio.js';
import { WORLD_THEMES } from './preys.js';
import { GameEngine } from './engine.js';
import { CardPreviews } from './previews.js';

const PREFS_KEY = 'mewlo_prefs_v1';
const STATS_KEY = 'mewlo_stats_v1';
const BANNER_DISMISSED_KEY = 'mewlo_install_dismissed';
const EXIT_HOLD_MS = 2500;
const RING_CIRCUMFERENCE = 2 * Math.PI * 20; // r = 20

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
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
    this.lang = detectInitialLang();
    this.prefs = loadJson(PREFS_KEY, {
      world: 'koi',
      speed: 'normal',
      count: 1,
      sound: true,
    });
    this.lifetime = loadJson(STATS_KEY, {
      totalCatches: 0,
      sessions: 0,
    });

    this.view = 'home'; // home | play | summary
    this.wakeLock = null;
    this.lastSessionStats = null;

    // Exit hold state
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

    soundEngine.setEnabled(this.prefs.sound);

    this.bindEvents();
    this.applyLanguage();
    this.applyWorldTheme(this.prefs.world);
    this.syncControlsUI();
    this.updateInstallBanner();
    this.updateLifetimeBadge();

    // Mount and start miniature live previews on home cards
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
      root: document.documentElement,
      homeScreen: q('#homeScreen'),
      playScreen: q('#playScreen'),
      gameCanvas: q('#gameCanvas'),
      summaryBackdrop: q('#summaryBackdrop'),
      summarySheet: q('#summarySheet'),

      langToggle: q('#langToggle'),
      lifetimeBadge: q('#lifetimeBadge'),
      installBanner: q('#installBanner'),
      installBannerText: q('#installBannerText'),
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

      // Prominent human exit overlay
      exitZone: q('#exitZone'),
      exitButton: q('#exitButton'),
      exitProgressCircle: q('#exitProgressCircle'),
      exitCallout: q('#exitCallout'),
      exitCalloutTitle: q('#exitCalloutTitle'),
      exitCalloutDesc: q('#exitCalloutDesc'),

      // Session summary
      summaryWorldBadge: q('#summaryWorldBadge'),
      summaryCatchesVal: q('#summaryCatchesVal'),
      summaryDurationVal: q('#summaryDurationVal'),
      summaryTapsVal: q('#summaryTapsVal'),
      playAgainBtn: q('#playAgainBtn'),
      backHomeBtn: q('#backHomeBtn'),
    };
  }

  bindEvents() {
    // Language toggle
    this.dom.langToggle.addEventListener('click', () => {
      this.lang = this.lang === 'nl' ? 'en' : 'nl';
      saveLang(this.lang);
      soundEngine.playUiTick();
      this.applyLanguage();
      this.updateLifetimeBadge();
    });

    // Install banner dismiss
    this.dom.installDismiss.addEventListener('click', () => {
      this.dom.installBanner.hidden = true;
      try {
        localStorage.setItem(BANNER_DISMISSED_KEY, '1');
      } catch {
        // Ignore
      }
    });

    // World selection cards
    this.dom.worldCards.forEach((card) => {
      card.addEventListener('click', () => {
        const world = card.dataset.world;
        if (!world || !WORLD_THEMES[world]) return;
        this.prefs.world = world;
        saveJson(PREFS_KEY, this.prefs);
        soundEngine.playUiTick();
        this.applyWorldTheme(world);
        this.syncControlsUI();
      });
    });

    // Speed segmented control
    this.dom.speedButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.prefs.speed = btn.dataset.speed;
        saveJson(PREFS_KEY, this.prefs);
        soundEngine.playUiTick();
        this.syncControlsUI();
      });
    });

    // Count segmented control
    this.dom.countButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.prefs.count = Number(btn.dataset.count) || 1;
        saveJson(PREFS_KEY, this.prefs);
        soundEngine.playUiTick();
        this.syncControlsUI();
      });
    });

    // Sound switch
    this.dom.soundToggle.addEventListener('change', (e) => {
      this.prefs.sound = Boolean(e.target.checked);
      saveJson(PREFS_KEY, this.prefs);
      soundEngine.setEnabled(this.prefs.sound);
      if (this.prefs.sound) soundEngine.playUiTick();
    });

    // Hero Start CTA
    this.dom.startBtn.addEventListener('click', () => {
      soundEngine.unlock();
      soundEngine.playUiTick();
      this.startPlay();
    });

    // Summary Sheet actions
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

    // Prevent pinch zoom & Safari gesture quirks while playing
    const blockGesture = (e) => {
      if (this.view === 'play') e.preventDefault();
    };
    document.addEventListener('gesturestart', blockGesture, { passive: false });
    document.addEventListener('gesturechange', blockGesture, { passive: false });

    // Re-acquire Wake Lock if tab returns to foreground mid-play
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.view === 'play') {
        this.requestWakeLock();
      }
    });

    // Re-mount card previews cleanly when screen resizes/rotates on home
    let resizeDebounce = null;
    window.addEventListener('resize', () => {
      if (this.view !== 'home') return;
      clearTimeout(resizeDebounce);
      resizeDebounce = setTimeout(() => {
        this.previews.mount(Array.from(this.dom.previewCanvases));
      }, 140);
    });

    // Secret Human Exit hold mechanics
    this.bindExitButton();
  }

  bindExitButton() {
    const btn = this.dom.exitButton;

    // Prevent native long-press callout or scroll on the exit button
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    btn.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });

    btn.addEventListener('pointerdown', (e) => {
      if (this.view !== 'play') return;
      e.preventDefault();
      e.stopPropagation();

      // Only start if not already holding with a finger
      if (this.exitHold.active) return;

      try {
        btn.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure on older browsers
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
      // Cats swipe/scratch wildly; humans hold steady within 28px
      if (drift > 28) {
        this.cancelExitHold(false);
      }
    });

    const onRelease = (e) => {
      if (!this.exitHold.active || e.pointerId !== this.exitHold.pointerId) return;
      const heldMs = performance.now() - this.exitHold.startTime;
      const showReminder = heldMs < 1600;
      this.cancelExitHold(showReminder);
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

    const s = getStrings(this.lang);
    this.dom.exitCalloutTitle.textContent = s.exitIntroTitle;
    this.dom.exitCalloutDesc.textContent = s.exitHolding(remainingSec);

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
      const s = getStrings(this.lang);
      this.dom.exitCalloutTitle.textContent = s.exitIntroTitle;
      this.dom.exitCalloutDesc.textContent = s.exitTapHint;
      this.dom.exitZone.classList.add('is-hint');
      clearTimeout(this.exitHintTimer);
      this.exitHintTimer = setTimeout(() => {
        this.dom.exitZone.classList.remove('is-hint');
      }, 2100);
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

    this.dom.homeScreen.classList.add('is-hidden');
    this.dom.playScreen.classList.add('is-active');
    this.dom.playScreen.setAttribute('aria-hidden', 'false');

    // Reset exit ring & show prominent 4.5s intro banner so user sees exactly how to stop
    this.dom.exitProgressCircle.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
    this.dom.exitProgressCircle.style.strokeDashoffset = `${RING_CIRCUMFERENCE}`;

    const s = getStrings(this.lang);
    this.dom.exitCalloutTitle.textContent = s.exitIntroTitle;
    this.dom.exitCalloutDesc.textContent = s.exitIntroDesc;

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

    this.lastSessionStats = stats;
    this.lifetime.totalCatches += stats.catches;
    this.lifetime.sessions += 1;
    saveJson(STATS_KEY, this.lifetime);
    this.updateLifetimeBadge();

    this.view = 'summary';
    this.openSummary(stats);
  }

  openSummary(stats) {
    const s = getStrings(this.lang);
    const worldMeta = s.worlds[this.prefs.world];

    this.dom.summaryWorldBadge.textContent = worldMeta.name;
    this.dom.summaryCatchesVal.textContent = String(stats.catches);
    this.dom.summaryDurationVal.textContent = s.durationFmt(stats.durationSec);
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
    this.dom.playScreen.classList.remove('is-active');
    this.dom.playScreen.setAttribute('aria-hidden', 'true');
    this.dom.homeScreen.classList.remove('is-hidden');

    requestAnimationFrame(() => {
      this.previews.mount(Array.from(this.dom.previewCanvases));
      this.previews.start();
    });
  }

  applyLanguage() {
    const s = getStrings(this.lang);
    document.documentElement.lang = this.lang;
    this.dom.langToggle.textContent = this.lang === 'nl' ? 'EN' : 'NL';
    this.dom.langToggle.setAttribute(
      'aria-label',
      this.lang === 'nl' ? 'Switch to English' : 'Wissel naar Nederlands'
    );

    const setText = (sel, text) => {
      const el = document.querySelector(sel);
      if (el) el.textContent = text;
    };

    setText('#appSubtitle', s.subtitle);
    setText('#installBannerText', s.installBanner);
    setText('#sectionWorlds', s.sectionWorlds);
    setText('#sectionSettings', s.sectionSettings);

    ['koi', 'firefly', 'mouse', 'laser'].forEach((id) => {
      setText(`[data-world-name="${id}"]`, s.worlds[id].name);
      setText(`[data-world-desc="${id}"]`, s.worlds[id].desc);
      setText(`[data-world-tag="${id}"]`, s.worlds[id].tag);
    });

    setText('#speedLabel', s.speedLabel);
    setText('[data-speed="calm"]', s.speeds.calm);
    setText('[data-speed="normal"]', s.speeds.normal);
    setText('[data-speed="kitten"]', s.speeds.kitten);

    setText('#countLabel', s.countLabel);
    setText('#soundLabel', s.soundLabel);
    setText('#soundHint', s.soundHint);

    setText('#exitDockTitle', s.exitDockTitle);
    setText('#exitDockDesc', s.exitDockDesc);
    setText('#startBtnLabel', s.startButton);

    setText('#summaryTitle', s.summaryTitle);
    setText('#summaryCatchesLabel', s.summaryCatches);
    setText('#summaryDurationLabel', s.summaryDuration);
    setText('#summaryTapsLabel', s.summaryTaps);
    setText('#summaryTreatTip', s.summaryTreatTip);
    setText('#playAgainBtn', s.playAgain);
    setText('#backHomeBtn', s.backHome);

    this.dom.installDismiss.setAttribute('aria-label', s.installDismiss);
  }

  applyWorldTheme(world) {
    const theme = WORLD_THEMES[world] || WORLD_THEMES.koi;
    const style = this.dom.root.style;
    style.setProperty('--accent', theme.accent);
    style.setProperty('--accent-secondary', theme.accentSecondary);
    style.setProperty('--ambient-glow', theme.glowCss);
    style.setProperty('--cta-from', theme.ctaFrom);
    style.setProperty('--cta-to', theme.ctaTo);
  }

  syncControlsUI() {
    this.dom.worldCards.forEach((card) => {
      const selected = card.dataset.world === this.prefs.world;
      card.classList.toggle('is-selected', selected);
      card.setAttribute('aria-pressed', String(selected));
    });

    const speedOrder = ['calm', 'normal', 'kitten'];
    const speedIdx = Math.max(0, speedOrder.indexOf(this.prefs.speed));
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

  updateLifetimeBadge() {
    const total = this.lifetime.totalCatches || 0;
    if (total > 0) {
      const s = getStrings(this.lang);
      this.dom.lifetimeBadge.textContent = s.lifetimeBadge(total);
      this.dom.lifetimeBadge.hidden = false;
    } else {
      this.dom.lifetimeBadge.hidden = true;
    }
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
      // Wake Lock not permitted or unsupported on this iOS build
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
        navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
      });
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new MewloApp();
});
