export const WORLD_THEMES = {
  koi: {
    id: 'koi',
    accent: '#38d9ff',
    accentSecondary: '#ffd166',
    bgTop: '#030c17',
    bgBottom: '#061a2d',
    glowCss: 'rgba(56, 217, 255, 0.24)',
    ctaFrom: '#29b6f6',
    ctaTo: '#0288d1',
  },
  firefly: {
    id: 'firefly',
    accent: '#ffe05d',
    accentSecondary: '#66f0c2',
    bgTop: '#040610',
    bgBottom: '#0a1126',
    glowCss: 'rgba(255, 224, 93, 0.22)',
    ctaFrom: '#f7c948',
    ctaTo: '#e0911b',
  },
  mouse: {
    id: 'mouse',
    accent: '#f0b86e',
    accentSecondary: '#cbd5e1',
    bgTop: '#0b0d13',
    bgBottom: '#151923',
    glowCss: 'rgba(240, 184, 110, 0.2)',
    ctaFrom: '#e8a85a',
    ctaTo: '#c87d2e',
  },
  laser: {
    id: 'laser',
    accent: '#42ffd2',
    accentSecondary: '#38bdf8',
    bgTop: '#020409',
    bgBottom: '#070d17',
    glowCss: 'rgba(66, 255, 210, 0.22)',
    ctaFrom: '#2ce6ba',
    ctaTo: '#0fa88b',
  },
  spider: {
    id: 'spider',
    accent: '#f4d35e',
    accentSecondary: '#cbd5e1',
    bgTop: '#09080e',
    bgBottom: '#14121f',
    glowCss: 'rgba(244, 211, 94, 0.18)',
    ctaFrom: '#f4d35e',
    ctaTo: '#c89b2b',
  },
  feather: {
    id: 'feather',
    accent: '#3ee8d5',
    accentSecondary: '#ffd166',
    bgTop: '#040b0e',
    bgBottom: '#0b1b21',
    glowCss: 'rgba(62, 232, 213, 0.22)',
    ctaFrom: '#3ee8d5',
    ctaTo: '#149f96',
  },
};

export const SPEED_PROFILES = {
  calm: { speedMult: 0.68, pauseMult: 1.35, dartChance: 0.22 },
  normal: { speedMult: 1.0, pauseMult: 1.0, dartChance: 0.36 },
  kitten: { speedMult: 1.42, pauseMult: 0.62, dartChance: 0.55 },
};

const KOI_PALETTES = [
  {
    bodyLight: '#fff8ec',
    bodyMid: '#f2e6d0',
    spots: ['#ffb703', '#fb8500', '#ffd166'],
    fin: 'rgba(255, 232, 186, 0.52)',
    glow: 'rgba(255, 200, 90, 0.28)',
  },
  {
    bodyLight: '#eefcff',
    bodyMid: '#9ae7ff',
    spots: ['#00b4d8', '#ffd166', '#48cae4'],
    fin: 'rgba(144, 224, 239, 0.55)',
    glow: 'rgba(72, 202, 228, 0.32)',
  },
  {
    bodyLight: '#fffde7',
    bodyMid: '#ffe066',
    spots: ['#ffffff', '#38bdf8', '#f59e0b'],
    fin: 'rgba(255, 240, 170, 0.52)',
    glow: 'rgba(255, 224, 102, 0.28)',
  },
];

const FIREFLY_PALETTES = [
  { core: '#ffffff', inner: '#fff07c', outer: 'rgba(255, 214, 64, 0.45)', halo: 'rgba(255, 205, 50, 0)' },
  { core: '#ffffff', inner: '#72f2ff', outer: 'rgba(72, 219, 255, 0.45)', halo: 'rgba(56, 189, 248, 0)' },
  { core: '#ffffff', inner: '#b8ff6b', outer: 'rgba(154, 255, 92, 0.44)', halo: 'rgba(120, 255, 90, 0)' },
];

const LASER_PALETTES = [
  { core: '#ffffff', mid: '#5effdb', outer: 'rgba(40, 255, 200, 0.55)', trail: 'rgba(66, 255, 210,' },
  { core: '#ffffff', mid: '#56d4ff', outer: 'rgba(56, 198, 255, 0.55)', trail: 'rgba(56, 198, 255,' },
  { core: '#ffffff', mid: '#ffe45e', outer: 'rgba(255, 224, 94, 0.55)', trail: 'rgba(255, 224, 94,' },
];

const FEATHER_PALETTES = [
  { main: '#3ee8d5', tip: '#ffe066', shaft: '#f8fafc', glow: 'rgba(62, 232, 213, 0.26)' },
  { main: '#ffd166', tip: '#56d4ff', shaft: '#fffdf5', glow: 'rgba(255, 209, 102, 0.26)' },
  { main: '#60c8ff', tip: '#b8ff6b', shaft: '#f8fafc', glow: 'rgba(96, 200, 255, 0.26)' },
];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function lerpAngle(current, target, t) {
  const diff = wrapAngle(target - current);
  return current + diff * clamp(t, 0, 1);
}

export function createPrey(world, index, bounds, scale) {
  const margin = 64 * scale;
  const x = randRange(margin, Math.max(margin + 10, bounds.width - margin));
  const y = randRange(
    Math.max(margin, bounds.safeTop + 72),
    Math.max(margin + 90, bounds.height - margin)
  );
  const angle = randRange(0, Math.PI * 2);

  const prey = {
    world,
    index,
    x,
    y,
    vx: 0,
    vy: 0,
    angle,
    targetAngle: angle,
    speed: 0,
    state: 'cruise', // cruise | pause | dart | peek | hidden | caught
    stateTimer: randRange(1.4, 3.2),
    phase: randRange(0, Math.PI * 2),
    microPhase: randRange(0, Math.PI * 2),
    wanderSeed: randRange(0, 100),
    scale,
    alpha: 1,
    caughtTimer: 0,
    respawnTimer: 0,
    peekEdge: null,
    // Articulated spine / trail
    spine: [],
    trail: [],
    // Cosmetic per-instance traits
    palette:
      world === 'koi'
        ? KOI_PALETTES[index % KOI_PALETTES.length]
        : world === 'firefly'
          ? FIREFLY_PALETTES[index % FIREFLY_PALETTES.length]
          : world === 'laser'
            ? LASER_PALETTES[index % LASER_PALETTES.length]
            : world === 'feather'
              ? FEATHER_PALETTES[index % FEATHER_PALETTES.length]
              : null,
    spotSeed: randRange(0.2, 0.8),
  };

  initBodyNodes(prey);
  return prey;
}

