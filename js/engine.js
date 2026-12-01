import {
  WORLD_THEMES,
  createPrey,
  drawPrey,
  getPreyHitRadius,
  markPreyCaught,
  startlePrey,
  updatePrey,
} from './preys.js?v=1.0.1';
import { soundEngine } from './audio.js?v=1.0.1';

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export class GameEngine {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.callbacks = callbacks;

    this.running = false;
    this.rafId = null;
    this.lastTime = 0;
    this.elapsed = 0;

    this.world = 'koi';
    this.speed = 'normal';
    this.count = 1;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = 1;
    this.scale = 1;
    this.safeInsets = { top: 0, right: 0, bottom: 0, left: 0 };

    this.preys = [];
    this.ripples = [];
    this.particles = [];
    this.ambientElements = [];

    this.stats = {
      catches: 0,
      taps: 0,
      startedAt: 0,
    };

    // Track active touch/pointer IDs to prevent double-counting a single tap
    this.activePointers = new Map();

    this._onResize = this.resize.bind(this);
    this._onPointerDown = this.handlePointerDown.bind(this);
    this._onPointerMove = this.handlePointerMove.bind(this);
    this._onPointerUp = this.handlePointerUp.bind(this);
    this._onTouchBlock = (e) => {
      if (this.running) e.preventDefault();
    };
    this._loop = this.loop.bind(this);
  }

  readSafeInsets() {
    const probe = document.getElementById('safeAreaProbe');
    if (probe) {
      const cs = getComputedStyle(probe);
      this.safeInsets = {
        top: parseFloat(cs.paddingTop) || 0,
        right: parseFloat(cs.paddingRight) || 0,
        bottom: parseFloat(cs.paddingBottom) || 0,
        left: parseFloat(cs.paddingLeft) || 0,
      };
      return;
    }
    this.safeInsets = { top: 0, right: 0, bottom: 0, left: 0 };
  }

  resize() {
    this.readSafeInsets();
    const parent = this.canvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : this.canvas.getBoundingClientRect();
    const width = Math.max(280, Math.ceil(Math.max(rect.width || 0, window.innerWidth || 0)));
    const height = Math.max(
      280,
      Math.ceil(Math.max(rect.height || 0, window.innerHeight || 0, document.documentElement.clientHeight || 0))
    );
    const dpr = Math.min(window.devicePixelRatio || 1, 3);

    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.scale = clamp(Math.min(width, height) / 393, 0.9, 1.32);

    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.buildAmbientElements();
  }

  buildAmbientElements() {
    this.ambientElements = [];
    const s = this.scale;

    if (this.world === 'koi') {
      // 3 calm dark lily pad silhouettes tucked near corners (away from top-left exit!)
      const pads = [
        { x: this.width * 0.88, y: this.height * 0.14, r: 54 * s, rot: 2.3, notch: 0.42 },
        { x: this.width * 0.13, y: this.height * 0.86, r: 62 * s, rot: -0.7, notch: 0.38 },
        { x: this.width * 0.86, y: this.height * 0.82, r: 44 * s, rot: 3.6, notch: 0.46 },
      ];
      this.ambientElements = pads;
    } else if (this.world === 'firefly') {
      // Soft bokeh midnight stars
      const count = 26;
      for (let i = 0; i < count; i++) {
        this.ambientElements.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: (0.9 + Math.random() * 2.1) * s,
          alpha: 0.08 + Math.random() * 0.22,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.4,
        });
      }
    }
  }

  getBounds() {
    return {
      width: this.width,
      height: this.height,
      safeTop: this.safeInsets.top,
      safeRight: this.safeInsets.right,
      safeBottom: this.safeInsets.bottom,
      safeLeft: this.safeInsets.left,
    };
  }

  start({ world, speed, count }) {
    const safeCount = Math.max(1, Math.min(3, Number(count) || 1));
    this.world = world;
    this.speed = speed;
    this.count = safeCount;

    this.resize();

    this.preys = [];
    this.ripples = [];
    this.particles = [];
    this.activePointers.clear();

    const bounds = this.getBounds();
    for (let i = 0; i < safeCount; i++) {
      this.preys.push(createPrey(world, i, bounds, this.scale, safeCount));
    }

    this.stats = {
      catches: 0,
      taps: 0,
      activeSeconds: 0,
    };

    this.running = true;
    this.elapsed = 0;
    this.lastTime = performance.now();

    window.addEventListener('resize', this._onResize);
    window.addEventListener('orientationchange', this._onResize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', this._onResize);
    }

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerup', this._onPointerUp);
    this.canvas.addEventListener('pointercancel', this._onPointerUp);
    this.canvas.addEventListener('touchstart', this._onTouchBlock, { passive: false });
    this.canvas.addEventListener('touchmove', this._onTouchBlock, { passive: false });

    this.rafId = requestAnimationFrame(this._loop);
  }

  stop() {
    if (!this.running) {
      return {
        catches: this.stats.catches,
        taps: this.stats.taps,
        durationSec: 0,
      };
    }

    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('orientationchange', this._onResize);
    if (window.visualViewport) {
      window.visualViewport.removeEventListener('resize', this._onResize);
    }

    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerup', this._onPointerUp);
    this.canvas.removeEventListener('pointercancel', this._onPointerUp);
    this.canvas.removeEventListener('touchstart', this._onTouchBlock);
    this.canvas.removeEventListener('touchmove', this._onTouchBlock);

    const durationSec = Math.max(1, Math.round(this.stats.activeSeconds));
    return {
      catches: this.stats.catches,
      taps: this.stats.taps,
      durationSec,
    };
  }

  clearPointers() {
    this.activePointers.clear();
  }

  handlePointerDown(e) {
    if (!this.running) return;
    e.preventDefault();
    soundEngine.unlock();

    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    this.activePointers.set(e.pointerId, { x, y, lastRipple: performance.now() });
    this.stats.taps += 1;

    this.handlePawImpact(x, y, true);
  }

  handlePointerMove(e) {
    if (!this.running) return;
    const prev = this.activePointers.get(e.pointerId);
    if (!prev) return;

    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const moved = Math.hypot(x - prev.x, y - prev.y);
    if (moved > 12) {
      prev.x = x;
      prev.y = y;

      // Allow catching while paw is swiping across the screen!
      const caught = this.checkPreyHit(x, y);
      const now = performance.now();
      if (!caught && now - prev.lastRipple > 95) {
        prev.lastRipple = now;
        this.spawnTapRipple(x, y, 0.55);
      }
    }
  }

  handlePointerUp(e) {
    this.activePointers.delete(e.pointerId);
  }

  handlePawImpact(x, y, playSound) {
    const caught = this.checkPreyHit(x, y);
    if (!caught) {
      this.spawnTapRipple(x, y, 1.0);
      if (playSound) soundEngine.playTap(this.world);
      // Nearby prey gets startled and dashes away!
      for (const prey of this.preys) {
        startlePrey(prey, x, y, this.speed, (w) => soundEngine.playDart(w));
      }
    }
  }

  checkPreyHit(x, y) {
    let hitAny = false;
    for (const prey of this.preys) {
      if (prey.state === 'caught' || prey.state === 'hidden') continue;
      const dist = Math.hypot(prey.x - x, prey.y - y);
      if (dist <= getPreyHitRadius(prey)) {
        markPreyCaught(prey);
        this.stats.catches += 1;
        this.spawnCatchEffect(prey.x, prey.y);
        soundEngine.playCatch(this.world);
        if (this.callbacks.onCatch) {
          this.callbacks.onCatch(this.stats.catches);
        }
        hitAny = true;
      }
    }
    return hitAny;
  }

  spawnTapRipple(x, y, intensity = 1) {
    if (this.ripples.length >= 24) this.ripples.shift();
    const theme = WORLD_THEMES[this.world];
    const maxR = (this.world === 'koi' ? 88 : 54) * this.scale * intensity;
    this.ripples.push({
      x,
      y,
      r: 8 * this.scale,
      maxR,
      life: 1,
      speed: this.world === 'koi' ? 1.55 : 2.4,
      color: theme.accent,
      lineWidth: (this.world === 'koi' ? 2.2 : 1.6) * this.scale,
      isDouble: this.world === 'koi' && intensity > 0.7,
    });
  }

  spawnCatchEffect(x, y) {
    const theme = WORLD_THEMES[this.world];
    const s = this.scale;

    // Expanding celebratory shockwave rings
    this.ripples.push({
      x,
      y,
      r: 10 * s,
      maxR: 120 * s,
      life: 1,
      speed: 2.0,
      color: theme.accent,
      lineWidth: 3.0 * s,
      isDouble: true,
    });
    this.ripples.push({
      x,
      y,
      r: 4 * s,
      maxR: 72 * s,
      life: 1,
      speed: 2.7,
      color: '#ffffff',
      lineWidth: 2.0 * s,
      isDouble: false,
    });

    // Tactile burst particles (bubbles / stardust / sparks), capped for sustained 60-120fps
    const count = this.world === 'koi' ? 14 : 18;
    while (this.particles.length + count > 96) {
      this.particles.shift();
    }
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = (75 + Math.random() * 175) * s;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: (2.4 + Math.random() * 3.8) * s,
        life: 1,
        decay: 1.5 + Math.random() * 1.1,
        color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? theme.accent : theme.accentSecondary,
        hollow: this.world === 'koi' && i % 2 === 0,
      });
    }
  }

  loop(now) {
    if (!this.running) return;
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    if (document.visibilityState === 'hidden') {
      this.rafId = requestAnimationFrame(this._loop);
      return;
    }
    const dt = clamp(rawDt, 0.001, 0.05);
    this.elapsed += dt;
    this.stats.activeSeconds += dt;

    this.update(dt);
    this.render();

    this.rafId = requestAnimationFrame(this._loop);
  }

  update(dt) {
    const bounds = this.getBounds();

    for (const prey of this.preys) {
      updatePrey(prey, dt, bounds, this.speed, this.scale, (w) => soundEngine.playDart(w), this.preys);
    }

    // Update ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.life -= dt * rp.speed;
      if (rp.life <= 0) {
        this.ripples.splice(i, 1);
      } else {
        const progress = 1 - rp.life;
        // Ease-out radial expansion
        rp.r = rp.maxR * (1 - Math.pow(1 - progress, 2.4));
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt * p.decay;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= Math.pow(0.08, dt);
        p.vy *= Math.pow(0.08, dt);
      }
    }
  }

  render() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const theme = WORLD_THEMES[this.world];

    // Background gradient (OLED-optimized deep contrast)
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.42, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
    bgGrad.addColorStop(0, theme.bgBottom);
    bgGrad.addColorStop(1, theme.bgTop);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // World-specific ambient layer underneath prey
    this.renderBackgroundDetails(ctx, w, h);

    // Draw expanding ripples
    for (const rp of this.ripples) {
      ctx.save();
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = clamp(rp.life * 0.55, 0, 1);
      ctx.lineWidth = rp.lineWidth * (0.5 + rp.life * 0.6);
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();

      if (rp.isDouble && rp.r > 16) {
        ctx.globalAlpha = clamp(rp.life * 0.28, 0, 1);
        ctx.lineWidth = rp.lineWidth * 0.55;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r * 0.64, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw living prey
    for (const prey of this.preys) {
      drawPrey(ctx, prey, this.elapsed);
    }

    // Draw foreground lily pads slightly translucent in Koi world (fish swim gracefully underneath!)
    if (this.world === 'koi') {
      this.renderKoiLilyPads(ctx);
    }

    // Draw catch particles on top
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = clamp(p.life, 0, 1);
      if (p.hollow) {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.6 * this.scale;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.5 + p.life * 0.6), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  renderBackgroundDetails(ctx, w, h) {
    if (this.world === 'koi') {
      // Soft organic underwater light patches (no geometric wireframe rings)
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const cx = w * (0.24 + i * 0.27) + Math.sin(this.elapsed * 0.28 + i * 1.9) * 38;
        const cy = h * (0.28 + (i % 2) * 0.42) + Math.cos(this.elapsed * 0.22 + i * 1.4) * 32;
        const rad = (135 + i * 24) * this.scale;
        const shimmer = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        shimmer.addColorStop(0, 'rgba(64, 184, 224, 0.055)');
        shimmer.addColorStop(0.55, 'rgba(40, 140, 185, 0.022)');
        shimmer.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shimmer;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (this.world === 'firefly') {
      // Soft twinkling ambient night dust
      ctx.save();
      for (const star of this.ambientElements) {
        const twinkle = 0.55 + 0.45 * Math.sin(this.elapsed * star.speed + star.phase);
        ctx.fillStyle = '#c7ddff';
        ctx.globalAlpha = star.alpha * twinkle;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (this.world === 'mouse' || this.world === 'spider') {
      // Subtle matte surface vignette
      ctx.save();
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      vig.addColorStop(0, 'rgba(255, 255, 255, 0.025)');
      vig.addColorStop(1, 'rgba(0, 0, 0, 0.36)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    } else if (this.world === 'feather') {
      // Calm deep midnight-teal center air glow
      ctx.save();
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, 16, w * 0.5, h * 0.5, Math.min(w, h) * 0.65);
      glow.addColorStop(0, 'rgba(62, 232, 213, 0.045)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    } else {
      // Pure OLED high-contrast laser arena with ultra-faint center sheen
      ctx.save();
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, Math.min(w, h) * 0.55);
      glow.addColorStop(0, 'rgba(66, 255, 210, 0.035)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  renderKoiLilyPads(ctx) {
    for (let i = 0; i < this.ambientElements.length; i++) {
      const pad = this.ambientElements[i];
      const bobX = Math.sin(this.elapsed * 0.55 + i * 2) * 3.5;
      const bobY = Math.cos(this.elapsed * 0.45 + i * 1.7) * 3.0;
      const rot = pad.rot + Math.sin(this.elapsed * 0.32 + i) * 0.06;

      ctx.save();
      ctx.translate(pad.x + bobX, pad.y + bobY);
      ctx.rotate(rot);

      // Soft submerged pad shadow
      ctx.fillStyle = 'rgba(0, 4, 10, 0.32)';
      ctx.beginPath();
      ctx.moveTo(4, 7);
      ctx.arc(4, 7, pad.r, pad.notch * 0.5, Math.PI * 2 - pad.notch * 0.5);
      ctx.closePath();
      ctx.fill();

      // Deep emerald-teal translucent lily pad
      const grad = ctx.createRadialGradient(-pad.r * 0.2, -pad.r * 0.2, 4, 0, 0, pad.r);
      grad.addColorStop(0, 'rgba(26, 76, 86, 0.72)');
      grad.addColorStop(1, 'rgba(10, 36, 46, 0.76)');
      ctx.fillStyle = grad;
      ctx.strokeStyle = 'rgba(104, 216, 214, 0.14)';
      ctx.lineWidth = 1.2 * this.scale;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, pad.r, pad.notch * 0.5, Math.PI * 2 - pad.notch * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Delicate leaf veins
      ctx.strokeStyle = 'rgba(130, 224, 218, 0.08)';
      ctx.lineWidth = 1 * this.scale;
      for (let v = 0; v < 6; v++) {
        const va = pad.notch + (v / 5) * (Math.PI * 2 - pad.notch * 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(va) * pad.r * 0.84, Math.sin(va) * pad.r * 0.84);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}
