import { WORLD_THEMES, createPrey, drawPrey } from './preys.js';

export class CardPreviews {
  constructor() {
    this.items = [];
    this.rafId = null;
    this.running = false;
    this.elapsed = 0;
    this.lastTime = 0;
    this._loop = this.loop.bind(this);
  }

  mount(canvases) {
    this.items = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvases.forEach((canvas) => {
      const world = canvas.dataset.preview;
      if (!world || !WORLD_THEMES[world]) return;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(120, Math.round(rect.width || 160));
      const height = Math.max(76, Math.round(rect.height || 92));

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const scale =
        world === 'koi'
          ? 0.56
          : world === 'mouse' || world === 'feather'
            ? 0.62
            : world === 'spider'
              ? 0.64
              : 0.72;
      const prey = createPrey(world, 0, {
        width,
        height,
        safeTop: 0,
        safeBottom: 0,
        safeLeft: 0,
        safeRight: 0,
      }, scale);
      prey.x = width * 0.5;
      prey.y = height * 0.5;
      prey.angle = -0.35;

      this.items.push({ canvas, ctx, world, width, height, scale, prey, dpr });
    });
  }

  start() {
    if (this.running || this.items.length === 0) return;
    this.running = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this._loop);
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  loop(now) {
    if (!this.running) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    for (const item of this.items) {
      this.updateAndDrawItem(item, dt);
    }

    this.rafId = requestAnimationFrame(this._loop);
  }

  updateAndDrawItem(item, dt) {
    const { ctx, world, width, height, scale, prey } = item;
    const theme = WORLD_THEMES[world];
    const t = this.elapsed;

    // Gentle curated Lissajous figure-8 orbit centered slightly above bottom title
    const rx = width * 0.28;
    const ry = height * 0.21;
    const freq =
      world === 'laser'
        ? 1.55
        : world === 'firefly'
          ? 1.2
          : world === 'spider'
            ? 1.3
            : world === 'feather'
              ? 1.0
              : world === 'mouse'
                ? 1.15
                : 0.85;
    const offset =
      world === 'koi'
        ? 0
        : world === 'firefly'
          ? 1.4
          : world === 'mouse'
            ? 2.7
            : world === 'laser'
              ? 4.1
              : world === 'spider'
                ? 5.2
                : 0.8;

    const nx = width * 0.52 + Math.sin(t * freq + offset) * rx;
    const ny = height * 0.43 + Math.sin(t * freq * 2 + offset) * ry * 0.82;
    const dx = nx - prey.x;
    const dy = ny - prey.y;
    const spd = Math.hypot(dx, dy) / dt;

    prey.x = nx;
    prey.y = ny;
    if (spd > 4) {
      prey.angle = Math.atan2(dy, dx);
    }
    prey.speed = spd;
    prey.phase += (2.4 + spd * 0.05) * dt;
    prey.microPhase += dt * 10;
    prey.scale = scale;

    // Update spine / trail smoothly for preview
    if (world === 'koi' && prey.spine.length > 0) {
      const segLen = 7.4 * scale;
      prey.spine[0].x = prey.x;
      prey.spine[0].y = prey.y;
      for (let i = 1; i < prey.spine.length; i++) {
        const prev = prey.spine[i - 1];
        const curr = prey.spine[i];
        const sdx = curr.x - prev.x;
        const sdy = curr.y - prev.y;
        const d = Math.hypot(sdx, sdy) || 0.001;
        const wave = Math.sin(prey.phase * 2.1 - i * 0.58) * (i / prey.spine.length) * 0.9 * scale;
        const px = prev.x + (sdx / d) * segLen + (-sdy / d) * wave;
        const py = prev.y + (sdy / d) * segLen + (sdx / d) * wave;
        const nd = Math.hypot(px - prev.x, py - prev.y) || 0.001;
        curr.x = prev.x + ((px - prev.x) / nd) * segLen;
        curr.y = prev.y + ((py - prev.y) / nd) * segLen;
      }
    } else if ((world === 'mouse' || world === 'feather') && prey.spine.length > 0) {
      const segLen = (world === 'feather' ? 6.0 : 5.0) * scale;
      prey.spine[0].x = prey.x - Math.cos(prey.angle) * 16 * scale;
      prey.spine[0].y = prey.y - Math.sin(prey.angle) * 16 * scale;
      for (let i = 1; i < prey.spine.length; i++) {
        const prev = prey.spine[i - 1];
        const curr = prey.spine[i];
        const sdx = curr.x - prev.x;
        const sdy = curr.y - prev.y;
        const d = Math.hypot(sdx, sdy) || 0.001;
        curr.x = prev.x + (sdx / d) * segLen;
        curr.y = prev.y + (sdy / d) * segLen;
      }
    } else {
      prey.trail.unshift({ x: prey.x, y: prey.y, age: 0 });
      const maxLen = world === 'spider' ? 14 : world === 'laser' ? 14 : 10;
      const maxAge = world === 'spider' ? 0.6 : 0.3;
      for (let i = prey.trail.length - 1; i >= 0; i--) {
        prey.trail[i].age += dt;
        if (i >= maxLen || prey.trail[i].age > maxAge) prey.trail.pop();
      }
    }

    // Draw clean preview background
    const bg = ctx.createRadialGradient(width * 0.5, height * 0.5, 4, width * 0.5, height * 0.5, width * 0.72);
    bg.addColorStop(0, theme.bgBottom);
    bg.addColorStop(1, theme.bgTop);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    if (world === 'koi') {
      // Gentle rhythmic preview water ring
      const ringProgress = (t * 0.45) % 1;
      ctx.save();
      ctx.strokeStyle = theme.accent;
      ctx.globalAlpha = (1 - ringProgress) * 0.24;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.52, 8 + ringProgress * 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    drawPrey(ctx, prey, t);
  }
}