function initBodyNodes(prey) {
  if (prey.world === 'koi') {
    const segCount = 11;
    const segLen = 7.4 * prey.scale;
    prey.spine = [];
    for (let i = 0; i < segCount; i++) {
      prey.spine.push({
        x: prey.x - Math.cos(prey.angle) * i * segLen,
        y: prey.y - Math.sin(prey.angle) * i * segLen,
      });
    }
  } else if (prey.world === 'mouse') {
    const tailCount = 12;
    const segLen = 5.2 * prey.scale;
    prey.spine = [];
    for (let i = 0; i < tailCount; i++) {
      prey.spine.push({
        x: prey.x - Math.cos(prey.angle) * (16 * prey.scale + i * segLen),
        y: prey.y - Math.sin(prey.angle) * (16 * prey.scale + i * segLen),
      });
    }
  } else if (prey.world === 'feather') {
    const cordCount = 14;
    const segLen = 6.5 * prey.scale;
    prey.spine = [];
    for (let i = 0; i < cordCount; i++) {
      prey.spine.push({
        x: prey.x - Math.cos(prey.angle) * (14 * prey.scale + i * segLen),
        y: prey.y - Math.sin(prey.angle) * (14 * prey.scale + i * segLen),
      });
    }
  } else if (prey.world === 'firefly' || prey.world === 'laser' || prey.world === 'spider') {
    prey.trail = [];
  }
}

export function getPreyHitRadius(prey) {
  // Generous paw-pad hit radius (capacitive cat paw touches slightly offset)
  const base =
    prey.world === 'koi'
      ? 46
      : prey.world === 'mouse' || prey.world === 'feather'
        ? 44
        : prey.world === 'spider'
          ? 42
          : prey.world === 'firefly'
            ? 38
            : 36;
  return Math.max(38, base * prey.scale);
}

export function startlePrey(prey, tapX, tapY, speedKey, onDart) {
  if (prey.state === 'caught' || prey.state === 'hidden') return;
  const dx = prey.x - tapX;
  const dy = prey.y - tapY;
  const dist = Math.hypot(dx, dy);
  const startleRange = (prey.world === 'koi' ? 195 : 165) * prey.scale;

  if (dist < startleRange && dist > 1) {
    const awayAngle = Math.atan2(dy, dx) + randRange(-0.45, 0.45);
    prey.targetAngle = awayAngle;
    prey.angle = lerpAngle(prey.angle, awayAngle, 0.45);
    prey.state = 'dart';
    prey.stateTimer = randRange(0.55, 1.05);
    if (onDart) onDart(prey.world);
  }
}

export function markPreyCaught(prey) {
  prey.state = 'caught';
  prey.caughtTimer = 0.34;
  prey.speed = 0;
  prey.vx = 0;
  prey.vy = 0;
}

function respawnAtEdge(prey, bounds) {
  const edge = Math.floor(Math.random() * 4);
  const pad = 42 * prey.scale;
  const safeTopEdge = Math.max(bounds.safeTop + 96, bounds.height * 0.22);

  if (edge === 0) {
    // Left edge (avoid top-left exit corner)
    prey.x = -pad;
    prey.y = randRange(safeTopEdge, bounds.height - 64);
    prey.angle = randRange(-0.45, 0.45);
  } else if (edge === 1) {
    // Right edge
    prey.x = bounds.width + pad;
    prey.y = randRange(bounds.safeTop + 48, bounds.height - 64);
    prey.angle = Math.PI + randRange(-0.45, 0.45);
  } else if (edge === 2) {
    // Bottom edge
    prey.x = randRange(60, bounds.width - 60);
    prey.y = bounds.height + pad;
    prey.angle = -Math.PI / 2 + randRange(-0.5, 0.5);
  } else {
    // Top edge (right half only, away from exit button)
    prey.x = randRange(Math.max(120, bounds.width * 0.35), bounds.width - 56);
    prey.y = -pad;
    prey.angle = Math.PI / 2 + randRange(-0.45, 0.45);
  }

  prey.targetAngle = prey.angle;
  prey.state = 'cruise';
  prey.stateTimer = randRange(1.4, 2.6);
  prey.alpha = 1;
  initBodyNodes(prey);
}

