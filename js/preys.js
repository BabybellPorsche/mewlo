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

export function createPrey(world, index, bounds, scale, totalCount = 1) {
  const margin = Math.min(64 * scale, bounds.width * 0.2, bounds.height * 0.2);
  const minY = Math.min(bounds.height * 0.4, Math.max(margin, bounds.safeTop + 88));
  const maxY = Math.max(minY + 20, bounds.height - margin);
  const minX = margin;
  const maxX = Math.max(minX + 20, bounds.width - margin);

  // Space multiple preys across distinct zones so 2 or 3 are immediately clearly visible
  let x;
  let y;
  if (totalCount > 1) {
    const slotAngle = ((Math.PI * 2) / totalCount) * index + 0.65;
    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.52;
    const rx = (maxX - minX) * 0.28;
    const ry = (maxY - minY) * 0.26;
    x = clamp(cx + Math.cos(slotAngle) * rx + randRange(-18, 18), minX, maxX);
    y = clamp(cy + Math.sin(slotAngle) * ry + randRange(-18, 18), minY, maxY);
  } else {
    x = randRange(minX, maxX);
    y = randRange(minY, maxY);
  }
  const angle = totalCount > 1 ? ((Math.PI * 2) / totalCount) * index + randRange(-0.4, 0.4) : randRange(0, Math.PI * 2);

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

export function updatePrey(prey, dt, bounds, speedKey, scale, onDart, allPreys = null) {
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

  // Gentle separation between multiple preys so 2 or 3 spread naturally across the screen
  if (allPreys && allPreys.length > 1) {
    const sepRange = 94 * scale;
    for (let i = 0; i < allPreys.length; i++) {
      const other = allPreys[i];
      if (other === prey || other.state === 'caught' || other.state === 'hidden') continue;
      const dx = prey.x - other.x;
      const dy = prey.y - other.y;
      const d = Math.hypot(dx, dy);
      if (d < sepRange && d > 0.1) {
        const push = ((sepRange - d) / sepRange) * 1.45;
        steerX += (dx / d) * push;
        steerY += (dy / d) * push;
      }
    }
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
  if (spine.length < 8) return;

  const pal = prey.palette;
  // Plump, graceful top-down Nishikigoi silhouette taper (11 nodes)
  const widths = [8.6, 13.4, 15.2, 14.4, 12.6, 10.2, 7.8, 5.6, 3.8, 2.5, 1.5];

  // Soft underwater halo around koi
  const glowR = 52 * s;
  const glowGrad = ctx.createRadialGradient(prey.x, prey.y, 4 * s, prey.x, prey.y, glowR);
  glowGrad.addColorStop(0, pal.glow);
  glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(prey.x, prey.y, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Compute left (+normal) and right (-normal) body contours along spine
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
  ctx.translate(6 * s, 11 * s);
  ctx.fillStyle = 'rgba(0, 5, 12, 0.36)';
  traceKoiBodyPath(ctx, spine, leftPts, rightPts, widths[0] * s, s);
  ctx.fill();
  ctx.restore();

  // Delicate koi barbels (whiskers) curving subtly off the rounded snout
  const head = spine[0];
  const neck = spine[1];
  const headAngle = Math.atan2(head.y - neck.y, head.x - neck.x);
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(headAngle);
  ctx.strokeStyle = 'rgba(255, 245, 224, 0.55)';
  ctx.lineWidth = 1.15 * s;
  ctx.lineCap = 'round';
  [-1, 1].forEach((side) => {
    const barbelSway = Math.sin(prey.phase * 2.2) * 1.4 * s;
    ctx.beginPath();
    ctx.moveTo(8.5 * s, side * 4.2 * s);
    ctx.quadraticCurveTo(11.5 * s, side * 9.5 * s + barbelSway, 7.5 * s, side * 12.2 * s + barbelSway);
    ctx.stroke();
  });
  ctx.restore();

  // Graceful sweeping translucent pectoral & pelvic fins (in clean body-local coordinates)
  drawKoiFinPair(ctx, spine[2], spine[3], 25 * s, 14 * s, 10.5 * s, pal.fin, Math.sin(prey.phase * 2.1) * 3.5 * s);
  drawKoiFinPair(ctx, spine[5], spine[6], 15 * s, 8.5 * s, 7.5 * s, pal.fin, Math.sin(prey.phase * 2.1 - 1.3) * 2.2 * s);

  // Flowing gossamer bifurcated caudal tail fin with delicate radiating rays
  const tailBase = spine[spine.length - 1];
  const tailPrev = spine[spine.length - 2];
  const tailAngle = Math.atan2(tailBase.y - tailPrev.y, tailBase.x - tailPrev.x);
  const tailWave = Math.sin(prey.phase * 2.1 - 4.4) * 0.34;

  ctx.save();
  ctx.translate(tailBase.x, tailBase.y);
  ctx.rotate(tailAngle + tailWave);

  const tailGrad = ctx.createLinearGradient(0, 0, 29 * s, 0);
  tailGrad.addColorStop(0, pal.fin);
  tailGrad.addColorStop(0.65, pal.fin);
  tailGrad.addColorStop(1, 'rgba(255, 255, 255, 0.08)');
  ctx.fillStyle = tailGrad;

  ctx.beginPath();
  ctx.moveTo(-2 * s, 0);
  ctx.bezierCurveTo(8 * s, -6 * s, 18 * s, -17 * s, 29 * s, -12.5 * s);
  ctx.quadraticCurveTo(21 * s, -3 * s, 17 * s, 0);
  ctx.quadraticCurveTo(21 * s, 3 * s, 29 * s, 12.5 * s);
  ctx.bezierCurveTo(18 * s, 17 * s, 8 * s, 6 * s, -2 * s, 0);
  ctx.closePath();
  ctx.fill();

  // Ultra-fine translucent fin rays
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 0.75 * s;
  [-10, -5.5, 5.5, 10].forEach((ry) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(12 * s, ry * 0.45 * s, 24 * s, ry * s);
    ctx.stroke();
  });
  ctx.restore();

  // Main sculpted koi body
  const tail = spine[spine.length - 1];
  const bodyGrad = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
  bodyGrad.addColorStop(0, pal.bodyLight);
  bodyGrad.addColorStop(0.5, pal.bodyMid);
  bodyGrad.addColorStop(1, pal.bodyLight);

  ctx.save();
  traceKoiBodyPath(ctx, spine, leftPts, rightPts, widths[0] * s, s);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Clip authentic multi-lobed Kohaku/Sanke koi markings cleanly inside body
  ctx.clip();
  const markings = [
    { node: 1, side: 0.25, rx: 11.5, ry: 8.8, rot: 0.2, col: pal.spots[0] },
    { node: 2, side: -0.5, rx: 9.2, ry: 7.4, rot: -0.35, col: pal.spots[1] },
    { node: 4, side: 0.45, rx: 10.8, ry: 7.8, rot: 0.4, col: pal.spots[0] },
    { node: 6, side: -0.3, rx: 7.5, ry: 5.5, rot: -0.2, col: pal.spots[2] },
  ];
  markings.forEach((m) => {
    const pt = spine[m.node];
    const nextPt = spine[Math.min(m.node + 1, spine.length - 1)];
    const segAng = Math.atan2(pt.y - nextPt.y, pt.x - nextPt.x);
    const nx = -Math.sin(segAng);
    const ny = Math.cos(segAng);
    ctx.fillStyle = m.col;
    ctx.beginPath();
    ctx.ellipse(
      pt.x + nx * m.side * 7 * s * prey.spotSeed,
      pt.y + ny * m.side * 7 * s * prey.spotSeed,
      m.rx * s,
      m.ry * s,
      segAng + m.rot,
      0,
      Math.PI * 2
    );
    ctx.fill();
  });

  // Subtle wet glossy dorsal highlight curving smoothly along spine
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.lineWidth = 2.8 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(spine[0].x, spine[0].y);
  for (let i = 1; i < 7; i++) {
    ctx.lineTo(spine[i].x, spine[i].y);
  }
  ctx.stroke();

  // Translucent dorsal fin ribbon curving gently along back
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(spine[2].x, spine[2].y);
  for (let i = 3; i <= 7; i++) {
    const prev = spine[i - 1];
    const curr = spine[i];
    const dx = prev.x - curr.x;
    const dy = prev.y - curr.y;
    const dl = Math.hypot(dx, dy) || 1;
    const finWave = Math.sin(prey.phase * 2.1 - i * 0.6) * 2.4 * s;
    ctx.lineTo(curr.x + (-dy / dl) * finWave, curr.y + (dx / dl) * finWave);
  }
  ctx.stroke();
  ctx.restore();

  // Properly inset, lifelike dark koi eyes tucked cleanly inside the head contour
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(headAngle);
  [-1, 1].forEach((side) => {
    // Subtle dark iris socket
    ctx.fillStyle = '#08131d';
    ctx.beginPath();
    ctx.ellipse(2.6 * s, side * 6.9 * s, 2.1 * s, 1.5 * s, side * 0.18, 0, Math.PI * 2);
    ctx.fill();
    // Tiny wet highlight speck
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.arc(3.3 * s, side * 6.6 * s, 0.6 * s, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // Subtle water bow-wave ahead of snout when darting
  if (prey.speed > 145) {
    ctx.save();
    ctx.translate(head.x + Math.cos(headAngle) * 14 * s, head.y + Math.sin(headAngle) * 14 * s);
    ctx.rotate(headAngle);
    ctx.strokeStyle = 'rgba(170, 235, 255, 0.2)';
    ctx.lineWidth = 1.3 * s;
    ctx.beginPath();
    ctx.arc(0, 0, 11 * s, -0.7, 0.7);
    ctx.stroke();
    ctx.restore();
  }
  void time;
}

function traceKoiBodyPath(ctx, spine, leftPts, rightPts, headHalfW, s) {
  const head = spine[0];
  const neck = spine[1];
  const dx = head.x - neck.x;
  const dy = head.y - neck.y;
  const dl = Math.hypot(dx, dy) || 1;
  // Exact unit forward vector & +90deg normal matching leftPts (+n) and rightPts (-n)
  const fx = dx / dl;
  const fy = dy / dl;
  const nx = -fy;
  const ny = fx;

  const snoutX = head.x + fx * (11.0 * s);
  const snoutY = head.y + fy * (11.0 * s);

  // Smooth C1 rounded koi snout — control points strictly match their respective sides (zero cross-over!)
  const cpLeftX = head.x + fx * (9.6 * s) + nx * (headHalfW * 0.96);
  const cpLeftY = head.y + fy * (9.6 * s) + ny * (headHalfW * 0.96);
  const cpRightX = head.x + fx * (9.6 * s) - nx * (headHalfW * 0.96);
  const cpRightY = head.y + fy * (9.6 * s) - ny * (headHalfW * 0.96);

  ctx.beginPath();
  ctx.moveTo(snoutX, snoutY);
  ctx.quadraticCurveTo(cpLeftX, cpLeftY, leftPts[0].x, leftPts[0].y);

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

  ctx.quadraticCurveTo(cpRightX, cpRightY, snoutX, snoutY);
  ctx.closePath();
}

function drawKoiFinPair(ctx, node, nextNode, reach, sweepBack, anchorOffset, color, sway) {
  const angle = Math.atan2(node.y - nextNode.y, node.x - nextNode.x);
  ctx.save();
  ctx.translate(node.x, node.y);
  ctx.rotate(angle);

  [-1, 1].forEach((side) => {
    const finGrad = ctx.createLinearGradient(0, side * anchorOffset, -sweepBack, side * (anchorOffset + reach));
    finGrad.addColorStop(0, color);
    finGrad.addColorStop(0.7, color);
    finGrad.addColorStop(1, 'rgba(255, 255, 255, 0.06)');

    ctx.fillStyle = finGrad;
    ctx.beginPath();
    ctx.moveTo(2 * (reach / 25), side * anchorOffset * 0.85);
    // Smooth forward-curving leading edge sweeping out and gracefully backward
    ctx.bezierCurveTo(
      reach * 0.25,
      side * (anchorOffset + reach * 0.65),
      -sweepBack * 0.35 + sway * 0.4,
      side * (anchorOffset + reach * 1.05),
      -sweepBack + sway,
      side * (anchorOffset + reach * 0.78)
    );
    // Soft rounded trailing edge curving back into the body
    ctx.quadraticCurveTo(
      -sweepBack * 0.85 + sway * 0.5,
      side * (anchorOffset + reach * 0.22),
      -sweepBack * 0.75,
      side * anchorOffset * 0.65
    );
    ctx.closePath();
    ctx.fill();

    // Subtle delicate fin rays
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 0.7;
    for (let r = 0; r < 3; r++) {
      const f = 0.35 + r * 0.25;
      ctx.beginPath();
      ctx.moveTo(-r * 2, side * anchorOffset * 0.8);
      ctx.lineTo(-sweepBack * f + sway * f, side * (anchorOffset + reach * (0.85 - r * 0.14)));
      ctx.stroke();
    }
  });

  ctx.restore();
}

function drawFirefly(ctx, prey, time) {
  const s = prey.scale;
  const pal = prey.palette;
  // Natural organic bioluminescent breathing flash
  const pulse = 0.82 + 0.18 * Math.sin(time * 4.8 + prey.index * 2.1);

  // Delicate luminous trail motes
  for (let i = 0; i < prey.trail.length; i++) {
    const t = prey.trail[i];
    const life = clamp(1 - t.age / 0.3, 0, 1);
    ctx.fillStyle = pal.inner;
    ctx.globalAlpha = prey.alpha * life * 0.32;
    ctx.beginPath();
    ctx.arc(t.x, t.y, (2.8 - i * 0.15) * s * life, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = prey.alpha;

  // Clean atmospheric lantern bloom centered over the glowing abdomen
  const lanternX = prey.x - Math.cos(prey.angle) * 6 * s;
  const lanternY = prey.y - Math.sin(prey.angle) * 6 * s;
  const haloR = (46 + (prey.state === 'dart' ? 12 : 0)) * s * pulse;
  const grad = ctx.createRadialGradient(lanternX, lanternY, 2 * s, lanternX, lanternY, haloR);
  grad.addColorStop(0, pal.inner);
  grad.addColorStop(0.24, pal.outer);
  grad.addColorStop(1, pal.halo);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(lanternX, lanternY, haloR, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(prey.x, prey.y);
  ctx.rotate(prey.angle);

  // Translucent fluttering hindwings (high-frequency blur in flight, nervous twitch when perched)
  const flutterRate = prey.state === 'pause' ? 28 : 56;
  const wingSpread =
    prey.state === 'pause'
      ? 0.25 + Math.pow(Math.max(0, Math.sin(time * 3.2 + prey.index)), 8) * Math.sin(time * flutterRate) * 0.55
      : 0.68 + Math.sin(time * flutterRate) * 0.44;

  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.translate(2 * s, side * 1.5 * s);
    ctx.rotate(side * (0.45 + wingSpread));
    const wingGrad = ctx.createLinearGradient(0, 0, -8 * s, side * 22 * s);
    wingGrad.addColorStop(0, 'rgba(235, 248, 255, 0.42)');
    wingGrad.addColorStop(1, 'rgba(210, 235, 255, 0.12)');
    ctx.fillStyle = wingGrad;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.lineWidth = 0.85 * s;
    ctx.beginPath();
    ctx.ellipse(-5 * s, side * 11 * s, 5.2 * s, 13.5 * s, side * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Bioluminescent lantern abdomen (warm glowing core)
  ctx.fillStyle = pal.inner;
  ctx.beginPath();
  ctx.ellipse(-7.5 * s, 0, 9.2 * s, 5.6 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.core;
  ctx.beginPath();
  ctx.ellipse(-8.5 * s, 0, 5.5 * s, 3.3 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sleek parted outer wing covers (elytra — authentic firefly silhouette!)
  const elytraSpread = prey.state === 'pause' ? 0.14 : 0.42;
  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.translate(3 * s, side * 1.2 * s);
    ctx.rotate(side * elytraSpread);
    ctx.fillStyle = '#20283d';
    ctx.strokeStyle = 'rgba(255, 235, 180, 0.25)';
    ctx.lineWidth = 0.7 * s;
    ctx.beginPath();
    ctx.ellipse(-6.5 * s, side * 2.2 * s, 8.2 * s, 2.7 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Distinctive warm golden firefly pronotum (head shield) + sleek dark head
  ctx.fillStyle = '#e5b85c';
  ctx.beginPath();
  ctx.ellipse(6.5 * s, 0, 4.4 * s, 4.6 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1d2436';
  ctx.beginPath();
  ctx.arc(9.8 * s, 0, 2.8 * s, 0, Math.PI * 2);
  ctx.fill();

  // Delicate curved antennae
  ctx.strokeStyle = 'rgba(235, 242, 255, 0.76)';
  ctx.lineWidth = 1.15 * s;
  ctx.lineCap = 'round';
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(11.8 * s, side * 1.4 * s);
    ctx.quadraticCurveTo(17.5 * s, side * 5.2 * s, 19.5 * s, side * 8.4 * s);
    ctx.stroke();
  });

  ctx.restore();
}

function drawMouse(ctx, prey, time) {
  const s = prey.scale;
  const tail = prey.spine;

  // Smooth continuous quadratic tapered tail (zero kinky straight segments!)
  if (tail.length > 3) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Soft tail floor shadow
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.lineWidth = 3.8 * s;
    ctx.beginPath();
    ctx.moveTo(tail[0].x + 2 * s, tail[0].y + 4 * s);
    for (let i = 1; i < tail.length - 1; i++) {
      const xc = (tail[i].x + tail[i + 1].x) * 0.5 + 2 * s;
      const yc = (tail[i].y + tail[i + 1].y) * 0.5 + 4 * s;
      ctx.quadraticCurveTo(tail[i].x + 2 * s, tail[i].y + 4 * s, xc, yc);
    }
    ctx.stroke();

    // Smoothly tapered warm rose-pearl tail
    for (let i = 1; i < tail.length - 1; i++) {
      const t = 1 - i / tail.length;
      const x0 = i === 1 ? tail[0].x : (tail[i - 1].x + tail[i].x) * 0.5;
      const y0 = i === 1 ? tail[0].y : (tail[i - 1].y + tail[i].y) * 0.5;
      const x1 = (tail[i].x + tail[i + 1].x) * 0.5;
      const y1 = (tail[i].y + tail[i + 1].y) * 0.5;
      ctx.strokeStyle = i < 4 ? '#efb3ac' : '#f6c7be';
      ctx.lineWidth = Math.max(1.2, 4.0 * Math.pow(t, 1.15) * s);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(tail[i].x, tail[i].y, x1, y1);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(prey.x, prey.y);
  ctx.rotate(prey.angle);

  // Subtle floor shadow under sculpted body
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(-1 * s, 5 * s, 23 * s, 13.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny scurrying paws peeking out while running
  if (prey.speed > 15) {
    const stride = Math.sin(prey.phase * 4.4) * 3.8 * s;
    ctx.fillStyle = '#f2b2ab';
    ctx.beginPath();
    ctx.ellipse(9 * s + stride, -9.5 * s, 3.4 * s, 2.0 * s, 0.25, 0, Math.PI * 2);
    ctx.ellipse(9 * s - stride, 9.5 * s, 3.4 * s, 2.0 * s, -0.25, 0, Math.PI * 2);
    ctx.ellipse(-10 * s - stride, -12.5 * s, 4.0 * s, 2.4 * s, -0.15, 0, Math.PI * 2);
    ctx.ellipse(-10 * s + stride, 12.5 * s, 4.0 * s, 2.4 * s, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Natural pear-shaped top-down mouse silhouette (sleek tapering snout -> plump haunches)
  const coats = [
    ['#ffffff', '#e2e8f2', '#a7b6cc'],
    ['#fffdf7', '#ebe2d3', '#b8ab98'],
    ['#f7f9fc', '#cfd9e8', '#8d9eb8'],
  ];
  const coat = coats[prey.index % coats.length];
  const bodyGrad = ctx.createRadialGradient(-2 * s, -3.5 * s, 3 * s, -4 * s, 0, 27 * s);
  bodyGrad.addColorStop(0, coat[0]);
  bodyGrad.addColorStop(0.58, coat[1]);
  bodyGrad.addColorStop(1, coat[2]);

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(25 * s, 0);
  // Sleek pointed snout widening past shoulders to full rounded hindquarters
  ctx.bezierCurveTo(21 * s, -5.2 * s, 11 * s, -9.5 * s, 3 * s, -11.5 * s);
  ctx.bezierCurveTo(-5 * s, -15.5 * s, -17 * s, -15.8 * s, -22 * s, -7.2 * s);
  ctx.bezierCurveTo(-24 * s, -3.5 * s, -24 * s, 3.5 * s, -22 * s, 7.2 * s);
  ctx.bezierCurveTo(-17 * s, 15.8 * s, -5 * s, 15.5 * s, 3 * s, 11.5 * s);
  ctx.bezierCurveTo(11 * s, 9.5 * s, 21 * s, 5.2 * s, 25 * s, 0);
  ctx.closePath();
  ctx.fill();

  // Subtle silky spine fur highlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 3.0 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6 * s, 0);
  ctx.lineTo(-13 * s, 0);
  ctx.stroke();

  // Cupped rounded ears angled naturally slightly back
  const earTwitch =
    prey.state === 'pause'
      ? Math.pow(Math.max(0, Math.sin(time * 5.0 + prey.index)), 10) * 0.2
      : Math.sin(prey.phase * 2.4) * 0.05;

  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.translate(7.5 * s, side * 9.8 * s);
    ctx.rotate(side * (-0.38 + earTwitch));
    ctx.fillStyle = coat[1];
    ctx.beginPath();
    ctx.ellipse(0, 0, 5.8 * s, 7.2 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f0a69f';
    ctx.beginPath();
    ctx.ellipse(0.5 * s, 0.2 * side * s, 3.6 * s, 4.6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Glossy dark bead eyes tucked cleanly along the tapered snout
  [-1, 1].forEach((side) => {
    ctx.fillStyle = '#0d1320';
    ctx.beginPath();
    ctx.ellipse(15.2 * s, side * 4.5 * s, 2.2 * s, 1.8 * s, side * 0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(15.9 * s, side * 4.0 * s, 0.72 * s, 0, Math.PI * 2);
    ctx.fill();
  });

  // Sniffing rose-pink nose tip
  const sniff = prey.state === 'pause' ? Math.sin(time * 18) * 0.7 * s : 0;
  ctx.fillStyle = '#ef8d89';
  ctx.beginPath();
  ctx.arc(25.2 * s + sniff * 0.35, sniff * 0.4, 2.4 * s, 0, Math.PI * 2);
  ctx.fill();

  // Fine whiskers sweeping gracefully back
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.56)';
  ctx.lineWidth = 0.95 * s;
  ctx.lineCap = 'round';
  [-1, 1].forEach((side) => {
    for (let w = -1; w <= 1; w++) {
      ctx.beginPath();
      ctx.moveTo(21.0 * s, side * (2.6 + w * 0.9) * s);
      ctx.quadraticCurveTo(
        22.5 * s,
        side * (10.2 + w * 2.2) * s,
        (17.2 + w * 2.4) * s,
        side * (17.5 + w * 2.2) * s
      );
      ctx.stroke();
    }
  });

  ctx.restore();
}

function drawLaser(ctx, prey, time) {
  const s = prey.scale;
  const pal = prey.palette;
  const shimmer = 0.93 + 0.07 * Math.sin(time * 26 + prey.index);

  // Smooth optical motion ribbon (appears naturally when moving, fades cleanly when paused)
  if (prey.trail.length > 1 && prey.speed > 20) {
    ctx.save();
    ctx.lineCap = 'round';
    const motionFade = clamp((prey.speed - 20) / 140, 0, 1);
    for (let i = 1; i < prey.trail.length; i++) {
      const p0 = prey.trail[i - 1];
      const p1 = prey.trail[i];
      const ratio = 1 - i / prey.trail.length;
      ctx.strokeStyle = `${pal.trail} ${(ratio * 0.42 * motionFade).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.4, 11.5 * ratio * s);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Crisp optical laser spot halo
  const outerR = 44 * s * shimmer;
  const halo = ctx.createRadialGradient(prey.x, prey.y, 1.5 * s, prey.x, prey.y, outerR);
  halo.addColorStop(0, pal.mid);
  halo.addColorStop(0.24, pal.outer);
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(prey.x, prey.y, outerR, 0, Math.PI * 2);
  ctx.fill();

  // Bright optical inner bloom + razor-sharp white-hot laser center
  ctx.fillStyle = pal.mid;
  ctx.beginPath();
  ctx.arc(prey.x, prey.y, 11.5 * s * shimmer, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.core;
  ctx.beginPath();
  ctx.arc(prey.x, prey.y, 6.2 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawSpider(ctx, prey, time) {
  const s = prey.scale;

  // Faint silk dragline behind spider
  if (prey.trail.length > 1) {
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 1; i < prey.trail.length; i++) {
      const p0 = prey.trail[i - 1];
      const p1 = prey.trail[i];
      const ratio = 1 - i / prey.trail.length;
      ctx.strokeStyle = `rgba(220, 226, 240, ${(ratio * 0.14).toFixed(3)})`;
      ctx.lineWidth = 0.9 * s;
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
  ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
  ctx.beginPath();
  ctx.ellipse(-2 * s, 5 * s, 20 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // 8 anatomically tapered 3-segment arachnid legs (femur -> tibia -> fine tarsus tip)
  const legDefs = [
    { ax: 7, ay: 3.5, ang1: 0.48, len1: 14, ang2: 0.24, len2: 12, ang3: 0.14, len3: 7, phaseOff: 0 },
    { ax: 4, ay: 4.5, ang1: 1.05, len1: 13.5, ang2: 0.78, len2: 11.5, ang3: 0.95, len3: 6.5, phaseOff: Math.PI },
    { ax: 1, ay: 4.5, ang1: 1.72, len1: 13, ang2: 1.98, len2: 11, ang3: 2.1, len3: 6.5, phaseOff: 0.5 },
    { ax: -2, ay: 4, ang1: 2.3, len1: 15, ang2: 2.62, len2: 13.5, ang3: 2.78, len3: 7.5, phaseOff: Math.PI + 0.5 },
  ];

  const moveAmt = prey.speed > 10 ? 1 : 0;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  [-1, 1].forEach((side) => {
    legDefs.forEach((leg, li) => {
      const stride = moveAmt
        ? Math.sin(prey.phase * 4.0 + leg.phaseOff + (side > 0 ? 0 : Math.PI)) * 0.28
        : Math.sin(time * 2.0 + li * 1.4 + side) * 0.035;

      const x0 = leg.ax * s;
      const y0 = side * leg.ay * s;

      const a1 = side * (leg.ang1 + stride);
      const x1 = x0 + Math.cos(a1) * leg.len1 * s;
      const y1 = y0 + Math.sin(a1) * leg.len1 * s;

      const a2 = side * (leg.ang2 + stride * 1.15);
      const x2 = x1 + Math.cos(a2) * leg.len2 * s;
      const y2 = y1 + Math.sin(a2) * leg.len2 * s;

      const a3 = side * (leg.ang3 + stride * 1.25);
      const x3 = x2 + Math.cos(a3) * leg.len3 * s;
      const y3 = y2 + Math.sin(a3) * leg.len3 * s;

      // Tapered leg segments (femur fuller, tarsus fine)
      const segs = [
        [x0, y0, x1, y1, 2.4 * s],
        [x1, y1, x2, y2, 1.75 * s],
        [x2, y2, x3, y3, 1.1 * s],
      ];
      segs.forEach(([sx0, sy0, sx1, sy1, lw]) => {
        ctx.strokeStyle = '#cfd8e6';
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(sx0, sy0);
        ctx.lineTo(sx1, sy1);
        ctx.stroke();

        ctx.strokeStyle = '#202432';
        ctx.lineWidth = lw * 0.45;
        ctx.stroke();
      });
    });
  });

  // Sculpted orb-weaver abdomen with refined gold-ivory chevron pattern
  const abdGrad = ctx.createRadialGradient(-9 * s, -3.5 * s, 2 * s, -10.5 * s, 0, 14 * s);
  abdGrad.addColorStop(0, '#444a62');
  abdGrad.addColorStop(0.6, '#232736');
  abdGrad.addColorStop(1, '#14161f');
  ctx.fillStyle = abdGrad;
  ctx.beginPath();
  ctx.ellipse(-10.5 * s, 0, 12.0 * s, 9.4 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp symmetric orb-weaver pattern (distinct high-contrast colorways when Prey = 2 or 3)
  const spiderMarks = ['#f4d35e', '#5eead4', '#e2e8f0'];
  ctx.fillStyle = spiderMarks[prey.index % spiderMarks.length];
  ctx.beginPath();
  ctx.moveTo(-4.5 * s, 0);
  ctx.quadraticCurveTo(-9.5 * s, -4.6 * s, -14.5 * s, -2.0 * s);
  ctx.quadraticCurveTo(-11.5 * s, 0, -14.5 * s, 2.0 * s);
  ctx.quadraticCurveTo(-9.5 * s, 4.6 * s, -4.5 * s, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fff5cc';
  ctx.beginPath();
  ctx.arc(-16.5 * s, 0, 1.8 * s, 0, Math.PI * 2);
  ctx.fill();

  // Glossy sculpted cephalothorax
  const cephGrad = ctx.createRadialGradient(6 * s, -2 * s, 1 * s, 5 * s, 0, 8 * s);
  cephGrad.addColorStop(0, '#4c536d');
  cephGrad.addColorStop(1, '#1e2230');
  ctx.fillStyle = cephGrad;
  ctx.beginPath();
  ctx.ellipse(5.2 * s, 0, 7.0 * s, 5.8 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Curved pedipalps
  ctx.strokeStyle = '#cfd8e6';
  ctx.lineWidth = 1.65 * s;
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(10.5 * s, side * 2.4 * s);
    ctx.quadraticCurveTo(15.2 * s, side * 4.4 * s, 16.4 * s, side * 1.8 * s);
    ctx.stroke();
  });

  // Glossy jumping-spider eye cluster
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(11.0 * s, -2.0 * s, 1.45 * s, 0, Math.PI * 2);
  ctx.arc(11.0 * s, 2.0 * s, 1.45 * s, 0, Math.PI * 2);
  ctx.arc(9.6 * s, -4.1 * s, 0.95 * s, 0, Math.PI * 2);
  ctx.arc(9.6 * s, 4.1 * s, 0.95 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawFeather(ctx, prey, time) {
  const s = prey.scale;
  const pal = prey.palette || FEATHER_PALETTES[0];
  const cord = prey.spine;

  // Smooth curved wand silk cord trailing behind the feather
  if (cord.length > 3) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 1; i < cord.length - 1; i++) {
      const ratio = 1 - i / cord.length;
      const x0 = i === 1 ? cord[0].x : (cord[i - 1].x + cord[i].x) * 0.5;
      const y0 = i === 1 ? cord[0].y : (cord[i - 1].y + cord[i].y) * 0.5;
      const x1 = (cord[i].x + cord[i + 1].x) * 0.5;
      const y1 = (cord[i].y + cord[i + 1].y) * 0.5;
      ctx.strokeStyle = `rgba(235, 245, 250, ${(ratio * 0.44).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.8, 1.55 * ratio * s);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cord[i].x, cord[i].y, x1, y1);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Soft luminous glow
  const glowR = 44 * s;
  const glow = ctx.createRadialGradient(prey.x, prey.y, 4 * s, prey.x, prey.y, glowR);
  glow.addColorStop(0, pal.glow);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(prey.x, prey.y, glowR, 0, Math.PI * 2);
  ctx.fill();

  const flutter = Math.sin(time * (prey.state === 'pause' ? 7.2 : 12.5) + prey.index) * 0.13;
  const bend = Math.sin(prey.phase * 1.8) * 2.2 * s;

  ctx.save();
  ctx.translate(prey.x, prey.y);
  ctx.rotate(prey.angle + flutter);

  // Soft floating shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(3 * s, 8 * s, 26 * s, 9.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Organic layered plume built from smooth flowing curves + subtle feather-splits
  const bodyGrad = ctx.createLinearGradient(-16 * s, 0, 30 * s, 0);
  bodyGrad.addColorStop(0, pal.main);
  bodyGrad.addColorStop(0.58, pal.main);
  bodyGrad.addColorStop(1, pal.tip);

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-16 * s, 0);
  // Flowing upper vane with gentle organic curve
  ctx.bezierCurveTo(-10 * s, -11.5 * s, 6 * s, -14.5 * s + bend * 0.5, 29 * s, bend * 0.8);
  // Flowing lower vane
  ctx.bezierCurveTo(6 * s, 14.5 * s + bend * 0.5, -10 * s, 11.5 * s, -16 * s, 0);
  ctx.closePath();
  ctx.fill();

  // Rich individual sweeping feather barbs (tactile, feathery texture!)
  ctx.lineCap = 'round';
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const qx = (-13 + t * 36) * s;
    const qy = (t * t) * bend * 0.7;
    const vaneW = Math.sin(t * Math.PI) * 12.2 * s;
    if (vaneW < 1.5) continue;

    ctx.strokeStyle = i > 7 ? 'rgba(255, 252, 220, 0.45)' : 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1.05 * s;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(qx, qy);
      ctx.quadraticCurveTo(qx + 4 * s, qy + side * vaneW * 0.65, qx + 7.5 * s, qy + side * vaneW);
      ctx.stroke();
    });
  }

  // Soft downy fluff puffs right near the golden bell collar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-13.5 * s, -3.5 * s, 4.2 * s, 2.4 * s, -0.35, 0, Math.PI * 2);
  ctx.ellipse(-13.5 * s, 3.5 * s, 4.2 * s, 2.4 * s, 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Gently curving central quill shaft (rachis)
  ctx.strokeStyle = pal.shaft;
  ctx.lineWidth = 1.9 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-21 * s, 0);
  ctx.quadraticCurveTo(4 * s, bend * 0.35, 27.5 * s, bend * 0.78);
  ctx.stroke();

  // Tiny sculpted golden cat-wand bell with sound slit & specular gleam
  ctx.fillStyle = '#f5c249';
  ctx.beginPath();
  ctx.arc(-18.5 * s, 0, 3.8 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#7c580c';
  ctx.lineWidth = 0.9 * s;
  ctx.beginPath();
  ctx.moveTo(-19.5 * s, -1.8 * s);
  ctx.lineTo(-17.5 * s, 1.8 * s);
  ctx.stroke();

  ctx.fillStyle = '#fff9e6';
  ctx.beginPath();
  ctx.arc(-19.8 * s, -1.3 * s, 1.15 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