export function updatePrey(prey, dt, bounds, speedKey, scale, onDart) {
  prey.scale = scale;
  const profile = SPEED_PROFILES[speedKey] || SPEED_PROFILES.normal;
  const speedScale = Math.min(bounds.width, bounds.height) / 393;
  const baseUnit = clamp(speedScale, 0.88, 1.25) * profile.speedMult;

  if (prey.state === 'caught') {
    prey.caughtTimer -= dt;
    prey.alpha = clamp(prey.caughtTimer / 0.34, 0, 1);
    if (prey.caughtTimer <= 0) {
      prey.state = 'hidden';
      prey.respawnTimer = randRange(0.55, 1.05);
      prey.alpha = 0;
      prey.trail = [];
    }
    return;
  }

  if (prey.state === 'hidden') {
    prey.respawnTimer -= dt;
    if (prey.respawnTimer <= 0) {
      respawnAtEdge(prey, bounds);
    }
    return;
  }

  prey.stateTimer -= dt;
  prey.microPhase += dt * (prey.state === 'pause' ? 14 : 9);

  // Choose next natural behavior when current phase finishes
  if (prey.stateTimer <= 0) {
    const r = Math.random();
    if (prey.state === 'pause') {
      // Coming out of a suspenseful pause: often explode into a dart!
      if (r < 0.62) {
        prey.state = 'dart';
        prey.stateTimer = randRange(0.55, 1.25);
        prey.targetAngle = prey.angle + randRange(-1.4, 1.4);
        if (onDart) onDart(prey.world);
      } else {
        prey.state = 'cruise';
        prey.stateTimer = randRange(1.6, 3.2);
        prey.targetAngle = prey.angle + randRange(-1.0, 1.0);
      }
    } else if (prey.state === 'dart') {
      if (r < 0.52) {
        prey.state = 'pause';
        prey.stateTimer = randRange(0.65, 1.9) * profile.pauseMult;
      } else {
        prey.state = 'cruise';
        prey.stateTimer = randRange(1.5, 3.0);
      }
    } else {
      // From cruise -> pause, dart, or edge-peek
      if (r < 0.44) {
        prey.state = 'pause';
        prey.stateTimer = randRange(0.75, 2.2) * profile.pauseMult;
      } else if (r < 0.44 + profile.dartChance) {
        prey.state = 'dart';
        prey.stateTimer = randRange(0.5, 1.15);
        prey.targetAngle = prey.angle + randRange(-1.3, 1.3);
        if (onDart) onDart(prey.world);
      } else {
        prey.state = 'cruise';
        prey.stateTimer = randRange(1.6, 3.2);
        prey.targetAngle = prey.angle + randRange(-1.1, 1.1);
      }
    }
  }

  // Species-specific cruising and darting speeds
  let desiredSpeed = 0;
  let turnRate = 4.2;

  if (prey.world === 'koi') {
    desiredSpeed =
      prey.state === 'pause'
        ? 18 * baseUnit // Koi glides very slowly when resting
        : prey.state === 'dart'
          ? 275 * baseUnit
          : 112 * baseUnit;
    turnRate = prey.state === 'dart' ? 6.5 : 2.8;
  } else if (prey.world === 'firefly') {
    desiredSpeed =
      prey.state === 'pause'
        ? 4 * baseUnit
        : prey.state === 'dart'
          ? 320 * baseUnit
          : 138 * baseUnit;
    turnRate = prey.state === 'dart' ? 9.5 : 5.4;
  } else if (prey.world === 'mouse') {
    desiredSpeed =
      prey.state === 'pause'
        ? 0
        : prey.state === 'dart'
          ? 345 * baseUnit
          : 150 * baseUnit;
    turnRate = prey.state === 'dart' ? 8.2 : 4.8;
  } else if (prey.world === 'spider') {
    desiredSpeed =
      prey.state === 'pause'
        ? 0
        : prey.state === 'dart'
          ? 330 * baseUnit
          : 132 * baseUnit;
    turnRate = prey.state === 'dart' ? 10.2 : 6.4;
  } else if (prey.world === 'feather') {
    desiredSpeed =
      prey.state === 'pause'
        ? 14 * baseUnit
        : prey.state === 'dart'
          ? 315 * baseUnit
          : 142 * baseUnit;
    turnRate = prey.state === 'dart' ? 7.2 : 3.8;
  } else {
    // Laser dot: snappy, playful, organic laser-pointer curves
    desiredSpeed =
      prey.state === 'pause'
        ? 0
        : prey.state === 'dart'
          ? 410 * baseUnit
          : 195 * baseUnit;
    turnRate = prey.state === 'dart' ? 11.5 : 6.2;
  }

  // Smooth organic wander steering
  prey.wanderSeed += dt * (prey.world === 'firefly' ? 3.2 : 1.7);
  if (prey.state !== 'pause') {
    const wanderAmp =
      prey.world === 'firefly'
        ? 2.8
        : prey.world === 'laser'
          ? 2.5
          : prey.world === 'mouse'
            ? 1.5
            : 1.25;
    prey.targetAngle += Math.sin(prey.wanderSeed * 1.9) * Math.cos(prey.wanderSeed * 0.7) * wanderAmp * dt;
  }

  // Soft boundary steering (keeps prey gracefully inside screen)
  const padX = Math.max(46 * scale, bounds.safeLeft + 34, bounds.safeRight + 34);
  const padTop = Math.max(48 * scale, bounds.safeTop + 34);
  const padBottom = Math.max(54 * scale, bounds.safeBottom + 36);

  let steerX = 0;
  let steerY = 0;
  const wallZone = 76 * scale;

  if (prey.x < padX + wallZone) steerX += (padX + wallZone - prey.x) / wallZone;
  if (prey.x > bounds.width - padX - wallZone) steerX -= (prey.x - (bounds.width - padX - wallZone)) / wallZone;
  if (prey.y < padTop + wallZone) steerY += (padTop + wallZone - prey.y) / wallZone;
  if (prey.y > bounds.height - padBottom - wallZone) steerY -= (prey.y - (bounds.height - padBottom - wallZone)) / wallZone;

  // Gently steer away from the top-left human exit button so cats rarely paw there
  const exitCenterX = Math.max(bounds.safeLeft, 14) + 28;
  const exitCenterY = Math.max(bounds.safeTop, 14) + 50;
  const exDx = prey.x - exitCenterX;
  const exDy = prey.y - exitCenterY;
  const exDist = Math.hypot(exDx, exDy);
  const exitKeepout = 108 * scale;
  if (exDist < exitKeepout && exDist > 0.1) {
    const push = ((exitKeepout - exDist) / exitKeepout) * 2.2;
    steerX += (exDx / exDist) * push;
    steerY += (exDy / exDist) * push;
  }

  if (Math.abs(steerX) > 0.01 || Math.abs(steerY) > 0.01) {
    const wallAngle = Math.atan2(steerY, steerX);
    const weight = clamp(Math.hypot(steerX, steerY) * 3.8 * dt, 0, 0.85);
    prey.targetAngle = lerpAngle(prey.targetAngle, wallAngle, weight);
  }

  // Smooth speed & angle integration
  const accel = prey.state === 'dart' ? 9.5 : 5.5;
  prey.speed += (desiredSpeed - prey.speed) * clamp(accel * dt, 0, 1);
  prey.angle = lerpAngle(prey.angle, prey.targetAngle, clamp(turnRate * dt, 0, 1));

  // Micro jitter for paused firefly or laser pointer hand tremor
  let jx = 0;
  let jy = 0;
  if (prey.state === 'pause' && prey.world === 'laser') {
    jx = Math.sin(prey.microPhase * 2.3) * 1.4 * scale;
    jy = Math.cos(prey.microPhase * 1.8) * 1.4 * scale;
  } else if (prey.state === 'pause' && prey.world === 'firefly') {
    jx = Math.sin(prey.microPhase * 0.7) * 0.6 * scale;
    jy = Math.cos(prey.microPhase * 0.9) * 0.6 * scale;
  }

  prey.vx = Math.cos(prey.angle) * prey.speed;
  prey.vy = Math.sin(prey.angle) * prey.speed;
  prey.x += prey.vx * dt + jx * dt * 8;
  prey.y += prey.vy * dt + jy * dt * 8;

  // Hard clamp far outside screen just in case of resize / orientation switch
  const hardMargin = 60 * scale;
  prey.x = clamp(prey.x, -hardMargin, bounds.width + hardMargin);
  prey.y = clamp(prey.y, -hardMargin, bounds.height + hardMargin);

  // Advance animation phase proportional to movement
  const swimFreq = prey.world === 'koi' ? 0.055 : 0.095;
  prey.phase += (1.8 + prey.speed * swimFreq) * dt;

  // Update articulated body / trails
  updateBodyKinematics(prey, dt);
}

function updateBodyKinematics(prey, dt) {
  if (prey.world === 'koi' && prey.spine.length > 0) {
    const segLen = 7.4 * prey.scale;
    prey.spine[0].x = prey.x;
    prey.spine[0].y = prey.y;

    const swimAmp = (prey.state === 'pause' ? 0.8 : 2.1) * prey.scale;
    for (let i = 1; i < prey.spine.length; i++) {
      const prev = prey.spine[i - 1];
      const curr = prey.spine[i];
      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      let nx = prev.x + (dx / dist) * segLen;
      let ny = prev.y + (dy / dist) * segLen;

      // Subtle S-wave oscillation increasing toward tail
      const waveFactor = (i / prey.spine.length) ** 1.35;
      const perpX = -dy / dist;
      const perpY = dx / dist;
      const sway = Math.sin(prey.phase * 2.1 - i * 0.58) * swimAmp * waveFactor * dt * 16;
      nx += perpX * sway;
      ny += perpY * sway;

      // Re-normalize segment length so fish never stretches
      const rx = nx - prev.x;
      const ry = ny - prev.y;
      const rd = Math.hypot(rx, ry) || 0.001;
      curr.x = prev.x + (rx / rd) * segLen;
      curr.y = prev.y + (ry / rd) * segLen;
    }
  } else if (prey.world === 'mouse' && prey.spine.length > 0) {
    const segLen = 5.0 * prey.scale;
    const baseDist = 17 * prey.scale;
    prey.spine[0].x = prey.x - Math.cos(prey.angle) * baseDist;
    prey.spine[0].y = prey.y - Math.sin(prey.angle) * baseDist;

    for (let i = 1; i < prey.spine.length; i++) {
      const prev = prey.spine[i - 1];
      const curr = prey.spine[i];
      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      let nx = prev.x + (dx / dist) * segLen;
      let ny = prev.y + (dy / dist) * segLen;

      // Expressive tail wag (gentle twitch when sniffing/paused, fluid whip when running)
      const tailRatio = i / prey.spine.length;
      const wagSpeed = prey.state === 'pause' ? 4.5 : 11.0;
      const wagAmp = (prey.state === 'pause' ? 1.15 : 1.75) * prey.scale * tailRatio;
      const perpX = -dy / dist;
      const perpY = dx / dist;
      const sway = Math.sin(prey.microPhase * (wagSpeed / 9) - i * 0.45) * wagAmp * dt * 12;
      nx += perpX * sway;
      ny += perpY * sway;

      const rx = nx - prev.x;
      const ry = ny - prev.y;
      const rd = Math.hypot(rx, ry) || 0.001;
      curr.x = prev.x + (rx / rd) * segLen;
      curr.y = prev.y + (ry / rd) * segLen;
    }
  } else if (prey.world === 'feather' && prey.spine.length > 0) {
    const segLen = 6.5 * prey.scale;
    prey.spine[0].x = prey.x - Math.cos(prey.angle) * 16 * prey.scale;
    prey.spine[0].y = prey.y - Math.sin(prey.angle) * 16 * prey.scale;
    for (let i = 1; i < prey.spine.length; i++) {
      const prev = prey.spine[i - 1];
      const curr = prey.spine[i];
      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      let nx = prev.x + (dx / dist) * segLen;
      let ny = prev.y + (dy / dist) * segLen;

      // Gentle silky flutter along trailing wand cord
      const ratio = i / prey.spine.length;
      const sway = Math.sin(prey.phase * 1.9 - i * 0.42) * 1.4 * prey.scale * ratio * dt * 12;
      nx += (-dy / dist) * sway;
      ny += (dx / dist) * sway;

      const rx = nx - prev.x;
      const ry = ny - prev.y;
      const rd = Math.hypot(rx, ry) || 0.001;
      curr.x = prev.x + (rx / rd) * segLen;
      curr.y = prev.y + (ry / rd) * segLen;
    }
  } else if (prey.world === 'laser' || prey.world === 'firefly' || prey.world === 'spider') {
    const maxTrail = prey.world === 'spider' ? 18 : prey.world === 'laser' ? 16 : 12;
    const maxAge = prey.world === 'spider' ? 0.85 : 0.32;
    prey.trail.unshift({ x: prey.x, y: prey.y, age: 0 });
    for (let i = prey.trail.length - 1; i >= 0; i--) {
      prey.trail[i].age += dt;
      if (i >= maxTrail || prey.trail[i].age > maxAge) {
        prey.trail.pop();
      }
    }
  }
}

export function drawPrey(ctx, prey, time) {
  if (prey.state === 'hidden' || prey.alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = prey.alpha;

  if (prey.world === 'koi') {
    drawKoi(ctx, prey, time);
  } else if (prey.world === 'firefly') {
    drawFirefly(ctx, prey, time);
  } else if (prey.world === 'mouse') {
    drawMouse(ctx, prey, time);
  } else if (prey.world === 'spider') {
    drawSpider(ctx, prey, time);
  } else if (prey.world === 'feather') {
    drawFeather(ctx, prey, time);
  } else {
    drawLaser(ctx, prey, time);
  }

  ctx.restore();
}

function drawKoi(ctx, prey, time) {
  const s = prey.scale;
  const spine = prey.spine;
  if (spine.length < 6) return;

  const pal = prey.palette;
  const widths = [11.5, 14.5, 15.2, 13.8, 11.6, 9.2, 7.0, 5.2, 3.8, 2.5, 1.5];

  // Subtle ambient underwater glow around koi
  const glowR = 54 * s;
  const glowGrad = ctx.createRadialGradient(prey.x, prey.y, 4 * s, prey.x, prey.y, glowR);
  glowGrad.addColorStop(0, pal.glow);
  glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(prey.x, prey.y, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Compute left/right edge points along the articulated spine
  const leftPts = [];
  const rightPts = [];
  for (let i = 0; i < spine.length; i++) {
    const curr = spine[i];
    const next = spine[Math.min(i + 1, spine.length - 1)];
    const prev = spine[Math.max(i - 1, 0)];
    const tx = prev.x - next.x;
    const ty = prev.y - next.y;
    const tl = Math.hypot(tx, ty) || 1;
    const nx = -ty / tl;
    const ny = tx / tl;
    const w = widths[i] * s;
    leftPts.push({ x: curr.x + nx * w, y: curr.y + ny * w });
    rightPts.push({ x: curr.x - nx * w, y: curr.y - ny * w });
  }

  // Deep underwater drop shadow
  ctx.save();
  ctx.translate(6 * s, 10 * s);
  ctx.fillStyle = 'rgba(0, 5, 12, 0.36)';
  traceKoiBodyPath(ctx, spine, leftPts, rightPts, s);
  ctx.fill();
  ctx.restore();

  // Translucent flowing pectoral & pelvic fins
  drawKoiFinPair(ctx, spine[2], spine[3], 22 * s, 11 * s, pal.fin, Math.sin(prey.phase * 2.1) * 0.25);
  drawKoiFinPair(ctx, spine[5], spine[6], 13 * s, 6.5 * s, pal.fin, Math.sin(prey.phase * 2.1 - 1.2) * 0.22);

  // Flowing translucent double-lobed tail fin
  const tailBase = spine[spine.length - 1];
  const tailPrev = spine[spine.length - 2];
  const tailAngle = Math.atan2(tailBase.y - tailPrev.y, tailBase.x - tailPrev.x);
  const tailWave = Math.sin(prey.phase * 2.1 - 4.4) * 0.36;

  ctx.save();
  ctx.translate(tailBase.x, tailBase.y);
  ctx.rotate(tailAngle + tailWave);
  ctx.fillStyle = pal.fin;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(14 * s, -16 * s, 26 * s, -11 * s);
  ctx.quadraticCurveTo(15 * s, 0, 26 * s, 11 * s);
  ctx.quadraticCurveTo(14 * s, 16 * s, 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Main body gradient
  const head = spine[0];
  const tail = spine[spine.length - 1];
  const bodyGrad = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
  bodyGrad.addColorStop(0, pal.bodyLight);
  bodyGrad.addColorStop(0.55, pal.bodyMid);
  bodyGrad.addColorStop(1, pal.bodyLight);

  ctx.save();
  traceKoiBodyPath(ctx, spine, leftPts, rightPts, s);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Clip koi pattern markings neatly inside body silhouette
  ctx.clip();
  const spotNodes = [1, 3, 6];
  spotNodes.forEach((nodeIdx, si) => {
    const pt = spine[nodeIdx];
    const side = si % 2 === 0 ? 1 : -1;
    const rad = (9.5 - si * 1.4) * s;
    ctx.fillStyle = pal.spots[si % pal.spots.length];
    ctx.beginPath();
    ctx.ellipse(
      pt.x + side * 3.5 * s * prey.spotSeed,
      pt.y - side * 2 * s,
      rad * 1.15,
      rad * 0.78,
      prey.angle + si * 0.5,
      0,
      Math.PI * 2
    );
    ctx.fill();
  });

  // Subtle glossy dorsal highlight along spine
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(spine[0].x, spine[0].y);
  for (let i = 1; i < 6; i++) {
    ctx.lineTo(spine[i].x, spine[i].y);
  }
  ctx.stroke();
  ctx.restore();

  // Subtle glossy eyes nestled cleanly behind snout
  const headAngle = Math.atan2(spine[0].y - spine[1].y, spine[0].x - spine[1].x);
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(headAngle);
  ctx.fillStyle = '#07131e';
  ctx.beginPath();
  ctx.arc(2.5 * s, -6.4 * s, 1.8 * s, 0, Math.PI * 2);
  ctx.arc(2.5 * s, 6.4 * s, 1.8 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Subtle water shimmer ahead of snout when gliding fast
  if (prey.speed > 130) {
    ctx.save();
    ctx.translate(head.x + Math.cos(headAngle) * 14 * s, head.y + Math.sin(headAngle) * 14 * s);
    ctx.rotate(headAngle);
    ctx.strokeStyle = 'rgba(170, 235, 255, 0.22)';
    ctx.lineWidth = 1.4 * s;
    ctx.beginPath();
    ctx.arc(0, 0, 12 * s, -0.75, 0.75);
    ctx.stroke();
    ctx.restore();
  }
  void time;
}

function traceKoiBodyPath(ctx, spine, leftPts, rightPts, s) {
  const head = spine[0];
  const neck = spine[1];
  const hAngle = Math.atan2(head.y - neck.y, head.x - neck.x);
  const snoutX = head.x + Math.cos(hAngle) * 13 * s;
  const snoutY = head.y + Math.sin(hAngle) * 13 * s;

  ctx.beginPath();
  ctx.moveTo(snoutX, snoutY);
  ctx.quadraticCurveTo(
    head.x + Math.cos(hAngle - 0.85) * 12 * s,
    head.y + Math.sin(hAngle - 0.85) * 12 * s,
    leftPts[0].x,
    leftPts[0].y
  );

  for (let i = 1; i < leftPts.length; i++) {
    const prev = leftPts[i - 1];
    const curr = leftPts[i];
    ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
  }
  const last = spine[spine.length - 1];
  ctx.lineTo(last.x, last.y);

  for (let i = rightPts.length - 1; i >= 1; i--) {
    const curr = rightPts[i];
    const prev = rightPts[i - 1];
    ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + prev.x) * 0.5, (curr.y + prev.y) * 0.5);
  }

  ctx.quadraticCurveTo(
    head.x + Math.cos(hAngle + 0.85) * 12 * s,
    head.y + Math.sin(hAngle + 0.85) * 12 * s,
    snoutX,
    snoutY
  );
  ctx.closePath();
}

function drawKoiFinPair(ctx, node, nextNode, length, width, color, sway) {
  const angle = Math.atan2(node.y - nextNode.y, node.x - nextNode.x);
  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.translate(node.x, node.y);
    ctx.rotate(angle + side * (1.2 + sway * side));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(length * 0.55, side * width, length, side * width * 0.2);
    ctx.quadraticCurveTo(length * 0.45, -side * width * 0.3, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
}

function drawFirefly(ctx, prey, time) {
  const s = prey.scale;
  const pal = prey.palette;
  const pulse = 0.84 + 0.16 * Math.sin(time * 5.2 + prey.index * 2.1);

  // Delicate luminous trail motes
  for (let i = 0; i < prey.trail.length; i++) {
    const t = prey.trail[i];
    const life = clamp(1 - t.age / 0.3, 0, 1);
    ctx.fillStyle = pal.inner;
    ctx.globalAlpha = prey.alpha * life * 0.34;
    ctx.beginPath();
    ctx.arc(t.x, t.y, (3.2 - i * 0.16) * s * life, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = prey.alpha;

  // Atmospheric bloom halo
  const haloR = (44 + (prey.state === 'dart' ? 12 : 0)) * s * pulse;
  const grad = ctx.createRadialGradient(prey.x, prey.y, 2 * s, prey.x, prey.y, haloR);
  grad.addColorStop(0, pal.inner);
  grad.addColorStop(0.28, pal.outer);
  grad.addColorStop(1, pal.halo);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(prey.x, prey.y, haloR, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(prey.x, prey.y);
  ctx.rotate(prey.angle);

  // Rapid fluttering translucent wings (twitch nervously even when perched!)
  const flutterRate = prey.state === 'pause' ? 28 : 54;
  const wingSpread =
    prey.state === 'pause'
      ? 0.45 + Math.pow(Math.max(0, Math.sin(time * 3.5 + prey.index)), 6) * Math.sin(time * flutterRate) * 0.45
      : 0.72 + Math.sin(time * flutterRate) * 0.42;

  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.translate(2 * s, 0);
    ctx.rotate(side * (0.55 + wingSpread));
    ctx.fillStyle = 'rgba(225, 244, 255, 0.34)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 0.9 * s;
    ctx.beginPath();
    ctx.ellipse(-6 * s, side * 12 * s, 6.2 * s, 14.5 * s, side * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Glowing tail abdomen
  ctx.fillStyle = pal.inner;
  ctx.beginPath();
  ctx.ellipse(-7 * s, 0, 9.5 * s, 6.2 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bright core inside abdomen
  ctx.fillStyle = pal.core;
  ctx.beginPath();
  ctx.ellipse(-7.5 * s, 0, 5.2 * s, 3.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sleek dark thorax & head
  ctx.fillStyle = '#1b2234';
  ctx.beginPath();
  ctx.ellipse(5 * s, 0, 6.4 * s, 4.8 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2d374e';
  ctx.beginPath();
  ctx.arc(11 * s, 0, 3.6 * s, 0, Math.PI * 2);
  ctx.fill();

  // Tiny curved antennae
  ctx.strokeStyle = 'rgba(230, 240, 255, 0.72)';
  ctx.lineWidth = 1.25 * s;
  ctx.lineCap = 'round';
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(13.5 * s, side * 1.5 * s);
    ctx.quadraticCurveTo(19 * s, side * 5.5 * s, 21 * s, side * 9 * s);
    ctx.stroke();
  });

  ctx.restore();
}

function drawMouse(ctx, prey, time) {
  const s = prey.scale;
  const tail = prey.spine;

  // Articulated curling tail
  if (tail.length > 2) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Tail shadow
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.lineWidth = 4.2 * s;
    ctx.beginPath();
    ctx.moveTo(tail[0].x + 2 * s, tail[0].y + 4 * s);
    for (let i = 1; i < tail.length; i++) {
      ctx.lineTo(tail[i].x + 2 * s, tail[i].y + 4 * s);
    }
    ctx.stroke();

    // Tapered segmented tail (warm rose-gold pearl tint — high contrast on dark mat)
    for (let i = 1; i < tail.length; i++) {
      const t = 1 - i / tail.length;
      ctx.strokeStyle = i < 4 ? '#f3b7b0' : '#f7c8bd';
      ctx.lineWidth = Math.max(1.4, 3.8 * t * s);
      ctx.beginPath();
      ctx.moveTo(tail[i - 1].x, tail[i - 1].y);
      ctx.lineTo(tail[i].x, tail[i].y);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(prey.x, prey.y);
  ctx.rotate(prey.angle);

  // Subtle floor shadow under body
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(2 * s, 5 * s, 23 * s, 14.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny scurrying paws when moving
  if (prey.speed > 15) {
    const stride = Math.sin(prey.phase * 4.2) * 4 * s;
    ctx.fillStyle = '#f3b7b0';
    ctx.beginPath();
    ctx.ellipse(9 * s + stride, -11 * s, 3.6 * s, 2.2 * s, 0.2, 0, Math.PI * 2);
    ctx.ellipse(9 * s - stride, 11 * s, 3.6 * s, 2.2 * s, -0.2, 0, Math.PI * 2);
    ctx.ellipse(-9 * s - stride, -12 * s, 4.2 * s, 2.5 * s, -0.1, 0, Math.PI * 2);
    ctx.ellipse(-9 * s + stride, 12 * s, 4.2 * s, 2.5 * s, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sculpted sleek teardrop mouse body (high-contrast pearl silver)
  const bodyGrad = ctx.createRadialGradient(4 * s, -4 * s, 3 * s, -2 * s, 0, 26 * s);
  bodyGrad.addColorStop(0, '#ffffff');
  bodyGrad.addColorStop(0.55, '#dde5f0');
  bodyGrad.addColorStop(1, '#9fb0c8');

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(23 * s, 0);
  ctx.bezierCurveTo(22 * s, -10 * s, 6 * s, -16 * s, -10 * s, -14.5 * s);
  ctx.bezierCurveTo(-20 * s, -13.5 * s, -23 * s, -6 * s, -23 * s, 0);
  ctx.bezierCurveTo(-23 * s, 6 * s, -20 * s, 13.5 * s, -10 * s, 14.5 * s);
  ctx.bezierCurveTo(6 * s, 16 * s, 22 * s, 10 * s, 23 * s, 0);
  ctx.closePath();
  ctx.fill();

  // Expressive twitching ears
  const earTwitch =
    prey.state === 'pause'
      ? Math.pow(Math.max(0, Math.sin(time * 5.0 + prey.index)), 10) * 0.22
      : Math.sin(prey.phase * 2.4) * 0.06;

  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.translate(6.5 * s, side * 11 * s);
    ctx.rotate(side * (0.35 + earTwitch));
    ctx.fillStyle = '#e5ecf5';
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.4 * s, 7.6 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f2a7a0';
    ctx.beginPath();
    ctx.ellipse(0.6 * s, 0, 4.1 * s, 5.0 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Glossy dark bead eyes + tiny white specular glint
  [-1, 1].forEach((side) => {
    ctx.fillStyle = '#0d1320';
    ctx.beginPath();
    ctx.arc(14.5 * s, side * 5.2 * s, 2.4 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(15.2 * s, side * 4.6 * s, 0.8 * s, 0, Math.PI * 2);
    ctx.fill();
  });

  // Cute rose-amber sniffing nose
  const sniff = prey.state === 'pause' ? Math.sin(time * 18) * 0.8 * s : 0;
  ctx.fillStyle = '#f28f8b';
  ctx.beginPath();
  ctx.arc(23.5 * s + sniff * 0.4, sniff * 0.5, 2.7 * s, 0, Math.PI * 2);
  ctx.fill();

  // Fine whiskers
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
  ctx.lineWidth = 1.05 * s;
  ctx.lineCap = 'round';
  [-1, 1].forEach((side) => {
    for (let w = -1; w <= 1; w++) {
      ctx.beginPath();
      ctx.moveTo(19.5 * s, side * (3.5 + w * 1.1) * s);
      ctx.quadraticCurveTo(
        22 * s,
        side * (11 + w * 2.4) * s,
        (17.5 + w * 2.5) * s,
        side * (18.5 + w * 2.5) * s
      );
      ctx.stroke();
    }
  });

  ctx.restore();
}

function drawLaser(ctx, prey, time) {
  const s = prey.scale;
  const pal = prey.palette;
  const shimmer = 0.92 + 0.08 * Math.sin(time * 24 + prey.index);

  // Smooth glowing optical motion ribbon
  if (prey.trail.length > 1) {
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 1; i < prey.trail.length; i++) {
      const p0 = prey.trail[i - 1];
      const p1 = prey.trail[i];
      const ratio = 1 - i / prey.trail.length;
      ctx.strokeStyle = `${pal.trail} ${(ratio * 0.46).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.5, 13 * ratio * s);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Wide atmospheric neon halo
  const outerR = 46 * s * shimmer;
  const halo = ctx.createRadialGradient(prey.x, prey.y, 2 * s, prey.x, prey.y, outerR);
  halo.addColorStop(0, pal.mid);
  halo.addColorStop(0.26, pal.outer);
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(prey.x, prey.y, outerR, 0, Math.PI * 2);
  ctx.fill();

  // Intense bright laser ring + white-hot core
  ctx.fillStyle = pal.mid;
  ctx.beginPath();
  ctx.arc(prey.x, prey.y, 12.5 * s * shimmer, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.core;
  ctx.beginPath();
  ctx.arc(prey.x, prey.y, 6.8 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawSpider(ctx, prey, time) {
  const s = prey.scale;

  // Faint silk dragline behind the spider
  if (prey.trail.length > 1) {
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 1; i < prey.trail.length; i++) {
      const p0 = prey.trail[i - 1];
      const p1 = prey.trail[i];
      const ratio = 1 - i / prey.trail.length;
      ctx.strokeStyle = `rgba(220, 226, 240, ${(ratio * 0.16).toFixed(3)})`;
      ctx.lineWidth = 1.0 * s;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(prey.x, prey.y);
  ctx.rotate(prey.angle);

  // Soft floor shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-2 * s, 5 * s, 21 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // 8 articulated two-joint skittering legs
  const legDefs = [
    { ax: 6, ay: 4, baseAng: 0.58, len1: 14, len2: 14, phaseOff: 0 },
    { ax: 3, ay: 5, baseAng: 1.18, len1: 15, len2: 15, phaseOff: Math.PI },
    { ax: -1, ay: 5, baseAng: 1.78, len1: 15, len2: 15, phaseOff: 0.4 },
    { ax: -4, ay: 4, baseAng: 2.38, len1: 16, len2: 16, phaseOff: Math.PI + 0.4 },
  ];

  const moveAmt = prey.speed > 10 ? 1 : 0;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  [-1, 1].forEach((side) => {
    legDefs.forEach((leg, li) => {
      const stride = moveAmt
        ? Math.sin(prey.phase * 3.8 + leg.phaseOff + (side > 0 ? 0 : Math.PI)) * 0.34
        : Math.sin(time * 2.2 + li * 1.4 + side) * 0.04;

      const ang1 = side * (leg.baseAng + stride);
      const kneeX = leg.ax * s + Math.cos(ang1) * leg.len1 * s;
      const kneeY = side * leg.ay * s + Math.sin(ang1) * leg.len1 * s;

      const ang2 = ang1 + side * (li < 2 ? -0.35 : 0.38) + stride * 0.45;
      const tipX = kneeX + Math.cos(ang2) * leg.len2 * s;
      const tipY = kneeY + Math.sin(ang2) * leg.len2 * s;

      // Leg outer stroke (high-contrast silver-ivory rim so legs pop on dark OLED)
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.5 * s;
      ctx.beginPath();
      ctx.moveTo(leg.ax * s, side * leg.ay * s);
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      ctx.strokeStyle = '#1e2230';
      ctx.lineWidth = 1.2 * s;
      ctx.stroke();
    });
  });

  // Abdomen (sleek satin charcoal with high-contrast warm gold/ivory chevron markings)
  const abdGrad = ctx.createRadialGradient(-9 * s, -3 * s, 2 * s, -10 * s, 0, 14 * s);
  abdGrad.addColorStop(0, '#3a3f54');
  abdGrad.addColorStop(1, '#161822');
  ctx.fillStyle = abdGrad;
  ctx.strokeStyle = 'rgba(244, 211, 94, 0.42)';
  ctx.lineWidth = 1.2 * s;
  ctx.beginPath();
  ctx.ellipse(-10.5 * s, 0, 12.2 * s, 9.6 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm gold marking on back (cat-visible contrast!)
  ctx.fillStyle = '#f4d35e';
  ctx.beginPath();
  ctx.ellipse(-9.5 * s, 0, 5.2 * s, 3.3 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff5cc';
  ctx.beginPath();
  ctx.arc(-15.5 * s, 0, 2.0 * s, 0, Math.PI * 2);
  ctx.fill();

  // Cephalothorax (front body)
  ctx.fillStyle = '#252938';
  ctx.beginPath();
  ctx.ellipse(5.5 * s, 0, 7.2 * s, 6.2 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny front pedipalps
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.8 * s;
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(11 * s, side * 2.5 * s);
    ctx.quadraticCurveTo(15.5 * s, side * 4.5 * s, 17 * s, side * 2.0 * s);
    ctx.stroke();
  });

  // Tiny glossy bright eyes
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(11.2 * s, -2.2 * s, 1.45 * s, 0, Math.PI * 2);
  ctx.arc(11.2 * s, 2.2 * s, 1.45 * s, 0, Math.PI * 2);
  ctx.arc(9.8 * s, -4.4 * s, 1.0 * s, 0, Math.PI * 2);
  ctx.arc(9.8 * s, 4.4 * s, 1.0 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawFeather(ctx, prey, time) {
  const s = prey.scale;
  const pal = prey.palette || FEATHER_PALETTES[0];
  const cord = prey.spine;

  // Delicate curving cat-wand string trailing behind the feather
  if (cord.length > 2) {
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 1; i < cord.length; i++) {
      const ratio = 1 - i / cord.length;
      ctx.strokeStyle = `rgba(235, 244, 250, ${(ratio * 0.42).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.8, 1.5 * ratio * s);
      ctx.beginPath();
      ctx.moveTo(cord[i - 1].x, cord[i - 1].y);
      ctx.lineTo(cord[i].x, cord[i].y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Soft luminous glow around feather
  const glowR = 44 * s;
  const glow = ctx.createRadialGradient(prey.x, prey.y, 4 * s, prey.x, prey.y, glowR);
  glow.addColorStop(0, pal.glow);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(prey.x, prey.y, glowR, 0, Math.PI * 2);
  ctx.fill();

  const flutter = Math.sin(time * (prey.state === 'pause' ? 7.5 : 13) + prey.index) * 0.14;

  ctx.save();
  ctx.translate(prey.x, prey.y);
  ctx.rotate(prey.angle + flutter);

  // Subtle floating shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
  ctx.beginPath();
  ctx.ellipse(2 * s, 8 * s, 26 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted layered plume silhouette with organic barb notches
  const bodyGrad = ctx.createLinearGradient(-18 * s, 0, 28 * s, 0);
  bodyGrad.addColorStop(0, pal.main);
  bodyGrad.addColorStop(0.62, pal.main);
  bodyGrad.addColorStop(1, pal.tip);

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-18 * s, 0);
  // Upper plume edge with subtle natural notches
  ctx.quadraticCurveTo(-8 * s, -12 * s, 2 * s, -12.5 * s);
  ctx.lineTo(4 * s, -7.5 * s);
  ctx.lineTo(7 * s, -12 * s);
  ctx.quadraticCurveTo(18 * s, -11.5 * s, 28 * s, 0);
  // Lower plume edge
  ctx.quadraticCurveTo(18 * s, 11.5 * s, 9 * s, 12 * s);
  ctx.lineTo(6 * s, 7 * s);
  ctx.lineTo(3 * s, 12.2 * s);
  ctx.quadraticCurveTo(-8 * s, 12 * s, -18 * s, 0);
  ctx.closePath();
  ctx.fill();

  // Fine glowing barb lines for tactile feather texture
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 1.0 * s;
  for (let b = -10; b <= 18; b += 5.5) {
    const hBarb = (1 - Math.abs(b - 4) / 26) * 10.5 * s;
    ctx.beginPath();
    ctx.moveTo(b * s, 0);
    ctx.lineTo((b + 5.5) * s, -hBarb);
    ctx.moveTo(b * s, 0);
    ctx.lineTo((b + 5.5) * s, hBarb);
    ctx.stroke();
  }

  // Luminous central quill shaft (rachis)
  ctx.strokeStyle = pal.shaft;
  ctx.lineWidth = 2.0 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22 * s, 0);
  ctx.quadraticCurveTo(4 * s, -1.2 * s, 26 * s, 0);
  ctx.stroke();

  // Tiny gold bell bead at wand attachment point
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(-18.5 * s, 0, 3.4 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-19.3 * s, -1.0 * s, 1.1 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
