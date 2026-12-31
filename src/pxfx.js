// Built from pixelfx (https://github.com/patch-gg/pixelfx), MIT License, Copyright (c) 2026 Patch.
// Parts adapt Sprite Fusion pixel art VFX (Hugo Duprez, MIT) and Hollow Crown (rehan-remade, MIT). See license.txt.
var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// pixelfx/core/math.js
var TAU = Math.PI * 2;
var clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
var lerp = (a, b, t) => a + (b - a) * t;
var fract = (x) => x - Math.floor(x);
var wrap = (x, m) => (x % m + m) % m;
var seg = (t, t0, t1) => clamp((t - t0) / (t1 - t0));
var smooth = (e0, e1, x) => {
  const t = seg(x, e0, e1);
  return t * t * (3 - 2 * t);
};
var ease = {
  linear: (t) => t,
  inQuad: (t) => t * t,
  outQuad: (t) => 1 - (1 - t) * (1 - t),
  inOutQuad: (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  inCubic: (t) => t * t * t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  inQuart: (t) => t * t * t * t,
  outQuart: (t) => 1 - Math.pow(1 - t, 4),
  inExpo: (t) => t <= 0 ? 0 : Math.pow(2, 10 * t - 10),
  outExpo: (t) => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
  inSine: (t) => 1 - Math.cos(t * Math.PI / 2),
  outSine: (t) => Math.sin(t * Math.PI / 2),
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  inBack: (t, s = 1.70158) => t <= 0 ? 0 : t >= 1 ? 1 : (s + 1) * t * t * t - s * t * t,
  outBack: (t, s = 1.70158) => t <= 0 ? 0 : t >= 1 ? 1 : 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
  outElastic: (t) => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1,
  outBounce: (t) => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  }
};
function hash(...ns) {
  let h = 2654435769;
  for (const n of ns) {
    h = Math.imul(h ^ (n | 0), 2246822507);
    h ^= h >>> 13;
    h = Math.imul(h, 3266489909);
    h ^= h >>> 16;
  }
  return h >>> 0;
}
var rand = (...ns) => hash(...ns) / 4294967296;
var Rng = class {
  constructor(seed = 1) {
    this.s = seed >>> 0 || 1;
  }
  next() {
    let t = this.s = this.s + 1831565813 >>> 0;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
  range(a, b) {
    return a + (b - a) * this.next();
  }
  int(a, b) {
    return Math.floor(this.range(a, b + 1));
  }
  chance(p) {
    return this.next() < p;
  }
  sign() {
    return this.next() < 0.5 ? -1 : 1;
  }
  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }
  /** Roughly normal, mean 0, sd 1. */
  gauss() {
    return (this.next() + this.next() + this.next() + this.next() - 2) * 1.732;
  }
};
var rng = (...ns) => new Rng(hash(...ns));
function noise(x, seed = 0) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(rand(i, seed), rand(i + 1, seed), u) * 2 - 1;
}
function noise2(x, y, seed = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = rand(ix, iy, seed), b = rand(ix + 1, iy, seed), c = rand(ix, iy + 1, seed), d = rand(ix + 1, iy + 1, seed);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy) * 2 - 1;
}
function tileNoise(x, y, px = 0, py = 0, seed = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const x0 = px ? wrap(ix, px) : ix, x1 = px ? wrap(ix + 1, px) : ix + 1;
  const y0 = py ? wrap(iy, py) : iy, y1 = py ? wrap(iy + 1, py) : iy + 1;
  const a = rand(x0, y0, seed), b = rand(x1, y0, seed), c = rand(x0, y1, seed), d = rand(x1, y1, seed);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy) * 2 - 1;
}

// pixelfx/core/color.js
var rgb = (r, g, b) => 255 << 24 | (b & 255) << 16 | (g & 255) << 8 | r & 255;
var red = (c) => c & 255;
var green = (c) => c >>> 8 & 255;
var blue = (c) => c >>> 16 & 255;
function hex(h) {
  if (typeof h === "number") return h;
  let s = h.replace("#", "");
  if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  const v = parseInt(s.slice(0, 6), 16);
  return rgb(v >> 16 & 255, v >> 8 & 255, v & 255);
}
var toHex = (c) => "#" + [red(c), green(c), blue(c)].map((v) => v.toString(16).padStart(2, "0")).join("");
function mix(a, b, t) {
  t = clamp(t);
  return rgb(red(a) + (red(b) - red(a)) * t, green(a) + (green(b) - green(a)) * t, blue(a) + (blue(b) - blue(a)) * t);
}
var scale = (c, k) => rgb(Math.min(255, red(c) * k), Math.min(255, green(c) * k), Math.min(255, blue(c) * k));
var luma = (c) => (0.299 * red(c) + 0.587 * green(c) + 0.114 * blue(c)) / 255;
var ramp = (list) => list.map(hex);
function fit(r, n) {
  r = r.map(hex);
  if (r.length === n) return r;
  return Array.from({ length: n }, (_, i) => r[Math.round(i * (r.length - 1) / Math.max(1, n - 1))]);
}
var PAL = {
  fire: ["#1f0b10", "#4a1118", "#8c1d1c", "#cc3a1a", "#f2701f", "#ffae35", "#ffe27a", "#fff8d6"],
  ember: ["#1a0a0e", "#3d1012", "#701a14", "#a8301a", "#e0561e", "#ff8a2a", "#ffc46a"],
  lava: ["#14060a", "#380a10", "#6e1210", "#ac2410", "#e8501a", "#ff8c2a", "#ffd25a"],
  smoke: ["#0e0c12", "#1d1a22", "#2e2a35", "#433e4b", "#5c5664", "#7b7484", "#a39cab"],
  dust: ["#1c1610", "#33281c", "#4f3f2c", "#6e5a40", "#927a58", "#b89f78", "#dcc8a2"],
  ice: ["#0c1430", "#162c5c", "#1f4f94", "#2f7fcc", "#58b4ec", "#9bdcff", "#d8f4ff", "#ffffff"],
  water: ["#081830", "#0e2e5a", "#14508c", "#1c76bc", "#36a2e0", "#78ccf4", "#c4ecff", "#ffffff"],
  electric: ["#0a0f2e", "#172a78", "#2550d0", "#3f8cff", "#7cc8ff", "#c8f0ff", "#ffffff"],
  volt: ["#24160a", "#5e3a0c", "#a8680f", "#e8a218", "#ffd23c", "#fff08a", "#ffffff"],
  poison: ["#0d1a0c", "#173a14", "#265e18", "#3f8a1e", "#6cb82a", "#a8e04a", "#e0ff8a"],
  holy: ["#2a1c08", "#5a3e10", "#9a6c18", "#d8a428", "#ffd84a", "#fff09a", "#fffbe6", "#ffffff"],
  heal: ["#08201a", "#0f3f2c", "#17663e", "#24924e", "#3ec466", "#7ee88a", "#c8ffc4", "#ffffff"],
  arcane: ["#140a26", "#2b1252", "#481c88", "#6b2cc0", "#9a48ec", "#c684ff", "#ecc8ff", "#ffffff"],
  shadow: ["#050308", "#0f0a18", "#1c1230", "#2c1a4a", "#432468", "#5e3290", "#8048b8", "#a970e0"],
  blood: ["#14040a", "#3a0a14", "#6a101c", "#a01824", "#d42a30", "#ff5a50", "#ff9a8a"],
  earth: ["#140e0a", "#2a1e14", "#47321e", "#69492a", "#8e6638", "#b88a52", "#dcb47c"],
  stone: ["#0e0e12", "#1c1c24", "#2c2c38", "#42424f", "#5c5c6b", "#7d7d8c", "#a4a4b2", "#d0d0da"],
  gold: ["#1e1206", "#4a2c08", "#86520c", "#c48412", "#f0b424", "#ffe066", "#fff6c4", "#ffffff"],
  leaf: ["#0c1a0e", "#163418", "#225224", "#357530", "#4f9a3a", "#7cc048", "#b4e070", "#e4ffb0"],
  wood: ["#160c06", "#2e1a0c", "#4a2c14", "#6a421e", "#8e5c2c", "#b47c40", "#d8a464"],
  metal: ["#0c0e14", "#1c2230", "#2e3648", "#4a5468", "#6e7a90", "#9aa6ba", "#d0d8e6", "#ffffff"],
  bone: ["#1a1814", "#3a352c", "#5e5648", "#8a806c", "#b8ad96", "#e4dcc8", "#fffaf0"],
  neon: ["#1a0516", "#3d0a33", "#701560", "#b0228f", "#f53cd1", "#ff86e6", "#ffd2f6", "#ffffff"],
  cyber: ["#041418", "#08303a", "#0c5260", "#108088", "#18b4b0", "#4ce8d8", "#b4fff0", "#ffffff"],
  matrix: ["#020a04", "#05200c", "#0a3c16", "#106624", "#1a9a34", "#3cd650", "#a4ffa8", "#e8ffe8"],
  candy: ["#ff4a5a", "#ff9a2a", "#ffe03c", "#5ad84a", "#3cc8ff", "#7a6cff", "#f53cd1"],
  night: ["#07060d", "#0c0a18", "#131026", "#1b1734", "#241f44", "#2f2956"]
};
var RAMP = Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, ramp(v)]));
var WHITE = hex("#ffffff");
var BLACK = hex("#000000");
var INK = hex("#0b0a10");
var PATCH = hex("#f53cd1");

// pixelfx/core/particles.js
function cycle(t, period, count, seed, life, fn) {
  for (let i = 0; i < count; i++) {
    const g = rng(seed, i, 911);
    const born = g.next() * period;
    const L = typeof life === "function" ? life(g) : life;
    let age = ((t - born) % period + period) % period;
    for (; age < L; age += period) fn(age, L, rng(seed, i), i);
  }
}

// pixelfx/core/sim.js
var GRAVITY = 950;
var CROSS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
var DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
var HOT = ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"].map(hex);
var FIRE_RAMP = ["#ffffff", "#fff3a6", "#ffe26b", "#ffc23d", "#ff8a2a", "#f2561d", "#c9281f", "#8a1f17", "#4a1712"].map(hex);
var SMOKE_RAMP = ["#7b6f72", "#5d5660", "#433d48", "#2b2630", "#1a171e"].map(hex);
var rampAt = (r, t) => r[Math.min(r.length - 1, Math.max(0, Math.floor(t * r.length)))];
var P = { SPARK: 0, MOTE: 1, STREAK: 2, FLAKE: 3, VAPOUR: 4, DUST: 5, STAR: 6, EMBER: 7, SMOKE: 8, FIRE: 9, BRAND: 10, GRIT: 11 };
var PF = { SMOKES: 1, BIG: 2, BACK: 4 };
var SOFT = /* @__PURE__ */ new Set([P.VAPOUR, P.DUST, P.SMOKE]);
var Particles = class {
  constructor(opts = {}) {
    this.R = opts.rng ?? new Rng(opts.seed ?? 1);
    this.list = [];
    this.t = 0;
    this.ground = opts.ground ?? (() => Infinity);
    this.sparks = (opts.sparks ?? HOT).map(hex);
    this.haze = opts.haze === void 0 ? null : hex(opts.haze);
    this.onLand = opts.onLand ?? null;
  }
  /** delay: seconds before it appears; flag: PF bits. col 0 lets FIRE and SMOKE use their own ramps. */
  spawn(k, x, y, vx, vy, life, col = WHITE, size = 1, delay = 0, flag = 0) {
    this.list.push({ k, x, y, vx, vy, life, max: life, col: col ? hex(col) : 0, size, seed: this.R.next() * 100, delay, flag });
  }
  get count() {
    return this.list.length;
  }
  update(dt) {
    this.t += dt;
    const R4 = this.R, t = this.t;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i];
      if (p.delay > 0) {
        p.delay -= dt;
        continue;
      }
      if ((p.life -= dt) <= 0) {
        if (p.k === P.FIRE && p.flag & PF.SMOKES) {
          const big = p.flag & PF.BIG;
          this.spawn(P.SMOKE, p.x, p.y, p.vx * 0.6, p.vy * 0.6 - 6, big ? R4.range(1.3, 2.3) : R4.range(0.8, 1.4), 0, p.size * (big ? 0.85 : 0.7), 0, big ? PF.BIG : 0);
        }
        this.list.splice(i, 1);
        continue;
      }
      switch (p.k) {
        case P.FIRE:
          p.vy -= 95 * dt;
          p.vx += Math.sin(t * 17 + p.seed) * 30 * dt;
          p.vx -= p.vx * 5 * dt;
          p.vy -= p.vy * 3.2 * dt;
          break;
        case P.GRIT: {
          p.vy += GRAVITY * dt;
          p.vx -= p.vx * 0.8 * dt;
          const g = this.ground(p.x), ny = p.y + p.vy * dt;
          p.x += p.vx * dt;
          if (p.vy > 0 && p.y <= g && ny >= g) {
            p.y = g - 0.25;
            if (p.vy > 130 && R4.chance(0.4)) p.vy = -p.vy * 0.25, p.vx = p.vx * 0.5 + R4.range(-10, 10);
            else p.vx = p.vy = 0, p.life = Math.min(p.life, 0.5);
          } else p.y = ny;
          continue;
        }
        case P.BRAND: {
          p.vy += GRAVITY * 0.8 * dt;
          p.vx -= p.vx * 0.9 * dt;
          if (R4.chance(0.9 * Math.min(1, dt * 60))) this.spawn(P.FIRE, p.x, p.y, p.vx * 0.1 + R4.range(-7, 7), p.vy * 0.1 - 10, R4.range(0.16, 0.32), 0, R4.range(0.9, 1.7) * (0.5 + p.life / p.max * 0.6), 0, R4.chance(0.4) ? PF.SMOKES : 0);
          const g = this.ground(p.x), ny = p.y + p.vy * dt;
          p.x += p.vx * dt;
          if (p.vy > 0 && p.y <= g && ny >= g) {
            this.onLand?.(p.x, g);
            this.list.splice(i, 1);
          } else p.y = ny;
          continue;
        }
        case P.SPARK: {
          p.vy += GRAVITY * 0.45 * dt;
          p.vx -= p.vx * 2.2 * dt;
          p.vy -= p.vy * 2.2 * dt;
          const g = this.ground(p.x), ny = p.y + p.vy * dt;
          p.x += p.vx * dt;
          if (p.vy > 0 && p.y <= g && ny >= g) p.vy = -p.vy * 0.45, p.vx *= 0.7, p.y = g - 0.25;
          else p.y = ny;
          continue;
        }
        case P.STREAK:
          p.vx += p.vx * 3 * dt, p.vy += p.vy * 3 * dt;
          break;
        case P.FLAKE:
          p.vx -= p.vx * 2.2 * dt;
          p.vy -= p.vy * 2.2 * dt - 35 * dt;
          p.x += Math.sin(this.t * 2.5 + p.seed) * 7 * dt;
          break;
        case P.EMBER:
          p.vy += (-30 + Math.sin(t * 3 + p.seed) * 20) * dt;
          p.vx += Math.cos(t * 2.3 + p.seed) * 45 * dt;
          p.vx -= p.vx * 1.6 * dt;
          p.vy -= p.vy * 1.6 * dt;
          break;
        case P.SMOKE: {
          const big = p.flag & PF.BIG;
          p.vy -= (big ? 23 : 16) * dt;
          p.vx += Math.sin(t * 1.3 + p.seed) * 8 * dt;
          p.vx -= p.vx * 1.6 * dt;
          p.vy -= p.vy * 1.2 * dt;
          break;
        }
        case P.MOTE:
          p.vx -= p.vx * 0.6 * dt;
          p.vy -= p.vy * 0.6 * dt;
          break;
        default: {
          const drag = SOFT.has(p.k) ? 4 : 1.6;
          p.vx -= p.vx * drag * dt;
          p.vy -= p.vy * drag * dt + 5 * dt;
        }
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }
  draw(p, layer) {
    for (const q of this.list) {
      if (q.delay > 0) continue;
      if (layer && (SOFT.has(q.k) || q.flag & PF.BACK ? "back" : "front") !== layer) continue;
      const k = q.life / q.max, x = q.x, y = q.y, sp = Math.hypot(q.vx, q.vy) || 1, ux = q.vx / sp, uy = q.vy / sp;
      switch (q.k) {
        case P.SPARK: {
          const S = this.sparks, head2 = k > 0.6 ? S[0] : k > 0.3 ? S[1] : S[2], len2 = Math.min(9, 1 + sp * 0.022);
          p.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.4, y - uy * len2 * 0.4, k > 0.5 ? head2 : S[S.length - 1]);
          p.line(x - ux * len2 * 0.45, y - uy * len2 * 0.45, x, y, head2);
          p.glow(x, y, 3, head2, 0.45 * k);
          break;
        }
        case P.MOTE: {
          const len2 = Math.min(16, 0.5 + sp * 0.026) * q.size, a = k < 0.35 ? k / 0.35 : 1;
          p.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.35, y - uy * len2 * 0.35, scale(q.col, 0.55), a);
          p.line(x - ux * len2 * 0.4, y - uy * len2 * 0.4, x, y, q.col, a);
          p.glow(x, y, 2.5 + q.size, q.col, 0.4 * k);
          break;
        }
        case P.STREAK: {
          const L = clamp(sp / 30, 1, 7);
          for (let d = L; d >= 0; d -= 0.5) p.dot(x - ux * d, y - uy * d, d < 1 ? WHITE : d < L * 0.5 ? q.col : scale(q.col, 0.6), d < L * 0.5 ? 1 : 1.2 - d / L);
          p.glow(x, y, 4, q.col, 0.4);
          break;
        }
        case P.FLAKE: {
          const a = Math.min(1, k * 3);
          p.dot(x, y, q.col, a);
          if (q.size > 1.3) for (const [dx, dy] of CROSS) p.dot(x + dx, y + dy, scale(q.col, 0.8), a * 0.8);
          break;
        }
        case P.VAPOUR: {
          const r = q.size * (0.6 + (1 - k) * 0.9);
          p.disc(x, y, r, q.col, Math.pow(k, 1.3) * 0.45);
          if (this.haze) p.glow(x, y, r * 1.8, this.haze, 0.16 * k);
          break;
        }
        case P.DUST:
          p.disc(x, y, q.size * (0.6 + (1 - k) * 0.9), q.col, Math.pow(k, 1.3) * 0.7);
          break;
        case P.SMOKE: {
          const age = 1 - k, big = q.flag & PF.BIG;
          const r = q.size * (0.65 + Math.min(1, age * 2.5) * 0.45 + age * (big ? 0.5 : 0.4));
          const a = Math.min(1, age * 12) * Math.min(1, k * 2.4) * (big ? 0.7 : 0.58);
          const c = q.col ? mix(q.col, rampAt(SMOKE_RAMP, age), age) : rampAt(SMOKE_RAMP, age * 1.05);
          p.disc(x, y, r, c, a * 0.45);
          p.disc(x + r * 0.05, y + r * 0.06, r * 0.74, c, a * 0.62);
          if (age < 0.5) p.disc(x - r * 0.22, y - r * 0.3, r * 0.5, mix(c, WHITE, 0.12), a * 0.4 * (1 - age * 2));
          break;
        }
        case P.FIRE: {
          const age = 1 - k, heat2 = Math.min(0.999, Math.pow(age, 0.62) + q.seed % 1 * 0.1), F = FIRE_RAMP, n = F.length;
          const idx = Math.min(n - 2, Math.floor(heat2 * (n - 1)));
          const r = q.size * (0.55 + 0.45 * Math.min(1, age * 7)) * (1 - age * 0.55), c = F[idx];
          if (idx >= n - 2) p.disc(x, y, r, c, Math.min(1, k * 3) * 0.85);
          else {
            p.circle(x, y, r, F[Math.min(n - 1, idx + 2)]);
            p.circle(x - r * 0.16, y - r * 0.22, r * 0.78, c);
            if (r > 1.6) p.circle(x, y - r * 0.9, r * 0.42, c);
            if (idx <= 3 && r > 1.8) p.circle(x - r * 0.28, y - r * 0.34, r * 0.36, F[Math.max(0, idx - 1)]);
            if (idx < 6) p.glow(x, y, r * 2.4 + 2, c, 0.18 * k);
          }
          break;
        }
        case P.BRAND:
          p.circle(x, y, 1.6, HOT[3]);
          p.px(x, y, Math.sin(this.t * 40 + q.seed) > 0 ? HOT[0] : HOT[1]);
          p.px(x + 1, y, HOT[1]);
          p.glow(x, y, 7, HOT[2], 0.45);
          break;
        case P.GRIT:
          if (k > 0.25 || k * 4 > 0.5) {
            p.px(x, y, q.col);
            if (q.size >= 2) p.px(x + 1, y, q.col), p.px(x, y + 1, scale(q.col, 0.8)), p.px(x + 1, y + 1, scale(q.col, 0.7));
          }
          break;
        case P.EMBER: {
          const c = k > 0.6 ? this.sparks[0] : k > 0.3 ? this.sparks[1] : this.sparks[2];
          if (k < 0.25 && Math.sin(this.t * 40 + q.seed) < 0) break;
          p.px(x, y, c);
          if (q.size > 1.5) p.px(x, y + 1, this.sparks[this.sparks.length - 1]);
          p.glow(x, y, 3 + q.size, c, 0.35 * k);
          break;
        }
        default: {
          const tw = 0.6 + 0.4 * Math.sin(this.t * (8 + q.seed % 5) + q.seed);
          if (q.size < 1) {
            if (tw * k > 0.25) p.px(x, y, tw > 0.8 ? WHITE : q.col);
            p.glow(x, y, 3, q.col, 0.4 * k * tw);
            break;
          }
          sparkle(p, x, y, q.size * tw * Math.min(1, k * 3), q.col, scale(q.col, 0.75), 0.5 * k * tw);
        }
      }
    }
  }
};
var Blazes = class {
  constructor(ps) {
    this.ps = ps;
    this.list = [];
  }
  add(x, y, life, power) {
    this.list.push({ x, y, life, max: life, acc: this.ps.R.next(), power });
  }
  get count() {
    return this.list.length;
  }
  update(dt) {
    const ps = this.ps, R4 = ps.R;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const b = this.list[i];
      if ((b.life -= dt) <= 0) {
        this.list.splice(i, 1);
        continue;
      }
      const k = b.life / b.max, intensity = b.power * (k > 0.7 ? 1 : 0.35 + k / 0.7 * 0.65);
      for (b.acc += dt * (6 + 16 * intensity); b.acc > 1; b.acc--) {
        const s = R4.range(1.2, 2.8) * intensity;
        ps.spawn(P.FIRE, b.x + R4.range(-1.5, 1.5), b.y - s * 0.6, R4.range(-6, 6), R4.range(-30, -12), R4.range(0.28, 0.6), 0, s, 0, PF.BACK | (R4.chance(0.3) ? PF.SMOKES : 0));
        if (R4.chance(0.06)) ps.spawn(P.EMBER, b.x, b.y - 1.5, R4.range(-15, 15), R4.range(-45, -15), R4.range(0.6, 1.4), HOT[2], 1, 0, PF.BACK);
      }
    }
  }
  drawBack(p) {
    for (const b of this.list) {
      const k = b.life / b.max;
      p.px(b.x, b.y, k > 0.4 ? Math.sin(b.life * 31 + b.x) > 0 ? HOT[1] : HOT[2] : HOT[3]);
      p.glow(b.x, b.y, 6 + 5 * k * b.power, HOT[2], 0.3 * k * b.power);
    }
  }
};
var B = { SHARD: 0, CHUNK: 1, DRIP: 2 };
var Bits = class {
  constructor(opts = {}) {
    this.list = [];
    this.ground = opts.ground ?? (() => Infinity);
  }
  add(b) {
    const life = b.life ?? 1;
    this.list.push({ kind: B.SHARD, vx: 0, vy: 0, a: 0, va: 0, s: 1, c: WHITE, g: 1, drag: 0, bounce: 0, rest: false, ...b, life, max: life });
  }
  get count() {
    return this.list.length;
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const b = this.list[i];
      if ((b.life -= dt) <= 0) {
        this.list.splice(i, 1);
        continue;
      }
      if (b.rest) continue;
      b.vy += GRAVITY * b.g * dt;
      b.vx -= b.vx * b.drag * dt;
      b.vy -= b.vy * b.drag * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += b.va * dt;
      const floor = this.ground(b.x), sp = b.vy;
      if (b.g <= 0 || b.y < floor || sp <= 0) continue;
      b.y = floor - 0.01;
      if (b.kind === B.DRIP) b.life = 0;
      else if (b.bounce > 0 && sp > 70) b.vy = -sp * b.bounce, b.vx *= 0.7, b.va *= 0.6;
      else b.rest = true, b.vx = b.vy = 0;
    }
  }
  draw(p) {
    for (const b of this.list) {
      const a = Math.min(1, b.life / 0.4), ca = Math.cos(b.a), sa = Math.sin(b.a);
      if (b.kind === B.SHARD) {
        for (let d = -b.s / 2; d <= b.s / 2; d += 0.5) p.dot(b.x + ca * d, b.y + sa * d, d > b.s / 2 - 0.6 ? WHITE : hex(b.c), a);
      } else if (b.kind === B.DRIP) {
        p.dot(b.x, b.y, hex(b.c), a);
        p.dot(b.x, b.y - 1, hex(b.c), a * 0.5);
      } else {
        const R4 = (b.ramp ?? ["#1c2030", "#3a4a66", "#6e86a8", "#a8c0dc", "#e8f2ff"]).map(hex), n = R4.length;
        const x = Math.round(b.x), y = Math.round(b.y), r = Math.ceil(b.s) + 1;
        for (let py = -r; py <= r; py++)
          for (let px = -r; px <= r; px++) {
            const u = (px + 0.5) * ca + (py + 0.5) * sa, v = -(px + 0.5) * sa + (py + 0.5) * ca;
            const d = Math.abs(u) / b.s + Math.abs(v) / (b.s * 0.62);
            if (d > 1.3) continue;
            p.dot(x + px, y + py, d > 1 ? R4[0] : v < 0 ? u < 0 ? R4[n - 1] : R4[n - 2] : u < 0 ? R4[n - 3] : R4[Math.max(1, n - 4)], a);
          }
      }
    }
  }
};
var Lights = class {
  constructor() {
    this.list = [];
  }
  add(x, y, r, color, k, life) {
    this.list.push({ x, y, r, color: hex(color), k, life, max: life });
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) if ((this.list[i].life -= dt) <= 0) this.list.splice(i, 1);
  }
  draw(p) {
    for (const l of this.list) {
      const k = l.life / l.max;
      p.glow(l.x, l.y, l.r * (0.55 + 0.45 * k), l.color, l.k * k * k);
    }
  }
};
function sparkle(p, x, y, arm, c, tip = c, k = 0.6) {
  const n = Math.round(arm);
  if (n < 1) return;
  const X = Math.floor(x), Y = Math.floor(y);
  for (let d = 1; d <= n; d++) {
    const cc = d > n * 0.6 ? tip : c;
    for (const [dx, dy] of CROSS) p.px(X + dx * d, Y + dy * d, cc);
  }
  if (n >= 3) for (const [dx, dy] of DIAG) p.px(X + dx, Y + dy, c);
  if (n >= 6) for (const [dx, dy] of DIAG) p.px(X + dx * 2, Y + dy * 2, tip);
  p.px(X, Y, WHITE);
  p.glow(x, y, 4 + n * 2, c, k);
}
function flare(p, x, y, L, k, ramp2) {
  if (L < 1) return;
  const R4 = ramp2.map(hex), n = R4.length;
  for (let i = 0; i < 8; i++) {
    const an = i * Math.PI / 4, len2 = i % 4 === 0 ? L : i % 2 === 0 ? L * 0.6 : L * 0.3, ca = Math.cos(an), sa = Math.sin(an);
    for (let d = 0; d <= len2; d += 0.5) {
      const u = d / len2;
      p.dot(x + ca * d, y + sa * d, u < 0.35 ? WHITE : u < 0.7 ? R4[n - 2] : R4[n - 3], u < 0.6 ? 1 : k * 1.5 * (1 - u) + 0.2);
    }
  }
}
function band(p, cx, cy, r, sy, th, k, ramp2, keep2 = () => true, hot = false) {
  if (r <= 0 || k <= 0) return;
  const R4 = ramp2.map(hex), n = R4.length;
  for (let j = 0, m = Math.ceil(r * TAU * 1.2); j < m; j++) {
    const ang = j / m * TAU, ca = Math.cos(ang), sa = Math.sin(ang);
    if (!keep2(ang)) continue;
    for (let o = th; o >= 0; o -= 0.5) {
      const u = o / th, c = u < 0.15 ? hot ? WHITE : R4[n - 1] : u < 0.4 ? R4[n - 2] : u < 0.7 ? R4[n - 3] : R4[n - 4];
      p.dot(cx + ca * (r - o), cy + sa * (r - o) * sy, c, k * (u < 0.4 ? 1.2 : 1.15 - u));
    }
  }
}
function crystal(p, x, base, h, w, lean, ramp2, opts = {}) {
  if (h < 1.5) return;
  const R4 = ramp2.map(hex), n = R4.length, C = (i) => R4[Math.max(0, n - 1 - i)];
  const a = opts.a ?? 1, top = base - h, ridge0 = x - w * 0.14, glint = opts.glint ?? -1;
  const inside = (px, py) => {
    const u = (base - (py + 0.5)) / h;
    return u >= 0 && u <= 1 && Math.abs(px + 0.5 - (x + lean * u)) <= w / 2 * (1 - u) + 0.35;
  };
  for (let py = Math.floor(top) - 1; py < Math.ceil(base); py++)
    for (let px = Math.floor(x - w / 2 - Math.abs(lean) - 2); px <= Math.ceil(x + w / 2 + Math.abs(lean) + 2); px++) {
      if (!inside(px, py)) {
        if (inside(px - 1, py) || inside(px + 1, py) || inside(px, py + 1) || inside(px, py - 1) && py < base - 1) p.dot(px, py, R4[0], a);
        continue;
      }
      if (opts.white) {
        p.dot(px, py, WHITE, a);
        continue;
      }
      const u = (base - (py + 0.5)) / h, rx = ridge0 + (x + lean - ridge0) * u, c = x + lean * u, hw = w / 2 * (1 - u) + 0.35, fx = px + 0.5;
      let col = u > 0.9 ? WHITE : Math.abs(fx - rx) < 0.55 ? C(1) : fx < rx ? fx - (c - hw) < 1 ? C(1) : (fx - (c - hw)) / Math.max(1, rx - (c - hw)) > 0.55 ? C(2) : C(3) : c + hw - fx < 1.2 ? C(Math.min(n - 2, 6)) : (fx - rx) / Math.max(1, c + hw - rx) > 0.5 ? C(5) : C(4);
      if (glint >= 0 && fx <= rx + 0.6) {
        const g = Math.abs(u - glint);
        if (g < 0.05) col = WHITE;
        else if (g < 0.1) col = C(1);
      }
      p.dot(px, py, col, a);
    }
}

// pixelfx/core/font.js
var MINI = {
  A: ".#.|#.#|###|#.#|#.#",
  B: "##.|#.#|##.|#.#|##.",
  C: ".##|#..|#..|#..|.##",
  D: "##.|#.#|#.#|#.#|##.",
  E: "###|#..|##.|#..|###",
  F: "###|#..|##.|#..|#..",
  G: ".##|#..|#.#|#.#|.##",
  H: "#.#|#.#|###|#.#|#.#",
  I: "###|.#.|.#.|.#.|###",
  J: "..#|..#|..#|#.#|.#.",
  K: "#.#|#.#|##.|#.#|#.#",
  L: "#..|#..|#..|#..|###",
  M: "#.#|###|###|#.#|#.#",
  N: "##.|#.#|#.#|#.#|#.#",
  O: ".#.|#.#|#.#|#.#|.#.",
  P: "##.|#.#|##.|#..|#..",
  Q: ".#.|#.#|#.#|##.|.##",
  R: "##.|#.#|##.|#.#|#.#",
  S: ".##|#..|.#.|..#|##.",
  T: "###|.#.|.#.|.#.|.#.",
  U: "#.#|#.#|#.#|#.#|###",
  V: "#.#|#.#|#.#|#.#|.#.",
  W: "#.#|#.#|###|###|#.#",
  X: "#.#|#.#|.#.|#.#|#.#",
  Y: "#.#|#.#|.#.|.#.|.#.",
  Z: "###|..#|.#.|#..|###",
  0: "###|#.#|#.#|#.#|###",
  1: ".#.|##.|.#.|.#.|###",
  2: "##.|..#|.#.|#..|###",
  3: "##.|..#|.#.|..#|##.",
  4: "#.#|#.#|###|..#|..#",
  5: "###|#..|##.|..#|##.",
  6: ".##|#..|###|#.#|###",
  7: "###|..#|.#.|.#.|.#.",
  8: "###|#.#|###|#.#|###",
  9: "###|#.#|###|..#|##.",
  "+": "...|.#.|###|.#.|...",
  "-": "...|...|###|...|...",
  "!": "#|#|#|.|#",
  "?": "##.|..#|.#.|...|.#.",
  ".": ".|.|.|.|#",
  ",": "..|..|..|.#|#.",
  ":": ".|#|.|#|.",
  "/": "..#|..#|.#.|#..|#..",
  "%": "#.#|..#|.#.|#..|#.#",
  x: "...|#.#|.#.|#.#|...",
  "*": "#.#|.#.|#.#|...|...",
  "'": "#|#|.|.|.",
  "(": ".#|#.|#.|#.|.#",
  ")": "#.|.#|.#|.#|#.",
  "<": "..#|.#.|#..|.#.|..#",
  ">": "#..|.#.|..#|.#.|#..",
  "=": "...|###|...|###|...",
  _: "...|...|...|...|###",
  "#": "#.#|###|#.#|###|#.#"
};
var BIG = {
  A: ".###.|#...#|#...#|#####|#...#|#...#|#...#",
  B: "####.|#...#|#...#|####.|#...#|#...#|####.",
  C: ".###.|#...#|#....|#....|#....|#...#|.###.",
  D: "####.|#...#|#...#|#...#|#...#|#...#|####.",
  E: "#####|#....|#....|####.|#....|#....|#####",
  F: "#####|#....|#....|####.|#....|#....|#....",
  G: ".###.|#...#|#....|#.###|#...#|#...#|.####",
  H: "#...#|#...#|#...#|#####|#...#|#...#|#...#",
  I: "###|.#.|.#.|.#.|.#.|.#.|###",
  J: "..###|...#.|...#.|...#.|...#.|#..#.|.##..",
  K: "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#",
  L: "#....|#....|#....|#....|#....|#....|#####",
  M: "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#",
  N: "#...#|#...#|##..#|#.#.#|#..##|#...#|#...#",
  O: ".###.|#...#|#...#|#...#|#...#|#...#|.###.",
  P: "####.|#...#|#...#|####.|#....|#....|#....",
  Q: ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#",
  R: "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
  S: ".####|#....|#....|.###.|....#|....#|####.",
  T: "#####|..#..|..#..|..#..|..#..|..#..|..#..",
  U: "#...#|#...#|#...#|#...#|#...#|#...#|.###.",
  V: "#...#|#...#|#...#|#...#|#...#|.#.#.|..#..",
  W: "#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.",
  X: "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
  Y: "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..",
  Z: "#####|....#|...#.|..#..|.#...|#....|#####",
  0: ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.",
  1: ".#.|##.|.#.|.#.|.#.|.#.|###",
  2: ".###.|#...#|....#|...#.|..#..|.#...|#####",
  3: "#####|...#.|..#..|...#.|....#|#...#|.###.",
  4: "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.",
  5: "#####|#....|####.|....#|....#|#...#|.###.",
  6: "..##.|.#...|#....|####.|#...#|#...#|.###.",
  7: "#####|....#|...#.|..#..|.#...|.#...|.#...",
  8: ".###.|#...#|#...#|.###.|#...#|#...#|.###.",
  9: ".###.|#...#|#...#|.####|....#|...#.|.##..",
  "!": "#|#|#|#|#|.|#",
  "?": ".###.|#...#|....#|...#.|..#..|.....|..#..",
  "+": ".....|..#..|..#..|#####|..#..|..#..|.....",
  "-": "....|....|....|####|....|....|....",
  ".": ".|.|.|.|.|.|#",
  ",": "..|..|..|..|..|.#|#.",
  ":": ".|.|#|.|.|#|.",
  "/": "....#|....#|...#.|..#..|.#...|#....|#....",
  "%": "##...|##..#|...#.|..#..|.#...|#..##|...##",
  x: ".....|.....|#...#|.#.#.|..#..|.#.#.|#...#",
  "*": ".....|..#..|#.#.#|.###.|#.#.#|..#..|.....",
  "'": "#|#|.|.|.|.|.",
  "<": "...#|..#.|.#..|#...|.#..|..#.|...#",
  ">": "#...|.#..|..#.|...#|..#.|.#..|#...",
  "=": "....|....|####|....|####|....|....",
  "(": "..#|.#.|#..|#..|#..|.#.|..#",
  ")": "#..|.#.|..#|..#|..#|.#.|#..",
  "#": ".#.#.|.#.#.|#####|.#.#.|#####|.#.#.|.#.#."
};
function build(table, h) {
  const out = {};
  for (const [ch, src] of Object.entries(table)) {
    const rows = src.split("|");
    out[ch] = { w: rows[0].length, rows: rows.map((r) => [...r].map((c) => c === "#")) };
    if (rows.length !== h) throw new Error(`glyph ${ch} has ${rows.length} rows, expected ${h}`);
  }
  return out;
}
var FONTS = {
  mini: { h: 5, space: 2, gap: 1, glyphs: build(MINI, 5) },
  big: { h: 7, space: 3, gap: 1, glyphs: build(BIG, 7) }
};
function textWidth(str, font = "mini") {
  const F = FONTS[font];
  let w = 0;
  for (const ch of String(str)) {
    const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()];
    w += (g ? g.w : F.space) + F.gap;
  }
  return Math.max(0, w - F.gap);
}
function rasterText(str, font, plot2) {
  const F = FONTS[font];
  let x = 0;
  for (const ch of String(str)) {
    const g = F.glyphs[ch] ?? F.glyphs[ch.toUpperCase()];
    if (!g) {
      x += F.space + F.gap;
      continue;
    }
    for (let r = 0; r < F.h; r++) for (let c = 0; c < g.w; c++) if (g.rows[r][c]) plot2(x + c, r);
    x += g.w + F.gap;
  }
}

// pixelfx/core/painter.js
var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
var OUT = { c: 0, a: 1, l: 0, k: 0 };
var sprites = /* @__PURE__ */ new WeakMap();
var call = (v, ...args) => typeof v === "function" ? v(...args) : v;
var Painter = class {
  constructor(frame2) {
    this.frame = frame2;
    this.reset();
  }
  /** Re-read the frame and clear placement, fade and light strength. */
  reset() {
    const f = this.frame;
    this.w = f.w;
    this.h = f.h;
    this.ox = f.ox | 0;
    this.oy = f.oy | 0;
    this.C = f.color;
    this.L = f.light;
    this.lo = f.lo;
    this.hi = f.hi;
    this.tx = 0;
    this.ty = 0;
    this.fx = 1;
    this.cs = 1;
    this.sn = 0;
    this.fade = 1;
    this.lightK = 1;
    this.layer = "front";
    return this;
  }
  /** Put the effect's origin at (x, y) in frame space, mirrored if flip, rotated by angle (radians). */
  place(x, y, flip = false, angle = 0) {
    this.tx = x;
    this.ty = y;
    this.fx = flip ? -1 : 1;
    this.cs = Math.cos(angle);
    this.sn = Math.sin(angle);
    return this;
  }
  // ---- transforms: local (effect) space <-> screen (frame) space
  toX(x, y) {
    return this.tx + x * this.fx * this.cs - y * this.sn;
  }
  toY(x, y) {
    return this.ty + x * this.fx * this.sn + y * this.cs;
  }
  fromX(sx, sy) {
    const dx = sx - this.tx, dy = sy - this.ty;
    return (dx * this.cs + dy * this.sn) * this.fx;
  }
  fromY(sx, sy) {
    const dx = sx - this.tx, dy = sy - this.ty;
    return -dx * this.sn + dy * this.cs;
  }
  // the screen pixel of the local pixel cell holding (x, y): mirrors and rotations land on whole cells
  cellX(x, y) {
    return Math.floor(this.toX(Math.floor(x) + 0.5, Math.floor(y) + 0.5));
  }
  cellY(x, y) {
    return Math.floor(this.toY(Math.floor(x) + 0.5, Math.floor(y) + 0.5));
  }
  // ---- raw writes, screen space, whole pixels. Color 0 means "nothing": it never erases what's there.
  put(sx, sy, c, a = 1) {
    if (!c) return;
    a *= this.fade;
    if (a < 1 && a <= BAYER[(sy & 3) << 2 | sx & 3]) return;
    const x = sx - this.ox, y = sy - this.oy;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.C[y * this.w + x] = c;
    this.mark(x, y);
  }
  add(sx, sy, c, k = 1) {
    k *= this.fade * this.lightK;
    if (k <= 4e-3) return;
    const x = sx - this.ox, y = sy - this.oy;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x, d = this.L[i];
    const r = Math.min(255, (d & 255) + (c & 255) * k) | 0;
    const g = Math.min(255, (d >>> 8 & 255) + (c >>> 8 & 255) * k) | 0;
    const b = Math.min(255, (d >>> 16 & 255) + (c >>> 16 & 255) * k) | 0;
    this.L[i] = 255 << 24 | b << 16 | g << 8 | r;
    this.mark(x, y);
  }
  /**
   * Blend a color over what's there at alpha a (0..1), keeping the result's own alpha: soft smoke, vapour and
   * mist. Use dithered dot() for hard pixel fades and blend() for translucent volumes.
   */
  blendPx(sx, sy, c, a) {
    a *= this.fade;
    if (!c || a <= 4e-3) return;
    const x = sx - this.ox, y = sy - this.oy;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x, d = this.C[i], da = (d >>> 24) / 255, oa = a + da * (1 - a), k = a / oa;
    const ch = (s) => (c >>> s & 255) * k + (d >>> s & 255) * (1 - k) & 255;
    this.C[i] = (oa * 255 & 255) << 24 | ch(16) << 16 | ch(8) << 8 | ch(0);
    this.mark(x, y);
  }
  /* NGHỊCH: how far each row is written, so that clearing and folding the light walk only there (Ahn 31/12: lag) */
  mark(x, y) {
    if (x < this.lo[y]) this.lo[y] = x;
    if (x > this.hi[y]) this.hi[y] = x;
  }
  /** Translucent pixel at a local point. */
  blend(x, y, c, a) {
    this.blendPx(this.cellX(x, y), this.cellY(x, y), c, a);
  }
  /** A translucent disc: puffs of smoke, vapour, dust. c and a may be functions of (d: 0 center..1 rim, angle). */
  disc(cx, cy, r, c, a) {
    if (r < 0.5) return this.blend(cx, cy, call(c, 0, 0), call(a, 0, 0));
    this.each(cx - r, cy - r, cx + r, cy + r, (x, y, sx, sy) => {
      const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
      if (d2 > r * r) return;
      const d = Math.sqrt(d2) / r, ang = Math.atan2(dy, dx);
      this.blendPx(sx, sy, call(c, d, ang), call(a, d, ang));
    });
  }
  /** Read back the color under a local point (0 if empty). */
  get(x, y) {
    const sx = this.cellX(x, y) - this.ox, sy = this.cellY(x, y) - this.oy;
    return sx < 0 || sy < 0 || sx >= this.w || sy >= this.h ? 0 : this.C[sy * this.w + sx];
  }
  // ---- pixels
  /** One opaque pixel. */
  px(x, y, c) {
    this.put(this.cellX(x, y), this.cellY(x, y), c, 1);
  }
  /** One pixel at alpha a (0..1), faded by ordered dither. */
  dot(x, y, c, a = 1) {
    if (a > 0) this.put(this.cellX(x, y), this.cellY(x, y), c, a);
  }
  /** Add light to one pixel. */
  light(x, y, c, k = 1) {
    this.add(this.cellX(x, y), this.cellY(x, y), c, k);
  }
  /**
   * Visit every screen pixel whose center falls in the local box [x0, x1] x [y0, y1], with that center in
   * local space: fn(lx, ly, sx, sy). The basis of every filled shape, so shapes mirror and rotate exactly.
   */
  each(x0, y0, x1, y1, fn) {
    let ax = Infinity, bx = -Infinity, ay = Infinity, by = -Infinity;
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, sx = this.toX(x, y), sy = this.toY(x, y);
      if (sx < ax) ax = sx;
      if (sx > bx) bx = sx;
      if (sy < ay) ay = sy;
      if (sy > by) by = sy;
    }
    const sx0 = Math.max(Math.floor(ax), this.ox), sx1 = Math.min(Math.ceil(bx), this.ox + this.w - 1);
    const sy0 = Math.max(Math.floor(ay), this.oy), sy1 = Math.min(Math.ceil(by), this.oy + this.h - 1);
    for (let sy = sy0; sy <= sy1; sy++)
      for (let sx = sx0; sx <= sx1; sx++) {
        const cx = sx + 0.5, cy = sy + 0.5;
        fn(this.fromX(cx, cy), this.fromY(cx, cy), sx, sy);
      }
  }
  /**
   * A pixel shader over a local box. fn(x, y, out) returns a color, or sets out.c (color), out.a (alpha),
   * out.l (light color, defaults to out.c) and out.k (light amount). Return nothing to leave the pixel alone.
   */
  shade(x0, y0, x1, y1, fn) {
    const o = OUT;
    this.each(x0, y0, x1, y1, (lx, ly, sx, sy) => {
      o.c = 0;
      o.a = 1;
      o.l = 0;
      o.k = 0;
      const c = fn(lx, ly, o) || o.c;
      if (c) this.put(sx, sy, c, o.a);
      if (o.k > 0) this.add(sx, sy, o.l || c, o.k);
    });
  }
  // ---- shapes. Colors (c) and alphas (a) can be numbers or functions of the shape's own coordinates.
  /** 1 px line. c and a may be functions of u (0 at the start, 1 at the end). */
  line(x0, y0, x1, y1, c, a = 1) {
    let sx = this.cellX(x0, y0), sy = this.cellY(x0, y0);
    const ex = this.cellX(x1, y1), ey = this.cellY(x1, y1);
    const dx = Math.abs(ex - sx), dy = -Math.abs(ey - sy), stepx = sx < ex ? 1 : -1, stepy = sy < ey ? 1 : -1;
    const n = Math.max(dx, -dy) || 1, fc = typeof c === "function", fa = typeof a === "function";
    let err = dx + dy, i = 0;
    for (; ; ) {
      const u = i++ / n;
      this.put(sx, sy, fc ? c(u) : c, fa ? a(u) : a);
      if (sx === ex && sy === ey) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        sx += stepx;
      }
      if (e2 <= dx) {
        err += dx;
        sy += stepy;
      }
    }
  }
  /** Lines through a list of points [[x, y], ...]. */
  polyline(pts, c, a = 1) {
    for (let i = 1; i < pts.length; i++) this.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, a);
  }
  /** Thick segment with round ends. c and a may be functions of (u along, v across: 0 center, 1 edge). */
  beam(x0, y0, x1, y1, width2, c, a = 1) {
    const r = width2 / 2, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1e-9;
    this.shade(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y, o) => {
      const u = clamp(((x - x0) * dx + (y - y0) * dy) / L2), px = x0 + dx * u - x, py = y0 + dy * u - y;
      const d2 = px * px + py * py;
      if (d2 > r * r) return;
      const v = Math.sqrt(d2) / r;
      o.c = call(c, u, v);
      o.a = call(a, u, v);
    });
  }
  /** Filled disc. c and a may be functions of (d: 0 center to 1 rim, angle). */
  circle(cx, cy, r, c, a = 1) {
    if (r < 0.6) return this.dot(cx, cy, call(c, 0, 0), call(a, 0, 0));
    this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
      const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
      if (d2 > r * r) return;
      const d = Math.sqrt(d2) / r, ang = Math.atan2(dy, dx);
      o.c = call(c, d, ang);
      o.a = call(a, d, ang);
    });
  }
  /** Ellipse. c and a may be functions of (d: 0 center to 1 rim, angle). */
  ellipse(cx, cy, rx, ry, c, a = 1) {
    if (rx <= 0 || ry <= 0) return;
    this.shade(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, o) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, d2 = dx * dx + dy * dy;
      if (d2 > 1) return;
      const d = Math.sqrt(d2), ang = Math.atan2(dy, dx);
      o.c = call(c, d, ang);
      o.a = call(a, d, ang);
    });
  }
  /** Ring from radius r - w to r. c and a may be functions of (v: 0 inner to 1 outer, angle). */
  ring(cx, cy, r, w, c, a = 1) {
    const r0 = Math.max(0, r - w);
    this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
      const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
      if (d2 > r * r || d2 < r0 * r0) return;
      const v = w > 0 ? (Math.sqrt(d2) - r0) / (r - r0 || 1) : 1, ang = Math.atan2(dy, dx);
      o.c = call(c, v, ang);
      o.a = call(a, v, ang);
    });
  }
  /**
   * Band of a ring from angle a0 to a1 (radians, a1 > a0), radius r - w to r: the slash and smear shape.
   * c and a may be functions of (u: 0 at a0 to 1 at a1, v: 0 inner to 1 outer). w can be a function of u
   * for a crescent that tapers at both ends.
   */
  arc(cx, cy, r, w, a0, a1, c, a = 1) {
    const span = a1 - a0, wf = typeof w === "function";
    this.shade(cx - r, cy - r, cx + r, cy + r, (x, y, o) => {
      const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
      if (d > r) return;
      let ang = Math.atan2(dy, dx) - a0;
      ang -= Math.floor(ang / (Math.PI * 2)) * Math.PI * 2;
      if (ang > span) return;
      const u = ang / span, ww = wf ? w(u) : w;
      if (ww <= 0 || d < r - ww) return;
      const v = (d - (r - ww)) / ww;
      o.c = call(c, u, v);
      o.a = call(a, u, v);
    });
  }
  /** Filled rectangle. */
  rect(x, y, w, h, c, a = 1) {
    if (this.sn === 0) {
      const X0 = Math.round(x), Y0 = Math.round(y), X1 = Math.round(x + w), Y1 = Math.round(y + h);
      for (let yy = Y0; yy < Y1; yy++) for (let xx = X0; xx < X1; xx++) this.put(this.cellX(xx, yy), this.cellY(xx, yy), c, a);
      return;
    }
    this.shade(x, y, x + w, y + h, (lx, ly, o) => {
      if (lx < x || ly < y || lx >= x + w || ly >= y + h) return;
      o.c = c;
      o.a = a;
    });
  }
  /** Filled polygon from points [[x, y], ...] (even-odd rule). */
  poly(pts, c, a = 1) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    const n = pts.length;
    this.shade(x0, y0, x1, y1, (x, y, o) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return;
      o.c = call(c, x, y);
      o.a = call(a, x, y);
    });
  }
  tri(x0, y0, x1, y1, x2, y2, c, a = 1) {
    this.poly([[x0, y0], [x1, y1], [x2, y2]], c, a);
  }
  // ---- light
  /** Radial glow into the light buffer: k at the center, falling to 0 at radius r. */
  glow(x, y, r, c, k = 0.5) {
    if (r < 1 || k <= 4e-3) return;
    const cx = this.toX(x, y), cy = this.toY(x, y);
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r), y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let sy = y0; sy <= y1; sy++) {
      const dy = (sy + 0.5 - cy) / r;
      for (let sx = x0; sx <= x1; sx++) {
        const dx = (sx + 0.5 - cx) / r, d = dx * dx + dy * dy;
        if (d >= 1) continue;
        const f = 1 - Math.sqrt(d);
        this.add(sx, sy, c, f * f * k);
      }
    }
  }
  /** Glow around a segment (a soft beam of light). */
  glowLine(x0, y0, x1, y1, r, c, k = 0.5) {
    if (r < 1 || k <= 4e-3) return;
    const ax = this.toX(x0, y0), ay = this.toY(x0, y0), bx = this.toX(x1, y1), by = this.toY(x1, y1);
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9;
    const X0 = Math.floor(Math.min(ax, bx) - r), X1 = Math.ceil(Math.max(ax, bx) + r);
    const Y0 = Math.floor(Math.min(ay, by) - r), Y1 = Math.ceil(Math.max(ay, by) + r);
    for (let sy = Y0; sy <= Y1; sy++)
      for (let sx = X0; sx <= X1; sx++) {
        const px = sx + 0.5, py = sy + 0.5, u = clamp(((px - ax) * dx + (py - ay) * dy) / L2);
        const ex = ax + dx * u - px, ey = ay + dy * u - py, d = Math.sqrt(ex * ex + ey * ey) / r;
        if (d >= 1) continue;
        const f = 1 - d;
        this.add(sx, sy, c, f * f * k);
      }
  }
  /** Glow hugging a circle of radius R (a shockwave's light), falling off over width r. */
  glowRing(x, y, R4, r, c, k = 0.5) {
    if (r < 1 || k <= 4e-3) return;
    const cx = this.toX(x, y), cy = this.toY(x, y), E = R4 + r;
    for (let sy = Math.floor(cy - E); sy <= Math.ceil(cy + E); sy++)
      for (let sx = Math.floor(cx - E); sx <= Math.ceil(cx + E); sx++) {
        const d = Math.abs(Math.hypot(sx + 0.5 - cx, sy + 0.5 - cy) - R4) / r;
        if (d >= 1) continue;
        const f = 1 - d;
        this.add(sx, sy, c, f * f * k);
      }
  }
  // ---- sprites, text, masks
  /**
   * A little sprite from strings: rows like ["..##..", ".#oo#."], pal maps characters to colors
   * ({ "#": "#222034", o: 0xff... }); "." and " " are empty. Top-left at (x, y).
   * opts: { scale, a, flip (mirror left-right), flipY (upside down), tint (draw every pixel in one color) }.
   */
  sprite(rows, pal, x, y, opts = {}) {
    let s = sprites.get(rows);
    if (!s) sprites.set(rows, s = rows.map((r) => [...r]));
    const k = opts.scale ?? 1, a = opts.a ?? 1, W3 = s[0]?.length ?? 0, cache = {};
    for (let r = 0; r < s.length; r++)
      for (let q = 0; q < s[r].length; q++) {
        const ch = s[r][q];
        if (ch === "." || ch === " ") continue;
        let c = opts.tint;
        if (c === void 0) {
          c = cache[ch];
          if (c === void 0) c = cache[ch] = pal[ch] === void 0 ? 0 : hex(pal[ch]);
        }
        if (!c) continue;
        const col = opts.flip ? W3 - 1 - q : q, row = opts.flipY ? s.length - 1 - r : r;
        if (k === 1) this.dot(x + col, y + row, c, a);
        else this.rect(x + col * k, y + row * k, k, k, c, a);
      }
  }
  /**
   * Pixel text. opts: { font: "mini" (3x5) | "big" (5x7), scale, align: "left" | "center" | "right",
   * outline: color, shadow: color, a }. (x, y) is the top of the text, at the left, center or right.
   */
  text(str, x, y, c, opts = {}) {
    const font = opts.font ?? "mini", k = opts.scale ?? 1, a = opts.a ?? 1, w = textWidth(str, font) * k;
    const left = Math.round(opts.align === "center" ? x - w / 2 : opts.align === "right" ? x - w : x), top = Math.round(y);
    const ol = opts.outline, sh = opts.shadow;
    if (ol !== void 0) rasterText(str, font, (gx, gy) => this.rect(left + gx * k - 1, top + gy * k - 1, k + 2, k + 2, ol, a));
    if (sh !== void 0) rasterText(str, font, (gx, gy) => this.rect(left + gx * k + 1, top + gy * k + 1, k, k, sh, a));
    rasterText(str, font, (gx, gy) => this.rect(left + gx * k, top + gy * k, k, k, call(c, gx, gy), a));
  }
  /** Size of text in pixels: [w, h]. */
  measure(str, opts = {}) {
    const k = opts.scale ?? 1;
    return [textWidth(str, opts.font ?? "mini") * k, FONTS[opts.font ?? "mini"].h * k];
  }
  /** Fill a mask ({ w, h, data }) with its top-left at (x, y). c may be a function of (mx, my). */
  mask(m, x, y, c, a = 1) {
    for (let my = 0; my < m.h; my++)
      for (let mx = 0; mx < m.w; mx++) if (m.data[my * m.w + mx]) this.dot(x + mx, y + my, call(c, mx, my), call(a, mx, my));
  }
  /** The 1 px outline just outside a mask. */
  outline(m, x, y, c, a = 1) {
    const at2 = (mx, my) => mx >= 0 && my >= 0 && mx < m.w && my < m.h && m.data[my * m.w + mx];
    for (let my = -1; my <= m.h; my++)
      for (let mx = -1; mx <= m.w; mx++)
        if (!at2(mx, my) && (at2(mx - 1, my) || at2(mx + 1, my) || at2(mx, my - 1) || at2(mx, my + 1)))
          this.dot(x + mx, y + my, call(c, mx, my), call(a, mx, my));
  }
};

// pixelfx/core/actor.js
var HERO = [
  "....kkkkk...",
  "..kkhhhhhk..",
  ".khhhhhhhhk.",
  ".khhhhhhhhhk",
  ".khhssssshhk",
  ".khsessesshk",
  ".khsessesshk",
  "..ksssssssk.",
  "...kkSSSkk..",
  "..kttttttk..",
  ".kttTttTttk.",
  ".ksttTTttsk.",
  ".kstttttttk.",
  "..kbbbbbbk..",
  "..kppkkppk..",
  "..kppk.kppk.",
  "..kppk.kppk.",
  "..koook.kook",
  "..kkkkk.kkkk"
];
var HERO_PAL = {
  k: "#17121f",
  h: "#7a4128",
  s: "#f3c49d",
  S: "#c98b6c",
  e: "#17121f",
  t: "#5f6f94",
  T: "#46536f",
  b: "#8a5a32",
  p: "#38334a",
  o: "#6a4030",
  // the 2x character's extra detail
  H: "#a35d34",
  w: "#ffffff",
  m: "#a3564a",
  g: "#e8c060",
  L: "#7f90b6",
  O: "#8f5a3f",
  P: "#4b4560",
  // the scarf
  c: "#f53cd1",
  C: "#ff8fe6",
  D: "#a31f8a"
};
var DUMMY_PAL = {
  k: "#0e0c14",
  A: "#e4e6ec",
  B: "#b6b9c3",
  C: "#868995",
  D: "#5c5e6a",
  E: "#6e707c",
  F: "#4b4d58",
  G: "#34353f",
  J: "#2a2b33",
  m: "#f53cd1"
};
var HERO2 = [
  "...........kkk..........",
  "..........kAABk.........",
  ".........kAAABJk........",
  ".........kABBJJk........",
  ".........kBBBJCDk.......",
  ".........kBCJDDDk.......",
  ".........kkJJJDk........",
  ".......kkkkABBJCkk......",
  "......kAABCJBCCCkDk.....",
  "......kABBCJCCCmDkDk....",
  "......kBBCDDJCDDDkDk....",
  "......kABCDJDDDDDkk.....",
  ".....kAABDkDDDDJkk......",
  ".....kABCDkDDJJGkk......",
  ".....kABCkJJJGGGkk......",
  "....kJJCDkFFFGGGk.......",
  "....kAJJDkJJJGGGk.......",
  "....kJCJJkABBJGGk.......",
  ".....kJCCkBBCDJJJk......",
  ".....kCCCJBBCDJJDk......",
  ".....kCCCDJCCDkJDDk.....",
  "......kCDDJBCDkDDDk.....",
  ".......kDJJJCDkDDDkk....",
  ".......kJBCJCDkDDDkk....",
  ".......kBDJBCDkCDDkk....",
  "........kJJBCDkCDDk.....",
  "........kBBBCDkCCDDk....",
  "........kBBBCDkCCDDk....",
  ".........kBBCDkJDDDk....",
  "........kBJJJJkCJJJk....",
  "........kBBCCDkCCDDk....",
  "........kBBCDDkCDDk.....",
  "........kBBCDkCCDDk.....",
  "........kBCCDkCCDDk.....",
  "........kBCDDkCDDDk.....",
  ".......kJBCJkkkDJkkkk...",
  ".......kAJJAAAAkCCCCCk..",
  "........kkkkkkkkkkkkk..."
];
function maskOf(rows, k = 1) {
  const h = rows.length * k, w = rows[0].length * k, data = new Uint8Array(w * h);
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === ".") return;
    for (let j = 0; j < k * k; j++) data[(y * k + (j / k | 0)) * w + x * k + j % k] = 1;
  }));
  return { w, h, data };
}
var MASKS = { 1: maskOf(HERO, 1), 2: maskOf(HERO2, 1) };
function pixelsOf(rows, pal) {
  const w = rows[0].length, data = new Uint32Array(w * rows.length);
  rows.forEach((r, y) => [...r].forEach((ch, x) => data[y * w + x] = ch === "." ? 0 : hex(pal[ch])));
  return data;
}
var PIXELS = { 1: pixelsOf(HERO, HERO_PAL), 2: pixelsOf(HERO2, DUMMY_PAL) };
function stockActor(k = 1) {
  k = k === 2 ? 2 : 1;
  const m = MASKS[k], x = -Math.floor(m.w / 2), y = -m.h;
  return { mask: m, pixels: PIXELS[k], x, y, w: m.w, h: m.h, k, head: [0, y], chest: [0, k === 2 ? -26 : y + 11], ...k === 2 ? { eyes: [[13, 3], [15, 3]] } : {} };
}

// pixelfx/core/fx.js
function createFrame(w, h, ox = 0, oy = 0) {
  const row = (v) => new Int16Array(h).fill(v);
  return { w, h, ox, oy, color: new Uint32Array(w * h), light: new Uint32Array(w * h), lo: row(w), hi: row(-1), lo0: row(w), hi0: row(-1), box: null }; // lo0, hi0: the rows as last folded
}
function clearFrame(f) {
  for (let y = 0; y < f.h; y++) if (f.hi[y] >= 0) {
    const a = y * f.w + f.lo[y], b = y * f.w + f.hi[y] + 1;
    f.color.fill(0, a, b);
    f.light.fill(0, a, b);
  }
  f.lo.fill(f.w);
  f.hi.fill(-1);
  return f;
}
var painters = /* @__PURE__ */ new WeakMap();
function painterFor(frame2) {
  let p = painters.get(frame2);
  if (!p) painters.set(frame2, p = new Painter(frame2));
  return p.reset();
}
var FADE = 0.3;
var isRamp = (v) => Array.isArray(v) && v.length > 0 && v.every((c) => typeof c === "number" || /^#[0-9a-f]{3,8}$/i.test(c));
function resolveOptions(meta22, o = {}) {
  const opts = { ...meta22.options ?? {}, ...o };
  for (const [k, def] of Object.entries(meta22.options ?? {}))
    if (isRamp(def) && isRamp(o[k]) && o[k].length !== def.length) opts[k] = fit(o[k], def.length).map(toHex);
  if (meta22.actor && !opts.actor) opts.actor = stockActor(meta22.actor === 2 ? 2 : 1);
  return opts;
}
function createFx(mod, o = {}) {
  const meta22 = mod.meta ?? {};
  const opts = resolveOptions(meta22, o);
  const impl = mod.create ? mod.create(opts) : mod;
  const D4 = meta22.duration ?? 1;
  let t = 0, stopAt = Infinity;
  return {
    meta: meta22,
    options: opts,
    get t() {
      return t;
    },
    update(dt) {
      t += dt;
      if (!impl.update) return;
      const n = Math.max(1, Math.ceil(dt * 120 - 1e-9));
      for (let i = 0; i < n; i++) impl.update(dt / n, opts);
    },
    draw(frame2, layer) {
      const p = painterFor(frame2);
      p.place(opts.x ?? 0, opts.y ?? 0, !!opts.flip, opts.angle ?? 0);
      p.fade = stopAt === Infinity ? 1 : clamp(1 - (t - stopAt) / FADE);
      p.lightK = opts.light ?? 1;
      const tt = meta22.loop ? t % D4 : Math.min(t, D4);
      if (layer !== "front" && impl.drawBack) {
        p.layer = "back";
        impl.drawBack(p, tt, opts);
      }
      if (layer !== "back") {
        p.layer = "front";
        impl.draw(p, tt, opts);
      }
    },
    /** Let it end: loops fade out, one-shots cut short. */
    stop() {
      if (stopAt === Infinity) stopAt = t;
    },
    done() {
      return t - stopAt >= FADE || !meta22.loop && t >= D4;
    }
  };
}
function composite(f, out, bg = null, lightK = 1, tint = null) {
  const n = f.w * f.h, C = f.color, L = f.light, flat = typeof bg === "number";
  /* NGHỊCH: the light of the hour folded in here as lookup tables, and pixels with no effect on them copied straight, so the
     whole screen is walked once a frame instead of three times (Ahn 27/12: lag) */
  const fast = bg !== null && !flat, o32 = fast ? new Uint32Array(out.buffer, out.byteOffset, n) : null;
  const z32 = bg === null ? new Uint32Array(out.buffer, out.byteOffset, n) : null;
  let TR = null, TG = null, TB = null;
  if (fast && tint) { TR = new Uint32Array(256); TG = new Uint32Array(256); TB = new Uint32Array(256);
    for (let v = 0; v < 256; v++) { TR[v] = Math.min(255, v * tint[0] + .5 | 0); TG[v] = Math.min(255, v * tint[1] + .5 | 0) << 8; TB[v] = Math.min(255, v * tint[2] + .5 | 0) << 16; } }
  let bx0 = f.w, bx1 = -1, by0 = -1, by1 = -1;
  for (let y = 0; y < f.h; y++) {
  let x0 = 0, x1 = f.w - 1;
  if (bg === null) { x0 = Math.min(f.lo[y], f.lo0[y]); x1 = Math.max(f.hi[y], f.hi0[y]); f.lo0[y] = f.lo[y]; f.hi0[y] = f.hi[y]; if (x1 < 0) continue; if (by0 < 0) by0 = y; by1 = y; bx0 = Math.min(bx0, x0); bx1 = Math.max(bx1, x1); } // with no picture under it, out keeps the last frame: only what is or was lit is written
  for (let i = y * f.w + x0, end = y * f.w + x1; i <= end; i++) {
    const c = C[i], l = L[i] & 16777215;
    if (bg === null && !c && !l) { z32[i] = 0; continue; } // NGHỊCH: most of the sheet of lights is empty (ink.js)
    if (fast) { let k = bg[i]; if (TR) k = TR[k & 255] | TG[k >>> 8 & 255] | TB[k >>> 16 & 255];
      if (!c && !l) { o32[i] = k | 0xff000000; continue; } if (TR) bg[i] = k; }
    let r, g, b, a;
    const ca = c >>> 24;
    if (ca === 255) {
      r = c & 255;
      g = c >>> 8 & 255;
      b = c >>> 16 & 255;
      a = 255;
    } else if (bg === null) {
      r = c & 255;
      g = c >>> 8 & 255;
      b = c >>> 16 & 255;
      a = ca;
    } else {
      const k = flat ? bg : bg[i], f2 = ca / 255;
      r = (c & 255) * f2 + (k & 255) * (1 - f2);
      g = (c >>> 8 & 255) * f2 + (k >>> 8 & 255) * (1 - f2);
      b = (c >>> 16 & 255) * f2 + (k >>> 16 & 255) * (1 - f2);
      a = 255;
    }
    if (l) {
      const lr = (l & 255) * lightK, lg = (l >>> 8 & 255) * lightK, lb = (l >>> 16 & 255) * lightK;
      if (a < 255) {
        const pa = a / 255, pr = r * pa + lr, pg = g * pa + lg, pb = b * pa + lb;
        const na = Math.min(1, Math.max(pa, Math.max(lr, lg, lb) / 255));
        if (na > 0) {
          r = Math.min(255, pr / na);
          g = Math.min(255, pg / na);
          b = Math.min(255, pb / na);
          a = na * 255;
        }
      } else {
        r = Math.min(255, r + lr);
        g = Math.min(255, g + lg);
        b = Math.min(255, b + lb);
      }
    }
    const j = i * 4;
    out[j] = r;
    out[j + 1] = g;
    out[j + 2] = b;
    out[j + 3] = a;
  }
  }
  f.box = bg === null && by1 >= 0 ? [bx0, by0, bx1 - bx0 + 1, by1 - by0 + 1] : null;
  return out;
}

// pixelfx/core/scene.js
var SKY = hex("#15131d");
var SKY_TOP = hex("#0d0b14");
var SKY_LOW = hex("#221d33");
var FLOOR_EDGE = hex("#4a4263");
var FLOOR = hex("#2b2639");
var FLOOR_DARK = hex("#211d2d");
var MORTAR = hex("#1a1724");

// pixelfx/core/rig.js
var PAL2 = Object.fromEntries(Object.entries(DUMMY_PAL).map(([k, v]) => [k, hex(v) >>> 0]));
var INK2 = PAL2.k;
var SEAM = PAL2.J;
var MARK = PAL2.m;
var SHELL = [PAL2.A, PAL2.B, PAL2.C, PAL2.D];
var CORE = [PAL2.E, PAL2.F, PAL2.G, PAL2.G];
var DEG = Math.PI / 180;
var add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
var sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
var mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
var dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
var cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
var len = (a) => Math.hypot(a[0], a[1], a[2]);
var unit = (a) => mul(a, 1 / (len(a) || 1e-6));
var rotY = (t) => {
  const c = Math.cos(t), s = Math.sin(t);
  return [c, 0, s, 0, 1, 0, -s, 0, c];
};
var rotZ = (t) => {
  const c = Math.cos(t), s = Math.sin(t);
  return [c, -s, 0, s, c, 0, 0, 0, 1];
};
var mm = (A, B2) => {
  const o = new Array(9);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B2[c] + A[r * 3 + 1] * B2[3 + c] + A[r * 3 + 2] * B2[6 + c];
  return o;
};
var mv = (M2, v) => [M2[0] * v[0] + M2[1] * v[1] + M2[2] * v[2], M2[3] * v[0] + M2[4] * v[1] + M2[5] * v[2], M2[6] * v[0] + M2[7] * v[1] + M2[8] * v[2]];
var clamp01 = (v) => Math.max(0, Math.min(1, v));
var M = {
  pelvis: 19.7,
  spine1: 2.8,
  spine2: 4.6,
  shoulderUp: 2.5,
  shoulderOut: 5.9,
  neckUp: 4,
  headUp: 3.1,
  hipDown: 1.1,
  hipOut: 2.8,
  thigh: 8.6,
  shin: 8.3,
  upper: 7.6,
  fore: 7.4,
  turn: 36 * DEG
};
var STAND = { lean: 0, crouch: 0, yaw: 0, fx: -3, fy: -15, bx: 5, by: -15, ffx: -2, ffy: -4, fbx: 3, fby: -4 };
function ik(a, target, L1, L2, pole) {
  let to = sub(target, a), d = len(to);
  const reach = L1 + L2 - 0.02;
  if (d > reach) {
    to = mul(to, reach / d);
    d = reach;
  }
  const u = unit(to), along2 = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - along2 * along2));
  let v = sub(pole, mul(u, dot(pole, u)));
  v = len(v) < 1e-4 ? unit(cross(u, [0, 0, 1])) : unit(v);
  return { joint: add(a, add(mul(u, along2), mul(v, h))), end: add(a, to), u, v };
}
function frame(t, R4) {
  return { t, R: R4 };
}
function boneFrame(a, b, pole) {
  const x = unit(sub(b, a));
  let y = sub(pole, mul(x, dot(pole, x)));
  y = len(y) < 1e-4 ? unit(cross(x, [0, 0, 1])) : unit(y);
  const z = cross(x, y);
  return frame(a, [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]);
}
var weaponOf = (name) => WEAPONS[name];
function solve(pose2) {
  const q = { ...STAND, ...pose2 }, lean = q.lean, W3 = q.weapon && weaponOf(q.weapon), OW = q.offWeapon && weaponOf(q.offWeapon);
  const sa = q.sa ?? 0, wl = q.wl ?? 1, axisZ = Math.sqrt(Math.max(0, 1 - wl * wl)) * (q.wz ?? 1);
  const axis = [Math.cos(sa) * wl, -Math.sin(sa) * wl, axisZ], side = [-Math.sin(sa), -Math.cos(sa), 0];
  const two = !!(q.two && W3), nearZ = q.fz ?? (two ? 3 : 4.5);
  const fwd = (q.fx - STAND.fx) / 24, farFwd = two ? 0 : (q.bx - STAND.bx) / 22;
  let turn = M.turn + (fwd >= 0 ? -44 * DEG * Math.min(1, fwd) : 28 * DEG * Math.min(1, -fwd * 1.8));
  turn += (farFwd > 0 ? 34 * DEG * Math.min(1, farFwd) : 0) + (q.twist ?? 0) * 4 * DEG;
  if (q.turn !== void 0) turn = q.turn;
  const hipTurn = M.turn + (turn - M.turn) * 0.45, tilt = Math.atan2(lean, 13);
  const Rp = mm(rotZ(-tilt * 0.25), rotY(-hipTurn)), Rc = mm(rotZ(-tilt), rotY(-turn));
  const ankleN = [q.ffx, -q.ffy - 1.8, q.fzz ?? 2.4], ankleF = [q.fbx, -q.fby - 1.8, q.bzz ?? -2.4];
  let pelvis = [lean * 0.2, M.pelvis - q.crouch, 0];
  const hipAt = (s) => add(pelvis, mv(Rp, [0, -M.hipDown, s * M.hipOut]));
  const maxLeg = (M.thigh + M.shin) * 0.995;
  for (const [s, a] of [[1, ankleN], [-1, ankleF]]) {
    const h = hipAt(s), dx = h[0] - a[0], dz = h[2] - a[2], flat = dx * dx + dz * dz;
    if (flat < maxLeg * maxLeg) {
      const top = a[1] + Math.sqrt(maxLeg * maxLeg - flat);
      if (h[1] > top) pelvis = [pelvis[0], pelvis[1] - (h[1] - top), pelvis[2]];
    }
  }
  const waist = add(pelvis, [Math.sin(tilt * 0.45) * M.spine1, Math.cos(tilt * 0.45) * M.spine1, 0]);
  const chest = add(waist, [Math.sin(tilt) * M.spine2, Math.cos(tilt) * M.spine2, 0]);
  const neck = add(chest, mv(Rc, [0, M.neckUp, 0]));
  const headTurn = M.turn * 0.9 + (turn - M.turn) * 0.35, nod = tilt * 0.35 + (q.hy ?? 0) * 7 * DEG, roll = (q.hx ?? 0) * 7 * DEG;
  const Rh = mm(rotZ(-nod - roll), rotY(-headTurn));
  const head2 = add(neck, mv(Rh, [0.15, M.headUp, 0]));
  const pick = (s, target) => {
    const base = add(chest, mv(Rc, [0, M.shoulderUp, s * M.shoulderOut])), to = sub(target, base), d = len(to);
    return add(base, mul(unit(to), Math.min(1.8, Math.max(0, d - 11) * 0.35)));
  };
  const nearT = [q.fx, -q.fy, nearZ];
  const farT = two ? [q.fx + axis[0] * W3.two, -q.fy + axis[1] * W3.two, nearZ + axis[2] * W3.two] : [q.bx, -q.by, q.bz ?? (q.armsFront ? 5.5 : -4.5)];
  const sN = pick(1, nearT), sF = pick(-1, farT);
  const pole = (s, T, shoulder, hold) => {
    const up = clamp01((T[1] - shoulder[1] + 2) / 10);
    const base = [-0.55 + up * 1.1, -1 + up * 0.9, s * (0.45 + up * 0.5)];
    if (!hold) return base;
    const u = unit(sub(T, shoulder));
    let best = base, score = Infinity;
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2, x = unit(cross(u, [0.3, 1, 0.2])), y = cross(u, x), v = add(mul(x, Math.cos(a)), mul(y, Math.sin(a)));
      const A = ik(shoulder, T, M.upper, M.fore, v), f = unit(sub(A.end, A.joint));
      const cost = Math.abs(dot(f, hold)) * 0.7 + (1 - dot(unit(base), v)) * 0.55;
      if (cost < score) {
        score = cost;
        best = v;
      }
    }
    return best;
  };
  const holdN = W3 ? W3.across ? side : axis : null, holdF = two ? W3.across ? side : axis : OW ? [Math.cos(q.sb ?? Math.PI), -Math.sin(q.sb ?? Math.PI), 0] : null;
  const armN = ik(sN, nearT, M.upper, M.fore, pole(1, nearT, sN, holdN)), armF = ik(sF, farT, M.upper, M.fore, pole(-1, farT, sF, holdF));
  const kneePole = (s) => mv(Rp, [1, 0, s * 0.35]);
  const hipN = hipAt(1), hipF = hipAt(-1);
  const legN = ik(hipN, ankleN, M.thigh, M.shin, kneePole(1)), legF = ik(hipF, ankleF, M.thigh, M.shin, kneePole(-1));
  const footDir = (s) => {
    const t = hipTurn * 0.6 + s * 8 * DEG;
    return [Math.cos(t), 0, Math.sin(t)];
  };
  const B2 = {
    pelvis: frame(pelvis, Rp),
    waist: frame(waist, mm(rotZ(-tilt * 0.6), rotY(-(turn + hipTurn) / 2))),
    chest: frame(chest, Rc),
    head: frame(head2, Rh),
    neck: frame(neck, Rh),
    upperN: boneFrame(sN, armN.joint, armN.v),
    foreN: boneFrame(armN.joint, armN.end, armN.v),
    upperF: boneFrame(sF, armF.joint, armF.v),
    foreF: boneFrame(armF.joint, armF.end, armF.v),
    thighN: boneFrame(hipN, legN.joint, legN.v),
    shinN: boneFrame(legN.joint, legN.end, legN.v),
    thighF: boneFrame(hipF, legF.joint, legF.v),
    shinF: boneFrame(legF.joint, legF.end, legF.v)
  };
  B2.footN = frame(legN.end, mm(rotY(-Math.atan2(footDir(1)[2], footDir(1)[0])), rotZ(q.toeF ? -55 * DEG : 0)));
  B2.footF = frame(legF.end, mm(rotY(-Math.atan2(footDir(-1)[2], footDir(-1)[0])), rotZ(q.toeB ? -55 * DEG : 0)));
  return { B: B2, W: W3, OW, q, axis, side, armN, armF, legN, legF, sN, sF, hipN, hipF, turn };
}
var BW = 300;
var BH = 240;
var OX = 150;
var OY = 180;
var Zb = new Float32Array(BW * BH);
var Tone = new Float32Array(BW * BH);
var Part = new Int8Array(BW * BH);
var Mat = new Int8Array(BW * BH);
var Fr = new Int8Array(BW * BH);
var LX = new Float32Array(BW * BH);
var LY = new Float32Array(BW * BH);
var Col = new Uint32Array(BW * BH);
var touched = [];
var LIGHT = unit([-0.55, 0.72, 0.5]);
var curFrameIndex = 0;
var onlyPart = 0;
function plot(i, z, tone, part, mat, wx, wy, color) {
  if (onlyPart && part !== onlyPart) return;
  if (Part[i] === 0) touched.push(i);
  else if (z <= Zb[i]) return;
  Zb[i] = z;
  Tone[i] = tone;
  Part[i] = part;
  Mat[i] = mat;
  Fr[i] = curFrameIndex;
  LX[i] = wx;
  LY[i] = wy;
  Col[i] = color;
}
var PART = { pelvis: 1, waist: 2, chest: 3, neck: 4, head: 5, face: 6, upperN: 7, elbowN: 8, foreN: 9, handN: 10, upperF: 11, elbowF: 12, foreF: 13, handF: 14, thighN: 15, kneeN: 16, shinN: 17, footN: 18, thighF: 19, kneeF: 20, shinF: 21, footF: 22, weapon: 23, offWeapon: 24 };
var STEEL = Object.fromEntries(Object.entries({ hi: "#ffffff", a: "#e8edf6", b: "#a4afc6", d: "#68748f", gold: "#ffd84a", goldD: "#b8862a", grip: "#7a3a2a", gripD: "#4a2018", wood: "#8a5a32", woodD: "#5a3820", dark: "#3a3448", darkD: "#262033", olive: "#58663f", oliveA: "#7d8c58", oliveD: "#3a4529" }).map(([k, v]) => [k, hex(v) >>> 0]));
function blade(T, from, length, w) {
  for (let i = from; i <= from + length + 0.01; i += 0.4) {
    const r = i - from, wd = r > length - 5 ? Math.max(0, (length - r) / 5 * w) : w;
    for (let k = -wd; k <= wd + 0.01; k += 0.4) T(i, k, k < -w * 0.4 ? STEEL.hi : k > w * 0.4 ? STEEL.d : STEEL.a);
  }
}
var haft = (T, from, to, a, d, r = 0.8) => {
  for (let i = from; i <= to; i += 0.4) for (let k = -r; k <= r + 0.01; k += 0.4) T(i, k, k > 0.1 ? d : a);
};
var WEAPONS = {
  // the fist is at i = 0; `two` is where the other hand goes; `across`: the handle lies across the weapon's length
  sword: { two: -4.4, draw(T, q) {
    const end = q.two ? -6.5 : -2.6;
    haft(T, end, 2.2, STEEL.grip, STEEL.gripD);
    for (let k = -1.4; k <= 1.4; k += 0.4) T(end - 0.4, k, STEEL.gold);
    for (let k = -4.6; k <= 4.6; k += 0.4) T(2.6, k, Math.abs(k) > 3.8 ? STEEL.goldD : STEEL.gold), T(3, k, STEEL.goldD);
    blade(T, 3.2, 25, 2.2);
  } },
  greatsword: { two: -4.8, draw(T) {
    haft(T, -7.2, 2.2, STEEL.grip, STEEL.gripD);
    for (let k = -1.8; k <= 1.8; k += 0.4) T(-7.6, k, STEEL.gold);
    for (let k = -6.6; k <= 6.6; k += 0.4) T(2.6, k, Math.abs(k) > 5.6 ? STEEL.goldD : STEEL.gold), T(3, k, STEEL.goldD);
    blade(T, 3.2, 31, 3);
    for (let i = 4; i <= 28; i += 0.4) T(i, 0, STEEL.b);
  } },
  dagger: { draw(T) {
    haft(T, -2.4, 1.8, STEEL.grip, STEEL.gripD);
    for (let k = -2.6; k <= 2.6; k += 0.4) T(2.2, k, STEEL.goldD);
    blade(T, 2.6, 10, 1.3);
  } },
  spear: { two: -12, draw(T) {
    haft(T, -18, 36, STEEL.wood, STEEL.woodD, 0.5);
    blade(T, 36, 11, 2);
    for (let k = -2.4; k <= 2.4; k += 0.4) T(36, k, STEEL.goldD);
  } },
  hammer: { two: -7, draw(T) {
    for (const lift of [-0.8, 0, 0.8]) for (let i = -10; i <= 18; i += 0.4) for (let k = -0.8; k <= 0.81; k += 0.4) T(i, k, k > 0.1 ? STEEL.woodD : STEEL.wood, lift);
    for (let i = 18; i <= 28; i += 0.4) for (let k = -9; k <= 9; k += 0.4) {
      const face = Math.abs(k) > 7.4 ? k < 0 ? STEEL.a : STEEL.d : i < 20 ? STEEL.hi : i > 26.4 ? STEEL.d : Math.abs(k) < 2 ? STEEL.gold : STEEL.b;
      T(i, k, face, 4.5);
      T(i, k, face, -4.5);
      if (i < 18.4 || i > 27.6 || Math.abs(k) > 8.6) for (let l = -4; l <= 4; l += 0.4) T(i, k, k < 0 ? STEEL.a : i > 27.6 ? STEEL.d : STEEL.b, l);
    }
  } },
  scythe: { two: -11, draw(T) {
    haft(T, -16, 31, STEEL.dark, STEEL.darkD, 0.5);
    for (let j = 0; j <= 28; j += 0.4) {
      const u = j / 28, w = 3.2 * (1 - u) + 0.3, b = 31.5 - u * u * 12;
      for (let k = -w; k <= w; k += 0.4) T(b + k, j + 0.8, k > w * 0.3 ? STEEL.hi : k < -w * 0.4 ? STEEL.d : STEEL.b);
    }
  } },
  claw: { draw(T) {
    for (const q0 of [-2.4, 0, 2.4])
      for (let i = 2; i <= 9.5; i += 0.4) {
        const u = (i - 2) / 7.5, k = q0 + u * u * 1.8;
        T(i, k, u > 0.55 ? STEEL.hi : STEEL.a);
        if (u < 0.6) T(i, k + 0.8, STEEL.d);
      }
  } },
  bow: { across: true, draw(T, q, off) {
    for (let u = -1; u <= 1.001; u += 0.025) {
      const k = u * 17, i = 6 * (1 - u * u) - 1;
      T(i, k, Math.abs(u) > 0.85 ? STEEL.goldD : STEEL.wood);
      T(i + 0.8, k, STEEL.woodD);
    }
    const tipA = T.at(-1, -17), tipB = T.at(-1, 17), mid = q.pull ? off : T.at(-1, 0);
    const line = (A, B2, c) => {
      const n = Math.max(2, Math.ceil(len(sub(B2, A)) / 0.4)), Z = STEEL.a;
      for (let k = 0; k <= n; k++) {
        const P2 = add(A, mul(sub(B2, A), k / n)), wx = Math.round(P2[0]), wy = Math.round(P2[1]), idx = (OY - wy) * BW + (OX + wx);
        curFrameIndex = -1;
        plot(idx, P2[2] + 0.05, 2, PART.weapon, 2, wx, wy, c ?? Z);
      }
    };
    line(tipA, mid);
    line(tipB, mid);
    if (q.nocked) {
      const nock = mid, tip = T.at(13, 0);
      line(nock, tip, STEEL.wood);
      for (let i = 9; i <= 13; i += 0.4) for (let k = -(13 - i) * 0.45; k <= (13 - i) * 0.45; k += 0.4) T(i, k, STEEL.hi);
    }
  } },
  pistol: { across: true, draw(T) {
    for (let i = -1; i <= 9.5; i += 0.4) for (let k = -4.2; k <= -2.4; k += 0.4) T(i, k, k < -3.6 ? STEEL.a : k > -2.9 ? STEEL.d : STEEL.b);
    for (let i = -1.2; i <= 1.2; i += 0.4) for (let k = -2.4; k <= 2.4; k += 0.4) T(i, k, STEEL.gripD);
    T(9, -4.6, STEEL.hi);
  } },
  launcher: { two: -9, draw(T) {
    for (let i = -14; i <= 22; i += 0.4) for (let k = -6; k <= -1; k += 0.4) T(i, k, k < -4.8 ? STEEL.oliveA : k > -2.2 ? STEEL.oliveD : Math.abs(i - 3) < 1.4 ? STEEL.gold : STEEL.olive);
    for (let k = -6.8; k <= -0.2; k += 0.4) T(22.4, k, STEEL.b), T(-14.4, k, STEEL.d);
  } },
  handle: { draw(T) {
    haft(T, -2.6, 6, STEEL.grip, STEEL.gripD);
    for (let k = -1.6; k <= 1.6; k += 0.4) T(-3, k, STEEL.gold), T(6.4, k, STEEL.gold);
  } }
};
var REST_FRAMES = null;
REST_FRAMES = solve({}).B;

// pixelfx/core/act.js
var TW = 38;
var TH = 52;
var TP = Object.fromEntries(Object.entries({ ink: "#0b0a1a", wood: "#724c2e", woodL: "#a0703a", woodD: "#4e331f", straw: "#d2aa55", strawL: "#f0d98a", burlapD: "#86643a", burlap: "#b38b57", burlapL: "#c9a26c", red: "#9a2f3c", redL: "#c4434f", white: "#ffffff" }).map(([k, v]) => [k, hex(v)]));
var DUST = ["#efe7dc", "#c9bfb8", "#8f8693", "#5a5468"].map(hex);
var DUMMY = new Uint32Array(TW * TH);
(function buildDummy() {
  const px = (x, y, c) => {
    if (x >= 0 && y >= 0 && x < TW && y < TH) DUMMY[y * TW + x] = c;
  };
  const R4 = (x, y, w, h, c) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  };
  R4(15, 38, 8, 14, TP.ink);
  R4(16, 34, 6, 18, TP.wood);
  R4(16, 34, 2, 18, TP.woodL);
  R4(20, 34, 2, 18, TP.woodD);
  R4(1, 18, 36, 1, TP.ink);
  R4(1, 23, 36, 1, TP.ink);
  R4(1, 19, 36, 4, TP.wood);
  R4(1, 19, 36, 1, TP.woodL);
  R4(1, 22, 36, 1, TP.woodD);
  for (const [bx, s] of [[0, -1], [33, 1]]) {
    R4(bx, 17, 5, 8, TP.straw);
    for (const [dx, dy, c] of [[2, 16, TP.straw], [3, 15, TP.strawL], [1, 17, TP.strawL], [2, 25, TP.straw], [1, 26, TP.strawL], [3, 25, TP.burlapD], [2, 19, TP.strawL], [3, 21, TP.strawL], [1, 22, TP.burlapD], [2, 23, TP.strawL]]) px(bx + dx, dy, c);
    px(s < 0 ? bx - 1 : bx + 5, 19, TP.straw);
    px(s < 0 ? bx - 1 : bx + 5, 22, TP.strawL);
  }
  const sack = (x, y, w, h) => {
    R4(x + 1, y, w - 2, 1, TP.ink);
    R4(x + 1, y + h - 1, w - 2, 1, TP.ink);
    R4(x, y + 1, 1, h - 2, TP.ink);
    R4(x + w - 1, y + 1, 1, h - 2, TP.ink);
    R4(x + 1, y + 1, w - 2, h - 2, TP.burlap);
    R4(x + w - 4, y + 1, 3, h - 2, TP.burlapD);
    R4(x + 1, y + h - 3, w - 2, 2, TP.burlapD);
    R4(x + 1, y + 1, 1, h - 4, TP.burlapL);
    R4(x + 1, y + 1, w - 6, 1, TP.burlapL);
    for (let j = y + 2; j < y + h - 2; j += 3) for (let i = x + 3 + j % 2; i < x + w - 4; i += 4) px(i, j, TP.burlapD);
  };
  sack(9, 17, 20, 24);
  for (let y = 19; y < 36; y++) for (let x = 11; x < 27; x++) {
    const d = Math.hypot(x - 18.5, y - 27);
    if (d > 4 && d < 5.4 || d < 1.9) px(x, y, x + y < 45 ? TP.redL : TP.red);
  }
  for (let x = 10; x < 28; x++) {
    px(x, 36, x & 1 ? TP.woodL : TP.straw);
    px(x, 37, x & 1 ? TP.woodD : TP.wood);
  }
  for (const [x, y, c] of [[11, 41, TP.straw], [12, 42, TP.strawL], [14, 41, TP.strawL], [15, 42, TP.straw], [23, 41, TP.straw], [24, 42, TP.strawL], [26, 41, TP.straw], [13, 43, TP.straw], [25, 43, TP.straw]]) px(x, y, c);
  sack(10, 1, 18, 16);
  for (const ex of [14, 23]) for (let d = -2; d <= 2; d++) {
    px(ex + d, 7 + d, TP.ink);
    px(ex - d, 7 + d, TP.ink);
  }
  for (let x = 14; x < 24; x++) px(x, 12, x & 1 ? TP.ink : TP.burlapD);
  for (const x of [15, 18, 21]) {
    px(x, 11, TP.ink);
    px(x, 13, TP.ink);
  }
  for (let x = 12; x < 26; x++) {
    px(x, 16, x & 1 ? TP.woodL : TP.straw);
    px(x, 17, x & 1 ? TP.wood : TP.woodD);
  }
  for (const [x, y, c] of [[13, 0, TP.straw], [15, 0, TP.strawL], [18, 0, TP.straw], [21, 0, TP.strawL], [24, 0, TP.straw], [9, 4, TP.straw], [28, 6, TP.straw], [8, 7, TP.strawL], [29, 3, TP.strawL]]) px(x, y, c);
})();
var SKINS = { flash: [TP.white, 1], char: [hex("#1a0c0e"), 0.72], ice: [hex("#a8e8ff"), 0.72], shadow: [hex("#3a1a70"), 0.5], holy: [hex("#fff4c0"), 0.5], red: [hex("#ff2040"), 0.45], shock: [hex("#8fd6ff"), 0.6], poison: [hex("#58c43a"), 0.5] };
var STRAW = [TP.strawL, TP.straw, TP.straw, TP.burlapD, TP.burlapD];
var REST_MASK = new Uint8Array(24 * 38);
var REST_PX = new Uint32Array(24 * 38);
HERO2.forEach((row, r) => [...row].forEach((ch, c) => {
  if (ch !== ".") {
    REST_MASK[r * 24 + c] = 1;
    REST_PX[r * 24 + c] = hex(DUMMY_PAL[ch]);
  }
}));
var NEAREST = new Int16Array(24 * 38).fill(-1);
for (let r = 0; r < 38; r++)
  for (let c = 0; c < 24; c++) {
    let best = -1, bd = 1e9;
    for (let y = Math.max(0, r - 7); y < Math.min(38, r + 8); y++)
      for (let x = Math.max(0, c - 7); x < Math.min(24, c + 8); x++) {
        const d = (x - c) * (x - c) + (y - r) * (y - r);
        if (REST_MASK[y * 24 + x] && d < bd) {
          bd = d;
          best = y * 24 + x;
        }
      }
    NEAREST[r * 24 + c] = best;
  }

// pixelfx/core/poses.js
var READY = { crouch: 3, fx: 11, fy: -21, bx: 9, by: -21, ffx: 7, fbx: -7 };

// pixelfx/fx/melee/sword-slash.js
var sword_slash_exports = {};
__export(sword_slash_exports, {
  act: () => act,
  create: () => create,
  meta: () => meta
});
var meta = {
  name: "Sword slash",
  desc: "A tilted crescent whips round in two frames, cools from white to deep blue as it trails off, glints at the tip and throws sparks.",
  tags: ["melee", "slash", "sword", "combat", "directional", "one-shot"],
  size: [136, 104],
  origin: [44, 92],
  duration: 0.75,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#212f6b", "#2c58aa", "#3a8bd8", "#62c8f4", "#b8c9e8", "#e8f1ff", "#ffffff"],
    sparks: ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"],
    radius: 42,
    seed: 2
  }
};
var GUARD = { ...READY, weapon: "sword", fx: 12, fy: -21, sa: -0.85 };
var WIND = { ...GUARD, x: -8, crouch: 4, lean: -4, fx: -7, fy: -35, sa: -2.65, bx: 9, by: -25, armsFront: true, ffx: 9, fbx: -8 };
var CUT = { ...GUARD, x: 0, crouch: 2, lean: 3, fx: 16, fy: -37, sa: -1.45, bx: -7, by: -24, ffx: 11, fbx: -10, ghost: 1 };
var DOWN = { ...GUARD, x: 2, crouch: 5, lean: 5, fx: 20, fy: -21, sa: 0.62, bx: -9, by: -24, ffx: 13, fbx: -10, toeB: true };
var act = {
  target: { x: 58 },
  poses: [
    [-0.55, { ...GUARD, x: -8 }],
    [-0.3, WIND],
    [-0.08, { ...WIND, crouch: 5, lean: -5 }],
    [0, CUT, "snap"],
    [0.06, DOWN, "snap"],
    [0.3, { ...DOWN, x: 3, crouch: 6 }],
    [0.58, { ...GUARD, x: 1, crouch: 3, fx: 15, fy: -21, sa: 0.1, bx: -5, by: -21, ffx: 9, fbx: -7 }],
    [0.86, { ...GUARD, x: -8 }]
  ],
  hits: [{ t: 0.06, stop: 0.14, shake: 0.18, amp: 2, push: 2.8, straw: 18 }],
  dust: [{ t: 0.06, x: 16, n: 7, dir: 1 }, { t: 0.06, x: -11, n: 4, dir: -1 }]
};
function onArc(s, r, a) {
  const lx = Math.cos(a) * r, ly = Math.sin(a) * r * s.sy, c = Math.cos(s.rot), n = Math.sin(s.rot);
  return [s.cx + lx * c - ly * n, s.cy + lx * n + ly * c];
}
function crescent(p, s, ta, L, W3, age) {
  if (Math.abs(L) < 0.02 || W3 < 0.3) return;
  const R4 = s.ramp, n = R4.length, dir = Math.sign(L), span = Math.abs(L), c = Math.cos(s.rot), sn = Math.sin(s.rot), B2 = s.R + 2;
  p.shade(s.cx - B2, s.cy - B2, s.cx + B2, s.cy + B2, (x, y, out) => {
    const dx = x - s.cx, dy = y - s.cy, lx = dx * c + dy * sn, ly = (-dx * sn + dy * c) / s.sy, r = Math.hypot(lx, ly);
    if (r > s.R + 0.5 || r < s.R - W3 - 1) return;
    let u = dir * (Math.atan2(ly, lx) - ta) % TAU;
    if (u < 0) u += TAU;
    if (u > span) return;
    const v = u / span, w = W3 * Math.pow(Math.sin(Math.PI * Math.pow(v, 2.2)), 0.6);
    if (w < 0.35) return;
    const q = (s.R - r) / w;
    if (q < 0 || q > 1) return;
    const ci = q < 0.22 && age < 0.5 ? 0 : Math.round(q * (n - 1) * 0.75 + age * 2.4 - v * 0.8 + 0.4);
    out.c = R4[n - 1 - clamp(ci, 0, n - 1)];
    out.a = Math.min(1, v / 0.4);
  });
  for (let u = 0; u <= span; u += 0.3) {
    const [x, y] = onArc(s, s.R - W3 * 0.4, ta + dir * u);
    p.glow(x, y, 5 + W3, R4[n - 3], 0.22 * (1 - age) * (u / span));
  }
}
function drawSlash(p, s, t) {
  const u = t - s.t0;
  if (u < 0) return;
  const span = s.a1 - s.a0, head2 = ease.outExpo(clamp(u / s.sweep)), tail = smooth(s.sweep + s.hold, s.sweep + s.hold + s.trail, u);
  const age = clamp(u / (s.sweep + s.hold + s.trail));
  if (tail < 1) crescent(p, s, s.a0 + span * tail, span * (head2 - tail), s.W * (1 - tail * 0.55), age);
  const th = 0.7 * (1 - clamp((u - s.sweep - s.hold) / (s.trail + 0.2)));
  if (tail > 0.02 && th > 0)
    for (let k = 0; k <= tail; k += 0.6 / (Math.abs(span) * s.R)) {
      const [x, y] = onArc(s, s.R - 0.5, s.a0 + span * k);
      p.dot(x, y, s.ramp[1], th * (0.4 + 0.6 * k));
    }
}
function tipOf(s) {
  const [x, y] = onArc(s, s.R - s.W * 0.3, s.a1), [x2, y2] = onArc(s, s.R - s.W * 0.3, s.a1 + Math.sign(s.a1 - s.a0) * 0.05);
  const l = Math.hypot(x2 - x, y2 - y) || 1;
  return { x, y, dx: (x2 - x) / l, dy: (y2 - y) / l };
}
function create(o) {
  const C = fit(o.palette, 7), Rg = new Rng(o.seed), ps = new Particles({ rng: Rg, ground: () => 0, sparks: o.sparks });
  const R03 = o.radius, a0 = -2.55, a1 = 0.95;
  const A = { cx: 6, cy: -26, R: R03, sy: 0.6, rot: -0.38, a0, a1, W: 12, t0: 0, sweep: 0.06, hold: 0.06, trail: 0.24, ramp: C };
  const E = { ...A, R: R03 * (33 / 42), W: R03 * (4.5 / 42), a0: a0 + (a1 - a0) * 0.1, a1: a1 - (a1 - a0) * (0.15 / 3.5), t0: 0.017, hold: 0.03, trail: 0.2, ramp: C.slice(0, 6) };
  const tip = tipOf(A);
  let t = 0, landed = false;
  return {
    update(dt) {
      t += dt;
      if (!landed && t >= A.sweep) {
        landed = true;
        for (let i = 0; i < 10; i++) {
          const a = Math.atan2(tip.dy, tip.dx) + Rg.range(-0.5, 0.5), sp = Rg.range(150, 400);
          ps.spawn(P.SPARK, tip.x, tip.y, Math.cos(a) * sp, Math.sin(a) * sp, Rg.range(0.12, 0.35));
        }
        for (let i = 0; i < 16; i++) {
          const a = a0 + (a1 - a0) * Rg.range(0.3, 1), [x, y] = onArc(A, A.R, a);
          const ox = x - A.cx, oy = y - A.cy, l = Math.hypot(ox, oy) || 1, sp = Rg.range(30, 100);
          ps.spawn(P.MOTE, x, y, ox / l * sp, oy / l * sp - 10, Rg.range(0.25, 0.55), C[4 + Rg.int(0, 1)], 0.6);
        }
      }
      ps.update(dt);
    },
    draw(p) {
      drawSlash(p, E, t);
      drawSlash(p, A, t);
      const g = t - A.sweep * 0.6;
      if (g > 0 && g < 0.22) sparkle(p, tip.x, tip.y, 9 * ease.outBack(Math.min(1, g / 0.05)) * (1 - g / 0.22), C[5], C[3], 0.6);
      if (t < 0.3) {
        const [x, y] = onArc(A, A.R - 4, A.a0 + (A.a1 - A.a0) * ease.outExpo(clamp(t / A.sweep)));
        p.glow(x, y, 40, C[3], 0.5 * (1 - t / 0.3));
      }
      ps.draw(p);
    }
  };
}

// pixelfx/fx/melee/double-slash.js
var double_slash_exports = {};
__export(double_slash_exports, {
  act: () => act2,
  create: () => create2,
  meta: () => meta2
});

// pixelfx/fx/melee/_lib.js
var swing = (o) => ({ cx: 0, cy: 0, R: 30, sy: 1, rot: 0, a0: 0, dir: 1, k: 0, ...o });
function through(x, y, th, dir, R4, span, at2 = 0.55, extra = {}) {
  const a = th - dir * Math.PI / 2;
  return swing({ cx: x - Math.cos(a) * R4, cy: y - Math.sin(a) * R4, R: R4, sy: 1, rot: 0, a0: a - dir * span * at2, dir, span, ...extra });
}
function onSwing(s, r, u) {
  const a = s.a0 + s.dir * u, lx = Math.cos(a) * r, ly = Math.sin(a) * r * s.sy - s.k * (s.R - r), c = Math.cos(s.rot), n = Math.sin(s.rot);
  return [s.cx + lx * c - ly * n, s.cy + lx * n + ly * c];
}
function travel(s, u) {
  const [x0, y0] = onSwing(s, s.R, u), [x1, y1] = onSwing(s, s.R, u + 0.01), l = Math.hypot(x1 - x0, y1 - y0) || 1;
  return { x: x0, y: y0, dx: (x1 - x0) / l, dy: (y1 - y0) / l, a: s.a0 + s.dir * u };
}
function plane(s, x, y) {
  const c = Math.cos(s.rot), n = Math.sin(s.rot), dx = x - s.cx, dy = y - s.cy, lx = dx * c + dy * n, ly = -dx * n + dy * c;
  if (!s.k) return [Math.hypot(lx, ly / s.sy), Math.atan2(ly / s.sy, lx)];
  const m = ly + s.k * s.R, A = s.sy * s.sy - s.k * s.k, B2 = 2 * m * s.k, Cc = lx * lx * s.sy * s.sy + m * m;
  const r = (-B2 + Math.sqrt(B2 * B2 + 4 * A * Cc)) / (2 * A);
  return [r, Math.atan2((m - s.k * r) / s.sy, lx)];
}
function smear(p, s, u0, u1, wMax, fn, half = 0, pad = 1) {
  if (u1 - u0 < 5e-3) return;
  const c = Math.cos(s.rot), n = Math.sin(s.rot), A = s.R + pad + 1, Bn = A * s.sy + s.k * (wMax + 2);
  const hx = Math.hypot(A * c, Bn * n) + 1, hy = Math.hypot(A * n, Bn * c) + 1, rIn = s.R - wMax - 1;
  const over = Math.abs(n) * A + s.k * (wMax + 2) + 2, y0 = half > 0 ? s.cy - over : s.cy - hy, y1 = half < 0 ? s.cy + over : s.cy + hy;
  p.shade(s.cx - hx, y0, s.cx + hx, y1, (x, y, out) => {
    const [r, a] = plane(s, x, y);
    if (r > s.R + pad || r < rIn) return;
    if (half && (Math.sin(a) < 0 ? -1 : 1) !== half) return;
    let u = s.dir * (a - s.a0) % TAU;
    if (u < 0) u += TAU;
    while (u < u0) u += TAU;
    if (u > u1) return;
    return fn(u, r, out, a);
  });
}
function trace(p, s, r, u0, u1, c, a, half = 0, step = 0.6) {
  const du = step / Math.max(4, r);
  for (let u = u0; u <= u1; u += du) {
    const g = s.a0 + s.dir * u;
    if (half && (Math.sin(g) < 0 ? -1 : 1) !== half) continue;
    const [x, y] = onSwing(s, r, u), k = typeof a === "function" ? a(u) : a;
    if (k > 0) p.dot(x, y, typeof c === "function" ? c(u) : c, k);
  }
}
function glowAlong(p, s, r, u0, u1, rad, c, k, half = 0, step = 0.35) {
  for (let u = u0; u <= u1; u += step) {
    const g = s.a0 + s.dir * u;
    if (half && (Math.sin(g) < 0 ? -1 : 1) !== half) continue;
    const [x, y] = onSwing(s, r, u), kk = typeof k === "function" ? k(u) : k;
    if (kk > 4e-3) p.glow(x, y, rad, c, kk);
  }
}
function slash(p, s, t, half = 0) {
  const u = t - s.t0;
  if (u < 0) return;
  const R4 = s.ramp, n = R4.length, life = s.sweep + s.hold + s.trail, hot = s.hot ?? 0;
  const head2 = ease.outExpo(clamp(u / s.sweep)), tail = smooth(s.sweep + s.hold, life, u), age = clamp(u / life);
  const U = s.span * head2, T = s.span * tail, W3 = s.W * (1 - tail * 0.55);
  if (tail < 1 && U - T > 0.01) {
    smear(p, s, T, U, W3, (uu, r, out) => {
      const v = (uu - T) / (U - T), w = W3 * Math.pow(Math.sin(Math.PI * Math.pow(v, s.lens ? 1 : 2.2)), s.lens ? 0.75 : 0.6);
      if (w < 0.35) return;
      const q = (s.R - r) / w;
      if (q < 0 || q > 1) return;
      const ci = q < 0.22 && age < 0.5 || q < hot * 0.7 ? 0 : Math.round(q * (n - 1) * 0.75 + age * 2.4 - v * 0.8 + 0.4 - hot * 3);
      out.c = R4[n - 1 - clamp(ci, 0, n - 1)];
      out.a = Math.min(1, v / (s.lens ? 0.1 : 0.4));
    }, half);
    glowAlong(p, s, s.R - W3 * 0.4, T, U, 5 + W3, R4[n - 3], (uu) => (0.22 + hot * 0.3) * (1 - age) * ((uu - T) / (U - T)), half, 0.3);
  }
  const th = 0.7 * (1 - clamp((u - s.sweep - s.hold) / (s.trail + 0.2)));
  if (tail > 0.02 && th > 0) trace(p, s, s.R - 0.5, 0, T, R4[2], (uu) => th * (0.4 + 0.6 * uu / s.span), half);
}
var slashEnd = (s) => travel({ ...s, R: s.R - s.W * 0.3 }, s.span);
function shavings(ps, R4, s, n, colors, from = 0.3) {
  for (let i = 0; i < n; i++) {
    const [x, y] = onSwing(s, s.R, s.span * R4.range(from, 1)), ox = x - s.cx, oy = y - s.cy, l = Math.hypot(ox, oy) || 1, sp = R4.range(30, 100);
    ps.spawn(P.MOTE, x, y, ox / l * sp, Math.min(25, oy / l * sp) - 10, R4.range(0.25, 0.55), R4.pick(colors), 0.6);
  }
}
var OUTLINE = hex("#1a1422");
function sliver(p, x, y, a, r, arc, c, k) {
  const n = Math.ceil(r * arc * 2.2);
  for (let j = 0; j <= n; j++) {
    const u = j / n - 0.5, th = a + u * arc, w = 1.4 * (1 - Math.abs(u) * 2);
    for (let o = -w * 0.5; o <= w * 0.5 + 0.01; o += 0.5) p.dot(x + Math.cos(th) * (r + o), y + Math.sin(th) * (r + o), c, k);
  }
}

// pixelfx/fx/melee/double-slash.js
var meta2 = {
  name: "Double slash",
  desc: "A down cut, then an up cut that crosses it: the moment the X closes both strokes flash white, the crossing bursts with light and sparks, and a dotted X lingers.",
  tags: ["melee", "slash", "combo", "sword", "cross", "combat", "directional", "one-shot"],
  size: [164, 108],
  origin: [44, 92],
  duration: 0.8,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#2a0a22", "#5e1238", "#a01f4e", "#e0386a", "#ff86a6", "#ffd2dd", "#ffffff"],
    sparks: ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"],
    seed: 6
  }
};
var STANCE = { ...READY, weapon: "sword", fx: 12, fy: -21, sa: -0.85 };
var HIGH = { ...STANCE, x: -7, crouch: 4, lean: -4, fx: -7, fy: -35, sa: -2.65, bx: 9, by: -25, armsFront: true, ffx: 9, fbx: -8 };
var LOW = { ...STANCE, x: 3, crouch: 6, lean: 6, fx: 22, fy: -20, sa: 0.62, bx: -8, by: -24, ffx: 13, fbx: -10, toeB: true };
var act2 = {
  target: { x: 62 },
  poses: [
    [-0.42, { ...STANCE, x: -7 }],
    [-0.18, HIGH],
    [-0.04, { ...HIGH, crouch: 5 }],
    [0, { ...STANCE, x: 0, crouch: 2, lean: 3, fx: 16, fy: -37, sa: -1.45, bx: -7, by: -24, ffx: 11, fbx: -9, ghost: 1 }, "snap"],
    [0.06, LOW, "snap"],
    [0.14, { ...LOW, x: 4, crouch: 6, lean: 5, fx: 20, fy: -17, sa: 0.85, ghost: 1 }],
    [0.17, { ...LOW, x: 5, crouch: 3, lean: 5, fx: 22, fy: -28, sa: 0.1, by: -18, toeB: true, ghost: 1 }, "snap"],
    [0.21, { ...LOW, x: 6, crouch: 1, lean: 6, fx: 19, fy: -37, sa: -0.95, by: -18, ffx: 13, fby: -6 }, "snap"],
    [0.5, { ...LOW, x: 6, crouch: 3, lean: 3, fx: 18, fy: -36, sa: -1.05, by: -19, ffx: 12 }],
    [0.92, { ...STANCE, x: -7 }]
  ],
  hits: [
    { t: 0.06, stop: 0.05, shake: 0.08, amp: 1, push: 1.4, straw: 8 },
    { t: 0.16, stop: 0.14, shake: 0.2, amp: 2, push: 2.8, straw: 18, y: -28 }
  ],
  dust: [{ t: 0.06, x: 16, n: 5, dir: 1 }, { t: 0.17, x: -8, n: 4, dir: -1 }]
};
var UP = 0.14;
var R0 = 62;
var cut = (x, y, th, dir, span, extra) => through(x, y, th, dir, R0, span, 0.55, extra);
function create2(o) {
  const C = fit(o.palette, 7), Rg = new Rng(o.seed), ps = new Particles({ rng: Rg, ground: () => 0, sparks: o.sparks }), lights = new Lights();
  const X = 34, Y = -23;
  const down = cut(X, Y, 0.72, 1, 0.84, { W: 10, t0: 0, sweep: 0.06, hold: 0.07, trail: 0.24, ramp: C, lens: true });
  const up = cut(X, Y, -0.66, -1, 0.84, { W: 11, t0: UP, sweep: 0.06, hold: 0.06, trail: 0.26, ramp: C, lens: true });
  const ends = [slashEnd(down), slashEnd(up)], slivers = [-2.4, -1.1, 0.2, 1.6].map((a) => ({ a: a + Rg.range(-0.2, 0.2), r: Rg.range(5, 8), v: Rg.range(70, 120), arc: Rg.range(0.4, 0.7) }));
  const CLOSE = UP + 0.012;
  let t = 0, cut1 = false, cut2 = false, closed = false;
  return {
    update(dt) {
      t += dt;
      if (!cut1 && t >= down.sweep) {
        cut1 = true;
        shavings(ps, Rg, down, 10, [C[4], C[5]]);
        for (let i = 0; i < 6; i++) {
          const a = Math.atan2(ends[0].dy, ends[0].dx) + Rg.range(-0.5, 0.5), sp = Rg.range(120, 300);
          ps.spawn(P.SPARK, ends[0].x, ends[0].y, Math.cos(a) * sp, Math.sin(a) * sp, Rg.range(0.12, 0.3));
        }
      }
      if (!closed && t >= CLOSE) {
        closed = true;
        lights.add(X, Y, 56, C[3], 0.45, 0.4);
        lights.add(X, Y, 18, WHITE, 0.6, 0.08);
        for (let i = 0; i < 18; i++) {
          const a = Rg.range(-Math.PI, Math.PI) * 0.8, sp = Rg.range(140, 360);
          ps.spawn(P.SPARK, X, Y, Math.cos(a) * sp, Math.sin(a) * sp - 40, Rg.range(0.14, 0.4));
        }
        for (let i = 0; i < 5; i++) ps.spawn(P.STAR, X + Rg.range(-14, 14), Y + Rg.range(-12, 12), 0, -4, Rg.range(0.2, 0.4), Rg.chance(0.5) ? C[5] : WHITE, Rg.range(1, 2.2), Rg.range(0.05, 0.2));
      }
      if (!cut2 && t >= UP + up.sweep) {
        cut2 = true;
        shavings(ps, Rg, up, 12, [C[4], C[5]]);
      }
      ps.update(dt);
      lights.update(dt);
    },
    draw(p) {
      const flash = t >= CLOSE && t < CLOSE + 0.07 ? 1 : 0;
      down.hot = up.hot = flash;
      slash(p, down, t);
      slash(p, up, t);
      for (const [s, e] of [[down, ends[0]], [up, ends[1]]]) {
        const g = t - s.t0 - s.sweep * 0.6;
        if (g > 0 && g < 0.2) sparkle(p, e.x, e.y, 7 * ease.outBack(Math.min(1, g / 0.05)) * (1 - g / 0.2), C[5], C[3], 0.5);
      }
      const q = t - CLOSE;
      if (q >= 0 && q < 0.26) {
        const k = q / 0.26;
        flare(p, X, Y, 22 * Math.pow(1 - k, 1.4), 1 - k, C);
        p.glow(X, Y, 34, C[4], 0.35 * (1 - k));
      }
      if (q >= 0.03 && q < 0.15) {
        const k = (q - 0.03) / 0.12;
        for (const s of slivers) sliver(p, X, Y, s.a, s.r + s.v * (q - 0.03), s.arc * (1 - 0.4 * k), k < 0.4 ? C[6] : k < 0.7 ? C[5] : C[4], 1 - k);
      }
      for (const s of [down, up]) {
        const u = t - s.t0;
        if (u <= 0 || u >= 0.25) continue;
        const e = slashEnd({ ...s, span: s.span * ease.outExpo(clamp(u / s.sweep)) });
        p.glow(e.x, e.y, 40, C[3], 0.5 * (1 - u / 0.25));
      }
      ps.draw(p);
      lights.draw(p);
    }
  };
}

// pixelfx/fx/fire/fireball.js
var fireball_exports = {};
__export(fireball_exports, {
  draw: () => draw,
  meta: () => meta3
});

// pixelfx/fx/fire/_lib.js
function pnoise(x, period, seed = 0) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  const a = rand(wrap(i, period), seed), b = rand(wrap(i + 1, period), seed);
  return (a + (b - a) * u) * 2 - 1;
}
function noiseFor(D4) {
  if (!D4) return (tt, rate, seed = 0, off = 0) => noise(tt * rate + off, seed);
  return (tt, rate, seed = 0, off = 0) => {
    const P2 = Math.max(1, Math.round(rate * D4));
    return pnoise(tt / D4 * P2 + off, P2, seed);
  };
}
function looped(t, D4, count, seed, make, draw5) {
  for (let i = 0; i < count; i++) {
    const r = rng(seed, i), born = r.next() * D4, q = make(r, i);
    for (let age = wrap(t - born, D4); age < q.life; age += D4) draw5(q, age, i);
  }
}
var hotFirst = (F) => [...F].reverse();
var LAYERS = [[1, 1, 6], [0.76, 0.86, 4], [0.54, 0.68, 2], [0.3, 0.42, 0]];
var BACK_LAYERS = [[1, 1, 7], [0.76, 0.86, 5], [0.54, 0.68, 3], [0.3, 0.42, 2]];
function flameTongue(p, x, y, h, w, sx, N4, n, H2, layers = LAYERS, jit = 0.5, wob = 1.1) {
  if (h < 1) return;
  for (const [lw, lh, ri] of layers) {
    const L = h * lh, c = H2[ri];
    for (let r = 0; r <= L; r++) {
      const u = r / Math.max(1, L);
      const half = w * lw * Math.pow(1 - u, 0.85) * Math.min(1, (r + 1.5) / 3.5) + N4(9, n, r * 0.45) * jit;
      if (half < 0.3) continue;
      const cx = x + sx * u * u * lh + N4(4, n + 7, r * 0.2) * u * wob, Y = Math.round(y - r);
      for (let px = Math.round(cx - half), x1 = Math.round(cx + half); px <= x1; px++) p.px(px, Y, c);
    }
  }
}
function flameBlade(p, x, y, ux, uy, len2, w, bend2, N4, n, H2, layers = LAYERS, jit = 0.5, wob = 1.1) {
  if (len2 < 1) return;
  const nx = -uy, ny = ux;
  for (const [lw, lh, ri] of layers) {
    const L = len2 * lh, c = H2[ri];
    for (let r = 0; r <= L; r += 0.5) {
      const u = r / Math.max(1, L);
      const half = w * lw * Math.pow(1 - u, 0.85) * Math.min(1, (r + 1.5) / 3.5) + N4(9, n, r * 0.45) * jit;
      if (half < 0.3) continue;
      const off = bend2 * u * u * lh + N4(4, n + 7, r * 0.2) * u * wob, cx = x + ux * r + nx * off, cy = y + uy * r + ny * off;
      for (let q = -half; q <= half; q += 0.5) p.px(cx + nx * q, cy + ny * q, c);
    }
  }
}
function solid(p, x, y, r, c) {
  if (r < 0.6) return p.px(x, y, c);
  const cx = p.toX(x, y), cy = p.toY(x, y), r2 = r * r;
  for (let sy = Math.floor(cy - r); sy <= Math.ceil(cy + r); sy++) {
    const dy = sy + 0.5 - cy, s2 = r2 - dy * dy;
    if (s2 < 0) continue;
    const s = Math.sqrt(s2);
    for (let sx = Math.ceil(cx - s - 0.5); sx <= Math.floor(cx + s - 0.5); sx++) p.put(sx, sy, c, 1);
  }
}
function soft(p, x, y, r, c, a) {
  if (a <= 4e-3) return;
  if (r < 0.5) return p.blend(x, y, c, a);
  const cx = p.toX(x, y), cy = p.toY(x, y), r2 = r * r;
  for (let sy = Math.floor(cy - r); sy <= Math.ceil(cy + r); sy++) {
    const dy = sy + 0.5 - cy, s2 = r2 - dy * dy;
    if (s2 < 0) continue;
    const s = Math.sqrt(s2);
    for (let sx = Math.ceil(cx - s - 0.5); sx <= Math.floor(cx + s - 0.5); sx++) p.blendPx(sx, sy, c, a);
  }
}
function firePuff(p, x, y, k, size, frac3, H2, glowK = 0.18, tx = 0, ty = -1) {
  const age = 1 - k, n = H2.length, heat2 = Math.min(0.999, Math.pow(age, 0.62) + frac3 * 0.1);
  const idx = Math.min(n - 2, Math.floor(heat2 * (n - 1)));
  const r = size * (0.55 + 0.45 * Math.min(1, age * 7)) * (1 - age * 0.55), c = H2[idx];
  if (idx >= n - 2) return soft(p, x, y, r, c, Math.min(1, k * 3) * 0.85);
  solid(p, x, y, r, H2[Math.min(n - 1, idx + 2)]);
  if (r > 1.6 && ty > -0.99) solid(p, x + tx * r * 1.5, y + ty * r * 1.5, r * 0.3, H2[Math.min(n - 1, idx + 1)]);
  solid(p, x - r * 0.16, y - r * 0.22, r * 0.78, c);
  if (r > 1.6) solid(p, x + tx * r * 0.9, y + ty * r * 0.9, r * 0.42, c);
  if (idx <= 3 && r > 1.8) solid(p, x - r * 0.28, y - r * 0.34, r * 0.36, H2[Math.max(0, idx - 1)]);
  if (idx < 6) p.glow(x, y, r * 2.4 + 2, c, glowK * k);
}
var rampAt2 = (r, t) => r[Math.min(r.length - 1, Math.max(0, Math.floor(t * r.length)))];
function smokePuff(p, x, y, k, size, col = 0, big = false, aMul = 1) {
  const age = 1 - k;
  const r = size * (0.65 + Math.min(1, age * 2.5) * 0.45 + age * (big ? 0.5 : 0.4));
  const a = Math.min(1, age * 12) * Math.min(1, k * 2.4) * (big ? 0.7 : 0.58) * aMul;
  const c = col ? mix(col, rampAt2(SMOKE_RAMP, age), age) : rampAt2(SMOKE_RAMP, age * 1.05);
  soft(p, x, y, r, c, a * 0.45);
  soft(p, x + r * 0.05, y + r * 0.06, r * 0.74, c, a * 0.62);
  if (age < 0.5) soft(p, x - r * 0.22, y - r * 0.3, r * 0.5, mix(c, WHITE, 0.12), a * 0.4 * (1 - age * 2));
}
function ember(p, x, y, k, size, cols, ph) {
  if (k < 0.25 && Math.sin(ph) < 0) return;
  const c = k > 0.6 ? cols[0] : k > 0.3 ? cols[1] : cols[2];
  if (size >= 2) {
    const rim = k > 0.45 ? cols[2] : cols[3];
    p.px(x - 1, y, rim), p.px(x + 1, y, rim), p.px(x, y - 1, rim), p.px(x, y + 1, rim);
    p.px(x, y, c);
    p.glow(x, y, 8, c, 0.4 * k);
    return;
  }
  p.px(x, y, c);
  if (size > 1.4) p.px(x, y + 1, cols[3]);
  p.glow(x, y, 3 + size, c, 0.35 * k);
}
function spark(p, x, y, vx, vy, k, cols) {
  const sp = Math.hypot(vx, vy) || 1, ux = vx / sp, uy = vy / sp, len2 = Math.min(9, 1 + sp * 0.022);
  const head2 = k > 0.6 ? cols[0] : k > 0.3 ? cols[1] : cols[2];
  p.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.4, y - uy * len2 * 0.4, k > 0.5 ? head2 : cols[cols.length - 1]);
  p.line(x - ux * len2 * 0.45, y - uy * len2 * 0.45, x, y, head2);
  p.glow(x, y, 3, head2, 0.45 * k);
}
function along(x, v, a, k, t) {
  if (k <= 0) return [x + v * t + 0.5 * a * t * t, v + a * t];
  const e = Math.exp(-k * t), vt = a / k;
  return [x + vt * t + (v - vt) * (1 - e) / k, vt + (v - vt) * e];
}
function drift(x, y, vx, vy, t, ax, ay, kx, ky) {
  const X = along(x, vx, ax, kx, t), Y = along(y, vy, ay, ky, t);
  return [X[0], Y[0], X[1], Y[1]];
}
function floorLight(p, x, y, rx, ry, c, k) {
  if (k <= 4e-3 || rx < 1 || ry < 0.5) return;
  p.shade(x - rx, y - ry, x + rx, y + ry, (px, py, out) => {
    const dx = (px - x) / rx, dy = (py - y) / ry, d = dx * dx + dy * dy;
    if (d >= 1) return;
    const f = 1 - Math.sqrt(d);
    out.l = c;
    out.k = f * f * k;
  });
}
function simDraw(p, ps, H2, layer) {
  const all = ps.list, rest = [], fire = [];
  for (const q of all) (q.k === P.FIRE ? fire : rest).push(q);
  const puffs = (back) => {
    for (const q of fire) if (q.delay <= 0 && !!(q.flag & PF.BACK) === back) firePuff(p, q.x, q.y, q.life / q.max, q.size, q.seed % 1, H2);
  };
  ps.list = rest;
  if (layer !== "front") ps.draw(p, "back"), puffs(true);
  if (layer !== "back") puffs(false), ps.draw(p, "front");
  ps.list = all;
}
var SMOKE1 = hex("#5b5566");

// pixelfx/fx/fire/fireball.js
var meta3 = {
  name: "Fireball",
  desc: "A fireball flying right: a churning white-hot head with a corona of flame, a long torn tail of flame puffs cooling into smoke, embers shed behind.",
  tags: ["fire", "fireball", "projectile", "magic", "directional", "loop"],
  size: [136, 56],
  origin: [112, 28],
  duration: 1.2,
  loop: true,
  fps: 30,
  bg: "dark",
  options: {
    palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
    radius: 5,
    speed: 120,
    seed: 5
  }
};
var D = meta3.duration;
var NL = noiseFor(D);
var SMOKE12 = hex("#5b5566");
var BODY = [[30, 4.2, 0], [23, 4.4, -1.6], [22, 4.4, 1.6], [15, 4.6, 0]];
var CORONA = [[-1.3, 6, 1.1], [-1.8, 8, 1.2], [-2.3, 7, 1.1], [1.3, 6, 1.1], [1.8, 8, 1.2], [2.3, 7, 1.1]];
function head(p, H2, t, R03, S, hx, hy) {
  const ph = t / D;
  p.shade(hx - R03 * 2.4, hy - R03 * 1.7, hx + R03 * 1.5, hy + R03 * 1.7, (x, y, out) => {
    x -= hx;
    y -= hy;
    const d = Math.hypot(x, y), th = Math.atan2(y, x), back = Math.max(0, -Math.cos(th)), a = th / TAU;
    const bump = 0.55 * pnoise(a * 9 + ph * 9, 9, S) + 0.35 * pnoise(a * 5 - ph * 10, 5, S + 1);
    const rim = R03 * (1 + 0.55 * back * back) + bump;
    if (d > rim) return;
    const swirl = pnoise(a * 5 - ph * 10 + d * 0.45, 5, S + 2);
    const h = 1 - d / rim + 0.26 * swirl + 0.1 * (1 - back);
    if (rim - d < 1 && back < 0.3) return h > 0.3 ? H2[3] : H2[5];
    return h > 0.74 ? H2[0] : h > 0.58 ? H2[1] : h > 0.42 ? H2[2] : h > 0.27 ? H2[4] : h > 0.13 ? H2[5] : H2[6];
  });
}
function draw(p, t, o) {
  const F = fit(o.palette, 9), H2 = hotFirst(F), S = o.seed, R03 = o.radius, V = o.speed;
  const N4 = (rate, seed = 0, off = 0) => NL(t, rate, seed, off);
  const GLOW = mix(mix(H2[3], H2[4], 0.5), WHITE, 0.25), SMOKE = mix(SMOKE12, H2[6], 0.3), SPARKS = [H2[1], H2[2], H2[4], H2[5]], EMB = [H2[1], H2[2], H2[4], H2[6]];
  const hx = N4(3, S + 50) * 0.5, hy = N4(2.5, S + 51) * 0.7;
  const fire = [], smoke = [];
  looped(t, D, 130, S + 100, (r) => {
    const fl2 = r.range(0.22, 0.55), sm = r.chance(0.55), x = -r.range(2, 24);
    return { x, y: r.range(-1, 1) * (R03 - 0.1 * -x), v: V * r.range(0.3, 0.6), vy: r.range(-16, 16), fl: fl2, sm, sl: r.range(0.25, 0.45), s: r.range(1.3, 2.9), f: r.next() * 0.5 + 0.5 * (-x / 24), life: fl2 + (sm ? 0.45 : 0) };
  }, (q, age) => {
    const ta = Math.min(age, q.fl), [wx, y, wvx, vy] = drift(0, q.y, q.v, q.vy, ta, 0, -70, 4.5, 3);
    const x = q.x + wx - V * ta;
    if (age < q.fl) return fire.push([age, x, y, q]);
    if (!q.sm || age - q.fl > q.sl) return;
    const sa = age - q.fl, [sx, sy] = drift(x, y, wvx - V, vy * 0.6 - 6, sa, V * 2, -30, 2, 1.2);
    smoke.push([sa, sx, sy, q]);
  });
  for (const [sa, x, y, q] of smoke) smokePuff(p, x, y, 1 - sa / q.sl, q.s * 0.9, SMOKE);
  fire.sort((a, b) => b[0] - a[0]);
  for (const [age, x, y, q] of fire) {
    const u = age / q.fl;
    firePuff(p, x, y, 1 - u, q.s * (1 + 1.3 * u), q.f, H2, 0.07, -0.86, -0.5);
  }
  BODY.forEach(([len2, w, dy], i) => {
    const n = (S * 5 + i) * 17, L = len2 * (0.82 + 0.25 * N4(4, n)) * (1 + 0.3 * Math.max(0, N4(2.4, n + 3)));
    flameBlade(p, hx + 1, hy + dy * 0.5, -1, dy * 0.02, L, w * R03 / 5, N4(3, n + 5) * 3 + dy, N4, n, H2, LAYERS, 0.5, 1.1 + L * 0.05);
  });
  CORONA.forEach(([a, len2, w], i) => {
    const n = (S * 5 + i + 20) * 17, L = len2 * (0.7 + 0.4 * (0.5 + 0.5 * N4(6, n))), ox = Math.cos(a) * R03 * 0.85, oy = Math.sin(a) * R03 * 0.85;
    const dx = Math.cos(a) * 0.55 - 1, dy = Math.sin(a) * 0.55, l = Math.hypot(dx, dy);
    flameBlade(p, hx + ox, hy + oy, dx / l, dy / l, L, w, -Math.sign(a) * 1.5, N4, n, H2, LAYERS);
  });
  head(p, H2, t, R03, S, hx, hy);
  looped(t, D, 26, S + 200, (r) => ({ a: r.range(-2.4, 2.4), v: r.range(30, 70), life: r.range(0.08, 0.18) }), (q, age) => {
    const ca = Math.cos(q.a), sa = Math.sin(q.a), d = R03 * 0.9 + q.v * age, x = hx + ca * d - V * 0.4 * age, y = hy + sa * d;
    const k = 1 - age / q.life, L = 1 + 2 * k;
    p.line(x - ca * L + V * 0.02, y - sa * L, x, y, k > 0.5 ? H2[1] : H2[3]);
    p.glow(x, y, 3, H2[2], 0.4 * k);
  });
  looped(t, D, 30, S + 300, (r) => ({ x: -r.range(2, 16), y: r.range(-3, 3), v: V * r.range(0.3, 0.8), vy: r.range(-20, 20), life: r.range(0.25, 0.55), big: r.chance(0.25), ph: r.range(0, 6.3) }), (q, age) => {
    const [wx, y, wvx, vy] = drift(0, q.y, q.v, q.vy, age, 0, 50, 3, 2);
    const x = q.x + wx - V * age, k = 1 - age / q.life;
    if (q.big) ember(p, x, y, k, 2, EMB, age * 40 + q.ph);
    else spark(p, x, y, wvx - V, vy, k, SPARKS);
  });
  const fl = 0.85 + 0.15 * N4(9, S + 7);
  p.glowLine(hx - 6, hy, -50, -2, 12, GLOW, 0.2 * fl);
  p.glow(hx - 2, hy, 42, GLOW, 0.42 * fl);
  p.glow(hx, hy, 13, H2[1], 0.3 * fl);
}

// pixelfx/fx/fire/flame-pillar.js
var flame_pillar_exports = {};
__export(flame_pillar_exports, {
  create: () => create3,
  meta: () => meta4
});
var meta4 = {
  name: "Flame pillar",
  desc: "The floor cracks and glows, a column of fire erupts white-hot and roars, spewing embers and shedding flame, then collapses into rolling smoke.",
  tags: ["fire", "pillar", "eruption", "spell", "ground", "one-shot"],
  size: [184, 256],
  origin: [92, 232],
  duration: 5,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
    stone: "#4a3f69",
    height: 140,
    seed: 5
  }
};
var ERUPT = 0.55;
var RISE = 0.12;
var FALL = 1.95;
var GONE = 2.45;
var SOOT = hex("#0d0a12");
var OUTLINE2 = hex("#1a1422");
var WARM = rgb(255, 176, 96);
function stone(c) {
  c = hex(c);
  return { light: mix(scale(c, 1.35), WHITE, 0.08), body: c, shade: scale(c, 0.64), dust: mix(scale(c, 1.2), rgb(150, 140, 150), 0.3) };
}
function rock(p, b, st) {
  const r = 0.6 + b.s * 0.75, fade = Math.min(1, b.life / 0.5), lx = Math.cos(b.a) * r * 0.4, ly = Math.sin(b.a) * r * 0.4;
  p.shade(b.x - r - 1, b.y - r - 1, b.x + r + 1, b.y + r + 1, (x, y, out) => {
    const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx * 1.15, dy);
    if (d > r + 0.9) return;
    const lit = dx * lx + dy * ly;
    out.c = d > r ? OUTLINE2 : lit < -0.4 ? st.light : lit > 0.6 ? st.shade : st.body;
    out.a = fade;
  });
}
function create3(o) {
  const F = fit(o.palette, 9), H2 = hotFirst(F), HMAX = o.height, st = stone(o.stone), R4 = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R4, ground: floor, sparks: [H2[1], H2[2], H2[4], H2[5]] });
  const bits = new Bits({ ground: floor }), lights = new Lights();
  const GLOW = mix(mix(H2[3], H2[4], 0.5), WHITE, 0.25), S = o.seed * 13;
  const cracks2 = [];
  const crack = (x, y, a, len2, t0, w) => {
    const pts = [[x, y]];
    for (let d = 0; d < len2; d += 2) a += R4.range(-0.55, 0.55), x += Math.cos(a) * 2, y += Math.sin(a) * 0.76, pts.push([x, y]);
    cracks2.push({ pts, t0, grow: R4.range(0.22, 0.36), w });
    return pts;
  };
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU + R4.range(-0.25, 0.25), pts = crack(R4.range(-1, 1), R4.range(-0.3, 0.3), a, R4.range(20, 40), R4.range(0, 0.16), 1);
    const j = 3 + R4.int(0, pts.length - 6);
    if (pts.length > 8) crack(pts[j][0], pts[j][1], a + R4.sign() * R4.range(0.5, 1), R4.range(6, 14), 0.18 + R4.range(0, 0.15), 0);
  }
  const strands = Array.from({ length: 7 }, (_, i) => ({ o: (rand(i, S, 1) - 0.5) * 1.4, w: 0.05 + rand(i, S, 2) * 0.06, f: 1 + rand(i, S, 3) * 2 }));
  let t = 0, erupted = false, fell = false;
  const height = (tt) => tt < ERUPT ? 0 : tt < ERUPT + RISE ? HMAX * ease.outCubic((tt - ERUPT) / RISE) : tt < FALL ? HMAX * (1 + 0.05 * noise(tt * 3, S)) : HMAX * (1 - ease.inQuad(clamp((tt - FALL) / (GONE - FALL))));
  const width2 = (tt) => tt < ERUPT ? 0 : tt < FALL ? 12 * (1 + 0.45 * Math.exp(-(tt - ERUPT) * 7)) * (0.94 + 0.06 * noise(tt * 9, S + 1)) : 12 * (1 - smooth(FALL, GONE, tt)) + 1.5 * (1 - smooth(GONE - 0.1, GONE, tt));
  const heat2 = (tt) => smooth(0, ERUPT, tt) * 0.75 + 0.25 * smooth(ERUPT - 0.05, ERUPT + 0.1, tt) - smooth(GONE - 0.3, meta4.duration - 0.6, tt) * 1.05;
  function column(p) {
    const h = height(t), w0 = width2(t);
    if (h < 1 || w0 < 0.3) return;
    if (t < FALL + 0.25) {
      const k = clamp(w0 / 12), NZ = (rate, seed, off) => noise(t * rate + off, seed);
      for (let i = 0; i < 5; i++) {
        const n = (S + i) * 17, dx = (i - 2) * w0 * 0.4, th = (12 + 12 * (0.5 + 0.5 * noise(t * 3.3 + i, n))) * k * (i === 2 ? 1.2 : i % 4 === 0 ? 0.6 : 0.9);
        flameTongue(p, dx + noise(t * 2, n + 2) * 1.5, -h + 12, th, 3.4 * k * (i % 4 === 0 ? 0.7 : 1), -dx * 0.3 + noise(t * 2.2, n + 1) * 3, NZ, n, H2, LAYERS);
      }
    }
    const lvlC = [H2[0], H2[1], H2[2], H2[3], H2[4], H2[5], H2[6], H2[7]];
    for (let y = 0; y >= -h; y--) {
      const v = -y / h, cx = noise(-y * 0.04 + t * 1.6, S + 2) * 1.6 * v;
      const foot = 1 + 0.7 * Math.max(0, 1 - -y / 12) ** 2, top = 1 - smooth(0.82, 1, v) * 0.7;
      const wl = w0 * foot * top * (1 + 0.65 * Math.max(0, noise(y * 0.2 + t * 8, S + 3)) ** 1.5), wr = w0 * foot * top * (1 + 0.65 * Math.max(0, noise(y * 0.2 + t * 8, S + 4)) ** 1.5);
      const pulse = (-y * 0.032 + t * 3.6) % 1 < 0.09 ? 1 : 0;
      for (let x = Math.floor(cx - wl * 1.15); x <= Math.ceil(cx + wr * 1.15); x++) {
        const dx = x + 0.5 - cx, q = Math.abs(dx) / (dx < 0 ? wl : wr);
        if (q > 1.15) continue;
        let lvl = q < 0.12 ? 0 : q < 0.26 ? 1 : q < 0.42 ? 2 : q < 0.56 ? 3 : q < 0.7 ? 4 : q < 0.84 ? 5 : q < 0.96 ? 6 : 7;
        for (const s of strands) if (Math.abs(dx / w0 - s.o - 0.06 * Math.sin(t * s.f * 3 + s.o * 9)) < s.w) lvl = Math.max(0, lvl - 1);
        lvl = Math.max(0, lvl - pulse);
        if (lvl === 7 && rand(x, y, Math.floor(t * 20)) < 0.5) continue;
        p.px(x, y, lvlC[lvl]);
      }
      if (y % 12 === 0) p.glow(cx, y, w0 * 2.4 + 8, GLOW, 0.28 * clamp(w0 / 12));
    }
    p.glow(0, -h * 0.45, 92, GLOW, 0.3 * clamp(w0 / 12));
  }
  function cracksDraw(p) {
    const k = heat2(t);
    if (k <= -0.05) return;
    for (const c of cracks2) {
      const n = Math.floor(c.pts.length * clamp((t - c.t0) / c.grow));
      for (let i = 1; i < n; i++) {
        const u = i / c.pts.length, hot = k * (1 - 0.45 * u), [x0, y0] = c.pts[i - 1], [x1, y1] = c.pts[i];
        if (hot < 0) {
          const a = 1 + hot * 3;
          if (a > 0) p.line(x0, y0, x1, y1, SOOT, a);
          continue;
        }
        const col = hot > 0.85 ? H2[1] : hot > 0.65 ? H2[2] : hot > 0.45 ? H2[4] : hot > 0.25 ? H2[5] : hot > 0.1 ? H2[6] : H2[7];
        if (c.w && i < c.pts.length * 0.5 && hot > 0.2) p.line(x0, y0 + 1, x1, y1 + 1, hot > 0.6 ? H2[5] : H2[6]), p.line(x0, y0 - 1, x1, y1 - 1, H2[7]);
        p.line(x0, y0, x1, y1, col);
        if (i % 2 === 0) p.glow(x1, y1, 5 + 7 * hot, GLOW, 0.3 * hot);
      }
    }
    if (k > 0) floorLight(p, 0, 0.5, 44, 8, GLOW, 0.35 * k);
  }
  return {
    update(dt) {
      t += dt;
      if (t < ERUPT && R4.chance(0.6 * dt * 60 * smooth(0.15, ERUPT, t))) ps.spawn(P.FIRE, R4.range(-5, 5), -1, R4.range(-6, 6), -R4.range(20, 45), R4.range(0.15, 0.3), 0, R4.range(1, 2.2));
      if (t < ERUPT && R4.chance(0.5 * dt * 60 * smooth(0, ERUPT, t))) {
        const c = R4.pick(cracks2), i = R4.int(0, Math.floor(c.pts.length * clamp((t - c.t0) / c.grow)) - 1);
        if (i >= 0) {
          const [x, y] = c.pts[i];
          if (R4.chance(0.5)) ps.spawn(P.FIRE, x, y - 1, R4.range(-5, 5), -R4.range(15, 35), R4.range(0.15, 0.3), 0, R4.range(0.8, 1.6));
          else ps.spawn(P.EMBER, x, y - 1, R4.range(-15, 15), -R4.range(30, 70), R4.range(0.5, 1), H2[3], 1);
        }
      }
      if (!erupted && t >= ERUPT) {
        erupted = true;
        lights.add(0, -40, 90, WARM, 0.7, 0.6);
        lights.add(0, -8, 44, WHITE, 0.7, 0.1);
        for (let i = 0; i < 70; i++) {
          const a = -Math.PI / 2 + R4.range(-1.1, 1.1), sp = R4.range(100, 260);
          ps.spawn(P.SPARK, R4.range(-4, 4), -2, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.25, 0.7));
        }
        for (let i = 0; i < 18; i++) bits.add({ kind: B.CHUNK, x: R4.range(-6, 6), y: -2, vx: R4.range(-110, 110), vy: -R4.range(150, 330), g: 1, drag: 0.4, bounce: 0.3, life: R4.range(1.6, 2.4), a: R4.range(0, TAU), va: R4.range(-16, 16), s: R4.int(1, 3) });
        for (let i = 0; i < 60; i++) {
          const a = -Math.PI / 2 + R4.range(-0.9, 0.9), sp = R4.range(80, 260);
          ps.spawn(P.GRIT, R4.range(-5, 5), -1, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(1, 1.8), R4.pick([st.light, st.body, st.body, st.shade]), R4.chance(0.4) ? 2 : 1);
        }
        for (let i = 0; i < 14; i++) {
          const s = R4.sign();
          ps.spawn(P.SMOKE, s * R4.range(2, 10), -R4.range(1, 4), s * R4.range(40, 110), -R4.range(2, 10), R4.range(1, 1.8), st.dust, R4.range(4, 7), R4.range(0, 0.06), PF.BIG);
        }
      }
      const h = height(t), w = width2(t);
      if (t > ERUPT && t < GONE && h > 4) {
        if (R4.chance(0.9 * dt * 60)) {
          const s = R4.sign(), y = -R4.range(4, h * 0.9);
          ps.spawn(P.FIRE, s * w * R4.range(0.7, 1.1), y, s * R4.range(15, 40), -R4.range(30, 70), R4.range(0.25, 0.5), 0, R4.range(1.6, 3.2), 0, R4.chance(0.35) ? PF.SMOKES : 0);
        }
        if (R4.chance(0.7 * dt * 60)) ps.spawn(P.FIRE, R4.range(-w, w), -h + R4.range(0, 6), R4.range(-20, 20), -R4.range(30, 80), R4.range(0.35, 0.7), 0, R4.range(3, 5.5), 0, R4.chance(0.6) ? PF.SMOKES | (t < FALL - 0.3 ? PF.BIG : 0) : 0);
        if (t < FALL && R4.chance(0.5 * dt * 60)) ps.spawn(P.EMBER, R4.range(-w, w) * 0.6, -h + 4, R4.range(-60, 60), -R4.range(50, 110), R4.range(0.7, 1.3), H2[3], R4.chance(0.2) ? 2 : 1);
      }
      if (t >= FALL && !fell) fell = true;
      if (fell && t < GONE - 0.1 && R4.chance(1.6 * dt * 60)) ps.spawn(P.FIRE, R4.range(-w - 2, w + 2), -h - R4.range(0, 8), R4.range(-30, 30), -R4.range(10, 50), R4.range(0.4, 0.75), 0, R4.range(3.5, 6.5), 0, PF.SMOKES);
      bits.update(dt);
      for (const b of bits.list)
        if (b.rest && !b.dusted) {
          b.dusted = true;
          for (let i = 0; i < 3; i++) ps.spawn(P.DUST, b.x + R4.range(-1.5, 1.5), -0.5, R4.sign() * R4.range(8, 35), -R4.range(2, 18), R4.range(0.3, 0.6), st.dust, R4.range(1.3, 2.6));
        }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      cracksDraw(p);
      simDraw(p, ps, H2, "back");
      const k = (t - ERUPT) / 0.45;
      if (k > 0 && k < 1) band(p, 0, 0.5, 84 * ease.outCubic(k), 0.18, Math.max(1, 4 * (1 - k)), 1.15 - k, [st.body, st.light, H2[4], H2[1]], (g) => Math.sin(g) < 0);
    },
    draw(p) {
      column(p);
      for (const b of bits.list) rock(p, b, st);
      simDraw(p, ps, H2, "front");
      const k = (t - ERUPT) / 0.45;
      if (k > 0 && k < 1) band(p, 0, 0.5, 84 * ease.outCubic(k), 0.18, Math.max(1, 4 * (1 - k)), 1.15 - k, [st.body, st.light, H2[4], H2[1]], (g) => Math.sin(g) >= 0, k < 0.15);
      const f = (t - ERUPT) / 0.08;
      if (f > 0 && f < 1) {
        p.ellipse(0, -2, 16 * (1 - f * 0.3), 6, H2[2]);
        p.ellipse(0, -3, 11 * (1 - f * 0.3), 4, f < 0.5 ? WHITE : H2[1]);
      }
      lights.draw(p);
    }
  };
}

// pixelfx/fx/fire/fire-ring.js
var fire_ring_exports = {};
__export(fire_ring_exports, {
  act: () => act3,
  create: () => create4,
  meta: () => meta5
});
var meta5 = {
  name: "Fire ring",
  desc: "A white flash at the feet, then flames race outward along the floor in a ring, flaring as the front passes and burning down behind it over a smouldering scorch.",
  tags: ["fire", "ring", "nova", "aoe", "spell", "ground", "one-shot"],
  size: [224, 128],
  origin: [112, 92],
  duration: 3.9,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"],
    reach: 92,
    seed: 6
  }
};
var HIGH2 = { turn: 1.15, crouch: 0, fx: -7, fy: -44, bx: 8, by: -44, ffx: -5, fbx: 6 };
var SLAM = { turn: 1.15, crouch: 8, lean: 3, fx: -9, fy: -8, bx: 11, by: -8, ffx: -8, fbx: 9 };
var EASE = { turn: 1, crouch: 2, fx: -8, fy: -17, bx: 9, by: -17, ffx: -4, fbx: 5 };
var act3 = {
  target: { x: 70 },
  poses: [
    [-0.32, READY],
    [0.02, HIGH2],
    [0.27, { ...HIGH2, y: -1 }],
    [0.32, SLAM, "snap"],
    [0.85, { ...SLAM, crouch: 7 }],
    [1.5, EASE],
    [2.4, READY],
    [3.9, READY]
  ],
  hits: [
    { t: 0.32, stop: 0.1, shake: 0.28, amp: 3, target: false },
    { t: 0.6, push: 1.2, straw: 10, y: -8, skin: "char" },
    { t: 3.5, push: 0, straw: 0, flash: 0, skin: null }
  ],
  dust: [{ t: 0.32, x: 10, n: 6, dir: 1 }, { t: 0.32, x: -10, n: 6, dir: -1 }]
};
var SY = 0.2;
var CHARGE = 0.32;
var SPREAD = 0.75;
var SOOT2 = hex("#0d0a12");
var SOOT22 = hex("#17121d");
var WARM2 = rgb(255, 176, 96);
var EMBER_LAYERS = [[1, 1, 7], [0.7, 0.8, 6], [0.4, 0.55, 5]];
function create4(o) {
  const F = fit(o.palette, 9), H2 = hotFirst(F), REACH2 = o.reach, R4 = new Rng(o.seed), floor = () => 0, S = o.seed * 7;
  const ps = new Particles({ rng: R4, ground: floor, sparks: [H2[1], H2[2], H2[4], H2[5]] }), lights = new Lights();
  const GLOW = mix(mix(H2[3], H2[4], 0.5), WHITE, 0.25);
  const front = (t2) => REACH2 * ease.outCubic(clamp((t2 - CHARGE) / SPREAD));
  const reachedAt = (d) => CHARGE + SPREAD * (1 - Math.cbrt(1 - Math.min(1, d / REACH2)));
  const sites = [];
  for (let r = 10; r <= REACH2; r += 9) {
    const per = TAU * Math.sqrt((r * r + (r * SY) ** 2) / 2), n = Math.max(5, Math.round(per / 8.5));
    for (let k = 0; k < n; k++) {
      const a = (k + R4.range(0.15, 0.85)) / n * TAU, rr = r + R4.range(-3, 3), q = Math.min(1, rr / REACH2);
      sites.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr * SY, back: Math.sin(a) < 0, t0: reachedAt(rr) + R4.range(0, 0.04), life: (0.3 + 1 * q * q) * R4.range(0.85, 1.2), h: R4.range(9, 15) * (0.6 + 0.55 * q), w: R4.range(1.8, 2.7) * (0.75 + 0.3 * q), n: R4.int(0, 1e5) });
    }
  }
  sites.sort((a, b) => a.y - b.y);
  let t = 0, burst = false;
  const flames = (p, back) => {
    const NZ = (rate, seed = 0, off = 0) => noise(t * rate + off, seed);
    for (const s of sites) {
      if (s.back !== back) continue;
      const age = t - s.t0;
      if (age < 0 || age > s.life) continue;
      const u = age / s.life, rise = ease.outBack(clamp(age / 0.08), 2), fade = 1 - Math.pow(Math.max(0, (u - 0.1) / 0.9), 1.3);
      const h = s.h * rise * fade * (0.85 + 0.15 * noise(t * 3.3, s.n)) * (1 + 0.5 * Math.max(0, noise(t * 2.6, s.n + 70) - 0.55));
      if (h < 1) continue;
      const L = u < 0.3 ? back ? BACK_LAYERS : LAYERS : u < 0.65 ? BACK_LAYERS : EMBER_LAYERS;
      flameTongue(p, s.x, s.y, h, s.w * (0.6 + 0.4 * fade), NZ(2.2, s.n + 40) * 1.5 - s.x * 0.02, NZ, s.n, H2, L);
    }
  };
  const scorch3 = (p) => {
    const fr = front(t), end = 1 - smooth(meta5.duration - 1.2, meta5.duration - 0.15, t);
    if (fr < 1 || end <= 0) return;
    for (let y = Math.floor(-fr * SY); y <= Math.ceil(fr * SY); y++)
      for (let x = Math.floor(-fr); x <= Math.ceil(fr); x++) {
        const d = Math.hypot(x + 0.5, (y + 0.5) / SY);
        if (d > fr) continue;
        const since = t - reachedAt(d), h = rand(x, y, S), hot = 1 - since / (1.2 + h * 0.9);
        if (hot > 0 && h < 0.03 + 0.06 * hot) {
          p.px(x, y, hot > 0.7 ? H2[3] : hot > 0.45 ? H2[4] : hot > 0.2 ? H2[5] : H2[6]);
          p.light(x, y, H2[4], 0.3 * hot);
          continue;
        }
        p.blend(x, y, h < 0.5 ? SOOT2 : SOOT22, Math.min(1, since * 3) * (0.55 - d / REACH2 * 0.25) * end);
      }
  };
  const ring2 = (p, back) => {
    const k = (t - CHARGE) / (SPREAD + 0.1);
    if (k < 0 || k >= 1) return;
    band(p, 0, 0, front(t) + 1.5, SY, Math.max(1.5, 6 * (1 - k)), k < 0.75 ? 1 : (1 - k) / 0.25, [H2[6], H2[4], H2[2], H2[1]], (g) => Math.sin(g) < 0 === back, k < 0.12);
  };
  return {
    update(dt) {
      t += dt;
      if (t < CHARGE - 0.05 && R4.chance(0.9 * dt * 60)) {
        const a = R4.range(0, TAU), d = R4.range(26, 54), T = R4.range(0.18, 0.26), v = d * 3 / (Math.exp(3 * T) - 1);
        const x = Math.cos(a) * d, y = Math.min(-2, -6 + Math.sin(a) * d * 0.45), l = Math.hypot(x, y + 4) || 1;
        ps.spawn(P.STREAK, x, y, -x / l * v, (-4 - y) / l * v, T, R4.chance(0.5) ? H2[2] : H2[3]);
      }
      if (t < CHARGE && R4.chance(0.5 * dt * 60 * (t / CHARGE))) ps.spawn(P.FIRE, R4.range(-4, 4), -1, R4.range(-8, 8), -R4.range(20, 40), R4.range(0.12, 0.24), 0, R4.range(1, 2.2));
      if (!burst && t >= CHARGE) {
        burst = true;
        lights.add(0, -18, 64, WARM2, 0.85, 0.5);
        lights.add(0, -6, 30, WHITE, 0.8, 0.08);
        for (let i = 0; i < 40; i++) {
          const a = R4.range(0, TAU), sp = R4.range(80, 220);
          ps.spawn(P.SPARK, Math.cos(a) * 3, -2, Math.cos(a) * sp, Math.sin(a) * sp * 0.4 - R4.range(40, 120), R4.range(0.2, 0.5));
        }
      }
      if (t > CHARGE && t < CHARGE + SPREAD + 1.2)
        for (let i = 0; i < 3; i++) {
          if (!R4.chance(0.75 * dt * 60)) continue;
          const s = R4.pick(sites), age = t - s.t0;
          if (age < 0 || age > s.life * 0.7) continue;
          ps.spawn(P.FIRE, s.x + R4.range(-1, 1), s.y - s.h * 0.6, R4.range(-5, 5), -R4.range(20, 40), R4.range(0.2, 0.4), 0, R4.range(1.2, 2.4), 0, R4.chance(0.5) ? PF.SMOKES | (s.back ? PF.BACK : 0) : s.back ? PF.BACK : 0);
          if (R4.chance(0.12)) ps.spawn(P.EMBER, s.x, s.y - s.h * 0.5, R4.range(-15, 15), -R4.range(30, 70), R4.range(0.6, 1.3), H2[3], 1, 0, s.back ? PF.BACK : 0);
        }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      scorch3(p);
      ring2(p, true);
      flames(p, true);
      simDraw(p, ps, H2, "back");
      const fr = front(t), k = t < CHARGE ? 0 : 1 - smooth(CHARGE + SPREAD, CHARGE + SPREAD + 1.4, t);
      if (k > 0) for (let i = 0; i < 16; i++) p.glow(Math.cos(i / 16 * TAU) * fr, Math.sin(i / 16 * TAU) * fr * SY - 3, 16, GLOW, 0.2 * k);
    },
    draw(p) {
      ring2(p, false);
      flames(p, false);
      simDraw(p, ps, H2, "front");
      if (t < CHARGE) p.glow(0, -3, 8 + 22 * (t / CHARGE), GLOW, 0.6 * (t / CHARGE));
      if (t >= CHARGE && t < CHARGE + 0.1) {
        const k2 = 1 - (t - CHARGE) / 0.1;
        p.ellipse(0, -1, 14 * (0.6 + 0.4 * k2), 4, H2[2]);
        p.ellipse(0, -1, 9 * (0.6 + 0.4 * k2), 2.6, k2 > 0.5 ? WHITE : H2[1]);
      }
      const k = smooth(CHARGE - 0.05, CHARGE, t) * (1 - smooth(CHARGE + SPREAD * 0.5, CHARGE + SPREAD + 1.2, t));
      if (k > 0) p.glow(0, -6, 92, GLOW, 0.3 * k);
      lights.draw(p);
    }
  };
}

// pixelfx/fx/explosions/small-explosion.js
var small_explosion_exports = {};
__export(small_explosion_exports, {
  create: () => create5,
  meta: () => meta6
});
var meta6 = {
  name: "Explosion",
  desc: "A ground blast: a white flash and shock rings, fire that cools into a rolling smoke column, sparks, burning brands that land and keep burning, tumbling rocks and a glowing scorch.",
  tags: ["explosion", "fire", "smoke", "debris", "impact", "one-shot"],
  size: [300, 240],
  origin: [150, 196],
  duration: 5.4,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: ["#4a1712", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b", "#fff3a6", "#ffffff"], stone: "#4a3f69", size: 1, seed: 7 }
};
var SOOT3 = hex("#0d0a12");
var SOOT23 = hex("#17121d");
var OUTLINE3 = hex("#1a1422");
var WARM3 = rgb(255, 176, 96);
function stone2(c) {
  c = hex(c);
  return { light: mix(scale(c, 1.35), WHITE, 0.08), body: c, shade: scale(c, 0.64), dust: mix(scale(c, 1.2), rgb(150, 140, 150), 0.3) };
}
function scorch(p, F, t, rx0, cool, fade) {
  if (fade <= 0) return;
  const rx = rx0 * Math.min(1, t / 0.08), ry = 4, heat2 = [...F].reverse();
  for (let y = 0; y <= 2; y++)
    for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
      const dx = (x + 0.5) / rx, dy = (y + 0.5) / ry, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 1) continue;
      const k = rand(x * 31 + y, 3), T = Math.pow(clamp(1 - t / cool), 1.4) * (1.25 - d) - k * 0.35;
      if (T > 0.06) {
        const c = heat2[Math.min(heat2.length - 1, Math.floor((1 - Math.min(1, T)) * (heat2.length - 1)))];
        p.dot(x, y, c, fade);
        if ((x & 3) === 0) p.glow(x + 0.5, y, 6, c, 0.18 * T * fade);
      } else p.dot(x, y, d < 0.5 ? SOOT3 : SOOT23, (d < 0.95 - k * 0.3 ? 1 : 1 - d) * fade);
    }
}
function rock2(p, b, st) {
  const r = 0.6 + b.s * 0.75, fade = Math.min(1, b.life / 0.5), lx = Math.cos(b.a) * r * 0.4, ly = Math.sin(b.a) * r * 0.4;
  p.shade(b.x - r - 1, b.y - r - 1, b.x + r + 1, b.y + r + 1, (x, y, out) => {
    const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx * 1.15, dy);
    if (d > r + 0.9) return;
    const lit = dx * lx + dy * ly;
    out.c = d > r ? OUTLINE3 : lit < -0.4 ? st.light : lit > 0.6 ? st.shade : st.body;
    out.a = fade;
  });
}
function create5(o) {
  const F = fit(o.palette, 8), S = o.size, RAD = 18 * S, POWER = 0.9 * Math.pow(S, 0.8), EARTH = 1.6, st = stone2(o.stone);
  const R4 = new Rng(o.seed), floor = () => 0;
  let blazes;
  const ps = new Particles({ rng: R4, ground: floor, sparks: [F[6], F[5], F[3], F[2]], onLand: (x, y) => blazes.add(x, y - 0.25, R4.range(0.9, 1.5), R4.range(0.55, 0.85)) });
  blazes = new Blazes(ps);
  const rocks = new Bits({ ground: floor }), lights = new Lights(), flashes = [], rings = [];
  const Y = -RAD * 0.3;
  let t = 0;
  flashes.push({ r: RAD * 1.05, life: 0.06, max: 0.06 });
  rings.push({ r0: RAD * 0.45, r1: RAD * 2.7, life: 0.34, max: 0.34, thick: 3, c: F[5] }, { r0: RAD * 0.3, r1: RAD * 1.6, life: 0.22, max: 0.22, thick: 1.8, c: F[3] });
  lights.add(0, Y, RAD * 3.4, WARM3, 0.6 * POWER, 0.7);
  lights.add(0, Y, RAD * 1.6, WHITE, 0.6, 0.08);
  for (let i = 0; i < 5; i++) ps.spawn(P.FIRE, R4.range(-2.5, 2.5), Y + R4.range(-2.5, 2.5), R4.range(-20, 20), R4.range(-40, -10), R4.range(0.18, 0.3), 0, R4.range(RAD * 0.4, RAD * 0.55));
  for (let i = 0; i < Math.round(28 * POWER); i++) {
    const a = R4.range(0, TAU), d = R4.range(0, RAD * 0.55), sp = R4.range(40, 210) * POWER;
    ps.spawn(P.FIRE, Math.cos(a) * d, Y + Math.sin(a) * d, Math.cos(a) * sp, Math.sin(a) * sp * 0.8 - 40, R4.range(0.55, 1.15), 0, R4.range(RAD * 0.22, RAD * 0.46), 0, R4.chance(0.45) ? PF.SMOKES | PF.BIG : 0);
  }
  for (let i = 0; i < 5; i++) {
    const a = R4.range(0, TAU), d = R4.range(RAD * 0.1, RAD * 0.5);
    ps.spawn(P.SMOKE, Math.cos(a) * d, Y + Math.sin(a) * d, Math.cos(a) * 30, Math.sin(a) * 20 - 30, R4.range(0.9, 1.5), rgb(34, 29, 38), R4.range(RAD * 0.15, RAD * 0.26), R4.range(0.06, 0.2), PF.BIG);
  }
  for (let i = 0; i < 5; i++) ps.spawn(P.FIRE, R4.range(-RAD * 0.25, RAD * 0.25), Y, R4.range(-12, 12), R4.range(-180, -100), R4.range(0.8, 1.3), 0, R4.range(RAD * 0.24, RAD * 0.36), R4.range(0, 0.1), R4.chance(0.6) ? PF.SMOKES | PF.BIG : 0);
  for (let i = 0; i < Math.round(10 * POWER); i++) {
    const a = R4.range(0, TAU), d = R4.range(0, RAD * 0.7), sp = R4.range(15, 100);
    ps.spawn(P.SMOKE, Math.cos(a) * d, Y + Math.sin(a) * d, Math.cos(a) * sp, Math.sin(a) * sp * 0.6 - 35, R4.range(1.8, 2.8), 0, R4.range(RAD * 0.26, RAD * 0.44), R4.range(0.12, 0.45), PF.BIG);
  }
  for (let i = 0; i < Math.round(80 * POWER); i++) {
    const a = R4.range(0, TAU), sp = R4.range(140, 380) * POWER;
    ps.spawn(P.SPARK, 0, Y, Math.cos(a) * sp, Math.sin(a) * sp - 70, R4.range(0.18, 0.6));
  }
  for (let i = 0; i < Math.round(40 * POWER); i++) {
    const a = R4.range(0, TAU), sp = R4.range(30, 150);
    ps.spawn(P.EMBER, Math.cos(a) * RAD * 0.4, Y + Math.sin(a) * RAD * 0.4, Math.cos(a) * sp, Math.sin(a) * sp - 75, R4.range(1.2, 2.6), F[3]);
  }
  for (let i = 0; i < Math.round(R4.range(9, 14) * Math.max(0, POWER - 0.55)); i++) {
    const a = -Math.PI / 2 + R4.range(-1.35, 1.35), sp = R4.range(170, 330);
    ps.spawn(P.BRAND, 0, Y, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.7, 1.3));
  }
  for (let i = 0; i < Math.round(RAD * 0.5); i++) {
    const s = R4.sign();
    ps.spawn(P.SMOKE, s * R4.range(0, RAD * 0.6), -R4.range(1, 5 + RAD * 0.04), s * R4.range(3, 9.5) * RAD, -R4.range(2, 15), R4.range(1.1, 2), st.dust, R4.range(4, 7) + RAD / 6, R4.range(0, 0.06), PF.BIG);
  }
  for (let i = 0; i < 26 * Math.min(1.5, S); i++)
    rocks.add({ kind: B.CHUNK, x: R4.range(-0.4, 0.4) * RAD, y: -3, vx: R4.range(-9, 9) * RAD * 0.25, vy: -R4.range(7, 16) * RAD * 0.9, g: 1, drag: 0.4, bounce: 0.3, life: R4.range(1.8, 2.6), a: R4.range(0, TAU), va: R4.range(-16, 16), s: R4.int(1, 3) });
  for (let i = 0; i < Math.round(EARTH * RAD * 4); i++) {
    const u = R4.range(-1, 1), a = -Math.PI / 2 + u * 0.5, sp = R4.range(5, 15) * RAD * (1 - 0.45 * Math.abs(u));
    ps.spawn(P.GRIT, u * 0.25 * RAD, -1, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(1.2, 2.2), R4.pick([st.light, st.body, st.body, st.shade]), R4.chance(0.45) ? 2 : 1);
  }
  for (let i = 0; i < Math.round(EARTH * 12); i++)
    ps.spawn(P.SMOKE, R4.range(-0.3, 0.3) * RAD, -R4.range(2, RAD * 0.6), R4.range(-15, 15), -R4.range(60, 190) * EARTH * 0.6, R4.range(1.6, 2.6), st.dust, R4.range(5, 9) * Math.sqrt(S) + RAD / 7, R4.range(0, 0.15), PF.BIG);
  return {
    update(dt) {
      t += dt;
      for (const a of [flashes, rings]) for (let i = a.length - 1; i >= 0; i--) if ((a[i].life -= dt) <= 0) a.splice(i, 1);
      rocks.update(dt);
      for (const b of rocks.list)
        if (b.rest && !b.dusted) {
          b.dusted = true;
          for (let i = 0; i < 3; i++) ps.spawn(P.DUST, b.x + R4.range(-1.5, 1.5), -0.5, R4.sign() * R4.range(10, 55) * 0.6, -R4.range(2, 22), R4.range(0.3, 0.65), st.dust, R4.range(1.3, 2.8));
        }
      blazes.update(dt);
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      scorch(p, F, t, 22 * S, 1.2 + RAD / 14, 1 - smooth(meta6.duration - 1.2, meta6.duration - 0.2, t));
      ps.draw(p, "back");
      blazes.drawBack(p);
      const k = t / 0.5;
      if (k < 1) band(p, 0, 0.5, 80 * S * ease.outCubic(k), 0.16, Math.max(1, (2 + RAD / 9) * (1 - k)), 1.15 - k, [st.body, st.light, F[3], F[6]], (g) => Math.sin(g) < 0);
    },
    draw(p) {
      const k = t / 0.5;
      if (k < 1) band(p, 0, 0.5, 80 * S * ease.outCubic(k), 0.16, Math.max(1, (2 + RAD / 9) * (1 - k)), 1.15 - k, [st.body, st.light, F[3], F[6]], (g) => Math.sin(g) >= 0);
      for (const b of rocks.list) rock2(p, b, st);
      ps.draw(p, "front");
      for (const f of flashes) {
        const k2 = f.life / f.max, r = f.r * (0.8 + 0.2 * k2);
        p.circle(0, Y, r + 1.2, F[2]);
        p.circle(0, Y, r, k2 > 0.45 ? F[6] : F[5]);
        p.circle(0, Y, r * 0.6, k2 > 0.45 ? WHITE : F[6]);
      }
      for (const r of rings) {
        const k2 = r.life / r.max, e = 1 - Math.pow(k2, 3);
        p.ring(0, Y, r.r0 + (r.r1 - r.r0) * e, Math.max(1, r.thick * k2 + 0.4), r.c, Math.min(1, k2 * 1.6));
      }
      lights.draw(p);
    }
  };
}

// pixelfx/fx/ice/frost-nova.js
var frost_nova_exports = {};
__export(frost_nova_exports, {
  act: () => act4,
  create: () => create6,
  meta: () => meta7
});
var meta7 = {
  name: "Frost nova",
  desc: "Frost spirals into a spinning snowflake, then a wave blooms three rings of ice crystals round the caster; snow drifts, frost creeps, and the ice melts back into the floor.",
  tags: ["ice", "nova", "aoe", "frost", "magic", "one-shot"],
  size: [288, 192],
  origin: [144, 150],
  duration: 3.4,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: { palette: ["#151a3d", "#212f6b", "#2c58aa", "#3a8bd8", "#62c8f4", "#a6ecff", "#dcfbff", "#ffffff"], reach: 104, seed: 4 }
};
var HIGH3 = { turn: 1.15, crouch: 0, fx: -7, fy: -44, bx: 8, by: -44, ffx: -5, fbx: 6 };
var SLAM2 = { turn: 1.15, crouch: 8, lean: 3, fx: -9, fy: -8, bx: 11, by: -8, ffx: -8, fbx: 9 };
var EASE2 = { turn: 1, crouch: 2, fx: -8, fy: -17, bx: 9, by: -17, ffx: -4, fbx: 5 };
var act4 = {
  target: { x: 76 },
  poses: [
    [-0.34, READY],
    [-0.04, { ...HIGH3, crouch: 2, fy: -36, by: -36 }],
    [0.36, HIGH3],
    [0.42, SLAM2, "snap"],
    [0.9, { ...SLAM2, crouch: 7 }],
    [1.9, { ...SLAM2, crouch: 6 }],
    [2.6, EASE2],
    [3.4, READY]
  ],
  hits: [
    { t: 0.42, stop: 0.1, shake: 0.26, amp: 2, target: false },
    { t: 0.66, push: 0.9, straw: 6, y: -10, skin: "ice", shiver: 1.7 },
    { t: 2.9, push: 0.2, straw: 0, flash: 0, skin: null }
  ],
  dust: [{ t: 0.42, x: 10, n: 5, dir: 1, c: "#d8f2ff" }, { t: 0.42, x: -10, n: 5, dir: -1, c: "#d8f2ff" }]
};
var CHARGE2 = 0.42;
var SPREAD2 = 0.62;
var HOLD = 1.95;
var MELT = 0.7;
var CORE_Y = -24;
var RINGS = [
  { q: [0.15, 0.24], h: [24, 32], w: [10, 13], n: 2, kids: 2 },
  { q: [0.36, 0.52], h: [13, 19], w: [7, 9], n: 3, kids: 1 },
  { q: [0.62, 0.9], h: [5, 10], w: [4, 6], n: 4, kids: 0 }
];
function frost(p, C, x0, x1, reach, a, edge) {
  for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
    const d = Math.abs(x + 0.5), q = d / reach, k = clamp((a * 1.15 - q) / 0.15);
    if (k <= 0) continue;
    const h = rand(x, 17), fresh = edge > 0 && d > edge - 3, tuft = h < 0.45 ? Math.round((1 + rand(x, 5) * 3) * (1 - q * 0.6)) : 0, D4 = (4 + rand(x, 11) * 4) * (1 - q * 0.5);
    p.dot(x, 0, fresh || h < 0.25 ? WHITE : C[6], k);
    for (let j = 1; j <= tuft; j++) p.dot(x, -j, j === tuft ? WHITE : C[5], k);
    if (tuft > 1 && rand(x, 9) < 0.5) p.dot(x + (rand(x, 3) < 0.5 ? -1 : 1), -tuft + 1, C[6], k);
    for (let j = 1; j <= D4; j++) {
      const v = j / D4;
      p.dot(x, j, rand(x * 31 + j, 7) < 0.06 ? WHITE : v < 0.25 ? C[6] : v < 0.55 ? C[5] : C[4], k * (1.1 - v) * (fresh ? 1.3 : 1));
    }
  }
}
function snowflake(p, C, x, y, L, spin, k) {
  if (L < 0.8) return;
  for (let i = 0; i < 6; i++) {
    const a = spin + i * TAU / 6, ca = Math.cos(a), sa = Math.sin(a);
    for (let d = 0; d <= L; d += 0.5) p.dot(x + ca * d, y + sa * d, d < L * 0.4 ? WHITE : C[6], k + 0.2);
    if (L > 3)
      for (const s of [-1, 1]) {
        const bx = x + ca * L * 0.6, by = y + sa * L * 0.6, ba = a + s * 0.9;
        for (let d = 0; d <= L * 0.35; d += 0.5) p.dot(bx + Math.cos(ba) * d, by + Math.sin(ba) * d, C[5], k);
      }
  }
  p.px(x, y, WHITE);
  p.glow(x, y, 10 + L * 3, C[5], 0.35 + 0.5 * k);
}
function create6(o) {
  const C = fit(o.palette, 8), DIM = [C[0], C[0], C[1], C[2], C[3], C[4], C[5], C[6]], REACH2 = o.reach;
  const R4 = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R4, ground: floor, sparks: [C[7], C[6], C[5], C[4]], haze: C[5] });
  const bits = new Bits({ ground: floor }), lights = new Lights();
  const front = (t2) => t2 < CHARGE2 ? 0 : REACH2 * (1 - Math.pow(1 - clamp((t2 - CHARGE2) / SPREAD2), 3));
  const reachedAt = (d) => CHARGE2 + SPREAD2 * (1 - Math.cbrt(1 - Math.min(1, d / REACH2)));
  const sites = [];
  for (const side of [-1, 1])
    RINGS.forEach((ring3, ri) => {
      for (let i = 0; i < ring3.n; i++) {
        const q = ring3.q[0] + (ring3.q[1] - ring3.q[0]) * (i + R4.range(0.2, 0.8)) / ring3.n, h = R4.range(...ring3.h), w = R4.range(...ring3.w);
        const parts = [{ dx: 0, h, w, lean: side * h * R4.range(0.1, 0.28) }];
        for (let k = 0; k < ring3.kids; k++) {
          const s = k % 2 ? -side : side, kh = h * R4.range(0.4, 0.62);
          parts.unshift({ dx: s * R4.range(0.3, 0.5) * w, h: kh, w: w * 0.62, lean: s * kh * R4.range(0.35, 0.6) });
        }
        sites.push({ x: side * q * REACH2, d: q * REACH2, h, back: (i + ri + (side > 0 ? 1 : 0)) % 2 === 1, t0: reachedAt(q * REACH2) + R4.range(0, 0.03), up: false, parts, phase: R4.next() });
      }
    });
  let t = 0, released = false;
  const sink = (tt) => smooth(HOLD, HOLD + MELT, tt);
  const drawCrystals = (p, back) => {
    const m = sink(t);
    for (const s of sites) {
      if (!s.up || s.back !== back || m >= 1) continue;
      const g = ease.outBack(clamp((t - s.t0) / 0.1), 2.6), white = t < s.t0 + 0.03, sw = ((t - s.t0) * 0.7 + s.phase * 3) % 1.6 / 0.5;
      for (const q of s.parts)
        crystal(p, s.x + q.dx, back ? -1 : 0, q.h * g * (1 - m), q.w * (1 - m * 0.3), q.lean * g * (1 - m), back ? DIM : C, { white, glint: sw <= 1 ? sw : -1 });
    }
  };
  const ring2 = (p, back) => {
    if (t < CHARGE2) return;
    const u = clamp((t - CHARGE2) / (SPREAD2 + 0.15));
    if (u >= 1) return;
    band(p, 0, 0, front(t) + 2, 0.16, Math.max(2, 10 * Math.pow(1 - u, 0.7)), u < 0.75 ? 1 : (1 - u) / 0.25, C, (g) => Math.sin(g) < 0 === back, t - CHARGE2 < 0.1);
    if (!back) for (const s of [-1, 1]) p.glow(s * (front(t) + 2), -2, 22, C[5], 0.55 * (1 - u));
  };
  return {
    update(dt) {
      t += dt;
      if (t < CHARGE2 - 0.06) {
        if (R4.chance(0.9)) {
          const a = R4.range(0, TAU), D4 = R4.range(26, 58), T = R4.range(0.2, 0.3), v = D4 * 3 / (Math.exp(3 * T) - 1);
          const x = Math.cos(a) * D4, y = Math.min(CORE_Y + Math.sin(a) * D4 * 0.8, -2), l = Math.hypot(x, y - CORE_Y) || 1;
          ps.spawn(P.STREAK, x, y, -x / l * v, (CORE_Y - y) / l * v, T, R4.chance(0.5) ? C[6] : C[5]);
        }
        if (R4.chance(0.14)) {
          const s = R4.sign();
          ps.spawn(P.VAPOUR, s * R4.range(28, 60), -R4.range(0, 2), -s * R4.range(35, 70), -R4.range(0, 3), R4.range(0.35, 0.5), C[6], R4.range(2, 3));
        }
      }
      if (t >= CHARGE2 && !released) {
        released = true;
        lights.add(0, CORE_Y, 84, C[4], 0.8, 0.55);
        lights.add(0, CORE_Y, 45, WHITE, 0.7, 0.12);
        for (let i = 0; i < 22; i++) {
          const a = R4.range(-Math.PI, 0.25), sp = R4.range(110, 280);
          bits.add({ kind: B.SHARD, x: R4.range(-3, 3), y: CORE_Y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0.7, drag: 0.6, bounce: 0.3, life: R4.range(0.9, 1.5), a: R4.range(0, TAU), va: R4.range(-20, 20), s: R4.range(1.5, 3.5), c: R4.pick([C[7], C[6], C[5]]) });
        }
        for (let i = 0; i < 14; i++) {
          const a = R4.range(-Math.PI, 0), sp = R4.range(40, 160);
          ps.spawn(P.FLAKE, 0, CORE_Y, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(1.2, 1.8), R4.chance(0.6) ? WHITE : C[6], R4.range(0.5, 1.6));
        }
      }
      const fr = front(t);
      if (t > CHARGE2 && t < CHARGE2 + SPREAD2)
        for (const s of [-1, 1]) {
          ps.spawn(P.VAPOUR, s * fr + R4.range(-2, 2), -R4.range(0, 5), s * R4.range(15, 75), -R4.range(2, 15), R4.range(0.6, 1), R4.chance(0.7) ? C[6] : C[5], R4.range(3, 5.5) * (1 - 0.4 * (fr / REACH2)));
          if (R4.chance(0.45)) ps.spawn(P.FLAKE, s * fr, -2, s * R4.range(10, 45), -R4.range(30, 85), R4.range(1.1, 1.9), R4.chance(0.5) ? WHITE : C[6], R4.range(0.5, 1.2));
        }
      for (const s of sites) {
        if (!s.up && t >= s.t0) {
          s.up = true;
          for (let i = 0; i < 2 + Math.round(s.h / 8); i++) {
            const a = -Math.PI / 2 + R4.range(-1.3, 1.3), sp = R4.range(60, 200) * (0.5 + s.h / 40);
            bits.add({ kind: B.SHARD, x: s.x + R4.range(-3, 3), y: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0.8, drag: 0.6, bounce: 0.3, life: R4.range(0.9, 1.6), a: R4.range(0, TAU), va: R4.range(-18, 18), s: R4.range(1.5, 3), c: R4.pick([C[7], C[6], C[5]]) });
          }
          ps.spawn(P.VAPOUR, s.x, -1, R4.range(-30, 30), -R4.range(2, 8), R4.range(0.5, 0.9), C[6], R4.range(2.5, 4));
          if (s.h > 10) ps.spawn(P.STAR, s.x + R4.range(-3, 3), -R4.range(4, s.h * 0.8), 0, -3, R4.range(0.3, 0.6), C[6], R4.range(1, 2.4));
        }
      }
      if (t > CHARGE2 + 0.2 && t < HOLD + 0.2) {
        if (R4.chance(0.5)) {
          const s = R4.pick(sites);
          if (s.up) ps.spawn(P.STAR, s.x + R4.range(-3, 3), -R4.range(2, s.h * 0.9), 0, -3, R4.range(0.3, 0.6), R4.chance(0.6) ? C[6] : WHITE, R4.range(0.6, 2.2));
        }
        if (t < HOLD - 0.3 && R4.chance(0.16)) ps.spawn(P.FLAKE, R4.range(-1, 1) * fr, -R4.range(40, 90), R4.range(-5, 5), R4.range(3, 10), R4.range(1.1, 1.5), R4.chance(0.5) ? WHITE : C[6], R4.range(0.5, 1.4));
      }
      if (t > HOLD && t < HOLD + MELT) {
        if (R4.chance(0.5)) {
          const s = R4.pick(sites);
          bits.add({ kind: B.DRIP, x: s.x + R4.range(-3, 3), y: -R4.range(3, s.h * 0.6 * (1 - sink(t))), vy: 10, g: 0.6, life: 1, c: C[5] });
        }
        if (R4.chance(0.25)) ps.spawn(P.VAPOUR, R4.range(-1, 1) * REACH2 * 0.8, -R4.range(0, 3), R4.range(-10, 10), -R4.range(6, 16), R4.range(0.6, 1), C[5], R4.range(3, 5));
      }
      ps.update(dt);
      bits.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const out = 1 - smooth(HOLD + 0.2, HOLD + MELT + 0.6, t), fr = front(t);
      if (out > 0 && t > CHARGE2) frost(p, C, -Math.max(12, fr + 1), Math.max(12, fr + 1), REACH2, out, fr);
      ring2(p, true);
      drawCrystals(p, true);
      ps.draw(p, "back");
    },
    draw(p) {
      ring2(p, false);
      drawCrystals(p, false);
      if (t < CHARGE2) {
        const k = t / CHARGE2, beat = 1 + 0.25 * Math.exp(-((t - CHARGE2 * 0.55) ** 2) / 2e-3) + 0.3 * Math.exp(-((t - CHARGE2 * 0.85) ** 2) / 2e-3);
        snowflake(p, C, 0, CORE_Y, (2 + 5.5 * k * k) * beat, t * 4, k);
      } else if (t < CHARGE2 + 0.22) {
        const a = (t - CHARGE2) / 0.22;
        flare(p, 0, CORE_Y, 36 * Math.pow(1 - a, 1.5), 1 - a, C);
        p.glow(0, CORE_Y, 46, WHITE, 0.6 * (1 - a));
      }
      if (t > CHARGE2) {
        const k = (1 - smooth(HOLD, HOLD + MELT + 0.3, t)) * (0.85 + 0.15 * Math.sin(t * 2.4)), fr = front(t);
        for (let i = -3; i <= 3; i++) p.glow(i / 3.5 * fr, -4, 26, C[4], 0.16 * k);
      }
      bits.draw(p);
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
}

// pixelfx/fx/nature/vine-whip.js
var vine_whip_exports = {};
__export(vine_whip_exports, {
  create: () => create7,
  meta: () => meta8
});

// pixelfx/fx/nature/_lib.js
function stoneShape(R4, n = R4.int(5, 7)) {
  const pts = [], a0 = R4.range(0, TAU), squash = R4.range(0.7, 1);
  for (let i = 0; i < n; i++) {
    const a = a0 + (i + R4.range(-0.28, 0.28)) * TAU / n, r = R4.range(0.72, 1.12);
    pts.push([Math.cos(a) * r, Math.sin(a) * r * squash]);
  }
  return pts;
}
var LX2 = -0.6;
var LY2 = -0.8;
var inPoly = (V, x, y) => {
  let inside = false;
  for (let i = 0, j = V.length - 1; i < V.length; j = i++) {
    const [xi, yi] = V[i], [xj, yj] = V[j];
    if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
var MASK = new Uint8Array(64 * 64);
var FACE = new Int8Array(64 * 64);
var ROWS = 400;
var RL = new Float32Array(ROWS);
var RR = new Float32Array(ROWS);
var RU = new Float32Array(ROWS);
function drawRock(p, x, y, s, a, pts, S, alpha = 1, white = false) {
  const n = S.length, top = n - 2, ca = Math.cos(a), sa = Math.sin(a);
  if (s < 1.4) {
    p.dot(x, y, S[top - 1], alpha);
    p.dot(x + 1, y, S[top - 3], alpha);
    return;
  }
  const V = pts.map(([u, v]) => [(u * ca - v * sa) * s, (u * sa + v * ca) * s]);
  const ang = V.map(([vx, vy]) => Math.atan2(vy, vx));
  const lit = V.map(([ax, ay], i) => {
    const [bx, by] = V[(i + 1) % V.length], ex = bx - ax, ey = by - ay, l = Math.hypot(ex, ey) || 1;
    let nx = ey / l, ny = -ex / l;
    if (nx * (ax + bx) + ny * (ay + by) < 0) nx = -nx, ny = -ny;
    return nx * LX2 + ny * LY2;
  });
  const X0 = Math.floor(x) - Math.ceil(s * 1.25) - 1, Y0 = Math.floor(y) - Math.ceil(s * 1.25) - 1, N4 = Math.min(62, 2 * Math.ceil(s * 1.25) + 3);
  for (let j = 0; j < N4; j++)
    for (let i = 0; i < N4; i++) {
      const dx = X0 + i + 0.5 - x, dy = Y0 + j + 0.5 - y, k = j * 64 + i;
      MASK[k] = inPoly(V, dx, dy) ? 1 : 0;
      if (!MASK[k]) continue;
      const g = Math.atan2(dy, dx);
      let f = 0;
      for (let q = 0; q < ang.length; q++) {
        const a0 = ang[q], a1 = ang[(q + 1) % ang.length];
        let d = (g - a0) % TAU, span = (a1 - a0) % TAU;
        if (d < 0) d += TAU;
        if (span < 0) span += TAU;
        if (d <= span) {
          f = q;
          break;
        }
      }
      FACE[k] = f;
    }
  const at2 = (i, j) => i >= 0 && j >= 0 && i < N4 && j < N4 && MASK[j * 64 + i] === 1;
  for (let j = -1; j <= N4; j++)
    for (let i = -1; i <= N4; i++) {
      const X = X0 + i, Y = Y0 + j;
      if (!at2(i, j)) {
        if (at2(i - 1, j) || at2(i + 1, j) || at2(i, j - 1) || at2(i, j + 1)) p.dot(X, Y, S[0], alpha);
        continue;
      }
      if (white) {
        p.dot(X, Y, WHITE, alpha);
        continue;
      }
      const L = lit[FACE[j * 64 + i]], edge = !at2(i - 1, j) || !at2(i + 1, j) || !at2(i, j - 1) || !at2(i, j + 1);
      let c = L > 0.55 ? S[top] : L > 0.15 ? S[top - 1] : L > -0.3 ? S[top - 2] : S[top - 3];
      if (edge) c = L > 0.3 ? S[top + 1] : L < -0.2 ? S[Math.max(1, top - 4)] : c;
      p.dot(X, Y, c, alpha);
    }
}
function drawSpike(p, x, base, h, w, lean, sp, S, opts = {}) {
  if (h < 1.5) return;
  const a = opts.a ?? 1, white = opts.white, glint = opts.glint ?? -1, clip = opts.clip ?? 1, floorY = opts.floor ?? Infinity;
  const hw = (u, side) => {
    let v = w / 2 * Math.pow(Math.max(0, 1 - u), 0.85) + 0.3;
    for (const n of sp.notches) if (n.side === side && u > n.u && u < n.u + 0.07) v -= n.d * (1 - u * 0.5);
    return Math.max(0, v);
  };
  const half = opts.half ?? 0, Y0 = Math.floor(base - h) - 2, NR2 = Math.min(ROWS, Math.ceil(base) - Y0 + 2);
  for (let k = 0; k < NR2; k++) {
    const u = (base - (Y0 + k + 0.5)) / h;
    RU[k] = u;
    if (u < 0 || u > 1 || Y0 + k + 0.5 > floorY) RL[k] = Infinity, RR[k] = -Infinity;
    else RL[k] = x + lean * u - hw(u, -1), RR[k] = x + lean * u + hw(u, 1);
  }
  const inside = (px, py) => {
    const k = py - Y0, fx = px + 0.5;
    if (k < 0 || k >= NR2 || fx < RL[k] || fx > RR[k]) return false;
    if (clip < 1 && RU[k] > clip + (rand(px, 77) - 0.5) * 0.07) return false;
    if (!half) return true;
    const q = (fx - RL[k]) / Math.max(0.5, RR[k] - RL[k]) * 2 - 1;
    return half < 0 ? q < -0.18 : q >= -0.18;
  };
  const X0 = Math.floor(x - w / 2 - Math.abs(lean) - 2), X1 = Math.ceil(x + w / 2 + Math.abs(lean) + 2);
  for (let py = Math.floor(base - h) - 1; py < Math.ceil(base); py++)
    for (let px = X0; px <= X1; px++) {
      if (!inside(px, py)) {
        if (py + 0.5 <= floorY && (inside(px - 1, py) || inside(px + 1, py) || inside(px, py + 1) || inside(px, py - 1) && py < base - 1)) p.dot(px, py, S[0], a);
        continue;
      }
      if (white) {
        p.dot(px, py, WHITE, a);
        continue;
      }
      const k0 = py - Y0, u = RU[k0], c = x + lean * u, l = RL[k0], r = RR[k0], fx = px + 0.5;
      let band2 = 0, st = false;
      for (const s of sp.strata) {
        const d = u * h - s * h - sp.slope * (fx - c);
        if (d > 0) band2++;
        if (Math.abs(d) < 0.5) st = true;
      }
      const jog = (rand(band2, sp.seed) - 0.5) * 0.3, q = (fx - l) / Math.max(0.5, r - l) * 2 - 1, qr = -0.18 + jog;
      let i;
      if (u > 0.93) i = q < qr + 0.3 ? 7 : 5;
      else if (Math.abs(q - qr) < Math.max(0.09, 0.55 / Math.max(1, r - l))) i = 7;
      else if (q < qr) i = fx - l < 1 ? 7 : q < -0.5 + jog ? 6 : 5;
      else i = r - fx < 1 ? 3 : q < 0.38 + jog ? 4 : 2;
      if (st && i < 7) i -= 1;
      const fleck = rand(px * 7 + 3, py * 13 + 5);
      if (fleck < 0.035) i = q < qr ? 7 : i - 1;
      else if (fleck > 0.965) i -= 1;
      if (glint >= 0 && q < qr + 0.1) {
        const g = Math.abs(u - glint);
        if (g < 0.035) i = 8;
        else if (g < 0.07) i = Math.max(i, 7);
      }
      p.dot(px, py, i >= 8 ? WHITE : S[clamp(i, 0, S.length - 1)], a);
    }
  if (opts.cracks && opts.crack > 0)
    for (const path2 of opts.cracks) {
      const m = Math.max(1, Math.floor(path2.length * opts.crack));
      for (let k = 1; k < m; k++) {
        const [u0, v0] = path2[k - 1], [u1, v1] = path2[k];
        const P2 = ([u, v]) => [x + lean * u + v * hw(u, v < 0 ? -1 : 1), base - u * h];
        const [ax, ay] = P2([u0, v0]), [bx, by] = P2([u1, v1]);
        if (u1 > clip) break;
        if (!inside(Math.floor(ax), Math.floor(ay)) || !inside(Math.floor(bx), Math.floor(by))) continue;
        const hot = opts.heat ?? 0, Gl = opts.glowRamp;
        if (hot > 0.05 && Gl) {
          p.line(ax + 1, ay, bx + 1, by, S[0], a);
          p.line(ax, ay, bx, by, hot > 0.7 ? Gl[4] : hot > 0.4 ? Gl[3] : hot > 0.2 ? Gl[2] : Gl[1], a);
          if (k % 2 === 0) p.glow(bx, by, 7, Gl[2], 0.35 * hot);
        } else {
          p.line(ax, ay, bx, by, S[0], a);
          p.dot(bx + 1, by - 1, S[6], a * 0.7);
        }
      }
    }
}
function spikeLook(R4) {
  const notches = [], strata = [];
  for (let i = 0, n = R4.int(3, 5); i < n; i++) notches.push({ u: R4.range(0.1, 0.8), side: R4.sign(), d: R4.range(0.8, 1.8) });
  for (let i = 0, n = R4.int(2, 4); i < n; i++) strata.push(R4.range(0.12, 0.8));
  return { notches, strata, slope: R4.range(-0.25, 0.25), seed: R4.int(1, 9999) };
}
function spikeCrack(R4, u0, v0, dir) {
  const pts = [[u0, v0]];
  let u = u0, v = v0;
  for (let i = 0; i < 9; i++) {
    u += R4.range(0.03, 0.08);
    v += dir * R4.range(0.05, 0.28) + R4.range(-0.12, 0.12);
    if (u > 0.95 || Math.abs(v) > 1) break;
    pts.push([u, v]);
  }
  return pts;
}
function floorCrack(R4, side, len2) {
  const pts = [[0, 0]];
  for (let x = 0; Math.abs(x) < len2; ) {
    x += side * R4.range(2, 5);
    pts.push([x, R4.int(0, 2)]);
  }
  return pts;
}
function drawLeaf(p, x, y, len2, wid, ang, fl, pal, alpha = 1) {
  const ca = Math.cos(ang), sa = Math.sin(ang), sq = Math.cos(fl), w = Math.max(0.55, Math.abs(sq) * wid), under = sq < 0;
  const R4 = Math.ceil(len2 / 2 + 2), X = Math.round(x), Y = Math.round(y);
  const inside = (i, j) => {
    const u = (i + 0.5) * ca + (j + 0.5) * sa + len2 / 2, v = -(i + 0.5) * sa + (j + 0.5) * ca;
    if (u < 0 || u > len2) return 0;
    const half = w * Math.pow(Math.sin(Math.PI * u / len2), 0.75);
    return Math.abs(v) <= half ? v < 0 ? 1 : 2 : 0;
  };
  for (let j = -R4; j <= R4; j++)
    for (let i = -R4; i <= R4; i++) {
      const s = inside(i, j);
      if (!s) {
        if (inside(i - 1, j) || inside(i + 1, j) || inside(i, j - 1) || inside(i, j + 1)) p.dot(X + i, Y + j, pal[0], alpha);
        continue;
      }
      const u = (i + 0.5) * ca + (j + 0.5) * sa + len2 / 2, v = -(i + 0.5) * sa + (j + 0.5) * ca;
      const rib = Math.abs(v) < 0.5 && u > len2 * 0.12 && u < len2 * 0.88 && w > 1.2;
      p.dot(X + i, Y + j, rib ? pal[1] : s === 1 !== under ? pal[3] : pal[2], alpha);
    }
  p.dot(X - ca * (len2 / 2 + 1), Y - sa * (len2 / 2 + 1), pal[1], alpha);
}
var Drops = class {
  constructor(ground = () => 0) {
    this.list = [];
    this.ground = ground;
  }
  add(x, y, vx, vy, s = 1, delay = 0) {
    this.list.push({ x, y, vx, vy, s, delay });
  }
  update(dt, onLand) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const d = this.list[i];
      if (d.delay > 0) {
        d.delay -= dt;
        continue;
      }
      const drag = 0.6 / d.s, py = d.y;
      d.vy += GRAVITY * dt;
      d.vx -= d.vx * drag * dt;
      d.vy -= d.vy * drag * 0.5 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      const g = this.ground(d.x);
      if (d.vy > 0 && py <= g && d.y >= g) {
        onLand?.(d, g);
        this.list.splice(i, 1);
      }
    }
  }
  /** C: the liquid's ramp, dark to bright (5+ steps). */
  draw(p, C) {
    const n = C.length;
    for (const d of this.list) {
      if (d.delay > 0) continue;
      const sp = Math.hypot(d.vx, d.vy) || 1, ux = d.vx / sp, uy = d.vy / sp, len2 = Math.min(5, 0.5 + sp * 0.012);
      p.line(d.x - ux * len2, d.y - uy * len2, d.x - ux, d.y - uy, C[n - 4]);
      p.px(d.x, d.y, C[n - 1]);
      if (d.s > 1) p.px(d.x - ux, d.y - uy, C[n - 2]), p.px(d.x + 1, d.y, C[n - 3]);
      p.glow(d.x, d.y, 3 + d.s * 1.5, C[n - 2], 0.3);
    }
  }
};

// pixelfx/fx/nature/vine-whip.js
var meta8 = {
  name: "Vine whip",
  desc: "A thorny vine bursts from the floor, rears back coiled, then lashes out right in a whip crack that sprays sap and tears off leaves, before sliding back into the ground.",
  tags: ["nature", "vine", "plant", "whip", "melee", "directional", "one-shot"],
  size: [216, 128],
  origin: [60, 114],
  duration: 1.4,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#0c1a10", "#173a1a", "#24582a", "#357a34", "#52a03e", "#86c84e", "#c4ec7a", "#f4ffd0"],
    thorn: ["#2a1410", "#5e2a1a", "#a04c2e", "#e89a6a"],
    soil: ["#120c0c", "#251917", "#3b2a24", "#553d31", "#715440", "#8f6e52", "#b8966e", "#e6d0a8"],
    seed: 3
  }
};
var N = 24;
var LS = 3.3;
var LASH = 0.36;
var LAG = 52e-4;
var TAU_S = 0.055;
var OMEGA = TAU / 0.21;
var CRACK = LASH + LAG * N + (Math.PI - Math.atan(OMEGA * TAU_S)) / OMEGA;
var spring = (u) => u <= 0 ? 0 : 1 - Math.exp(-u / TAU_S) * (Math.cos(OMEGA * u) + Math.sin(OMEGA * u) / (OMEGA * TAU_S));
function pose(t) {
  const grow = ease.outCubic(clamp(t / 0.14)) * (1 - ease.inCubic(clamp((t - 1) / 0.3))), rear = smooth(0.1, LASH, t), relax = smooth(0.82, 1, t);
  const pts = [[0, (1 - grow) * (N * LS + 6)]];
  for (let i = 0; i < N; i++) {
    const s = i / N, stand = -Math.PI / 2 + 0.25 * Math.sin(s * 3 + t * 7) * s;
    const back = -Math.PI / 2 - 0.3 - 1.65 * Math.pow(s, 1.3), out = -1 + 0.9 * Math.pow(s, 0.6);
    let a = lerp(stand, back, rear);
    a = lerp(a, out, spring(t - LASH - LAG * i));
    a = lerp(a, stand, relax);
    const [x, y] = pts[i];
    pts.push([x + Math.cos(a) * LS, y + Math.sin(a) * LS]);
  }
  return pts;
}
function haze(p, pts, c, a) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) x0 = Math.min(x0, x), x1 = Math.max(x1, x), y0 = Math.min(y0, y), y1 = Math.max(y1, y);
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
    for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if (yi > y + 0.5 !== yj > y + 0.5 && x + 0.5 < (xj - xi) * (y + 0.5 - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) p.blend(x, y, c, a);
    }
}
var width = (s) => 1.2 + 4.8 * Math.pow(1 - s, 0.7);
function vine(p, pts, C) {
  for (let i = 0; i < N; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const w0 = width(i / N) / 2, w1 = width((i + 1) / N) / 2, up = nx * -0.6 + ny * -0.8 > 0 ? 1 : -1;
    const X0 = Math.floor(Math.min(ax, bx) - 4), X1 = Math.ceil(Math.max(ax, bx) + 4), Y0 = Math.floor(Math.min(ay, by) - 4), Y1 = Math.ceil(Math.max(ay, by) + 4);
    for (let y = Y0; y <= Y1; y++)
      for (let x = X0; x <= X1; x++) {
        if (y > 0) continue;
        const px = x + 0.5 - ax, py = y + 0.5 - ay, u = (px * dx + py * dy) / (L * L);
        if (u < -0.15 || u > 1.15) continue;
        const d = px * nx + py * ny, w = lerp(w0, w1, clamp(u)) + 0.35;
        if (Math.abs(d) > w) continue;
        const side = Math.sign(d) * up, q = Math.abs(d) / w, arc = (i + u) * LS;
        let c = q > 0.8 ? side > 0 ? C[5] : C[1] : side > 0 ? q > 0.35 ? C[4] : C[3] : q > 0.4 ? C[2] : C[3];
        if (w > 1.6 && Math.abs((arc + d * 0.8) % 5 - 2.5) < 0.45 && q < 0.8) c = C[2];
        p.px(x, y, c);
      }
  }
}
function thorns(p, pts, T, C, t, R4) {
  for (let i = 2; i < N - 1; i += 2) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, side = i / 2 % 2 ? 1 : -1;
    const nx = -dy / L * side, ny = dx / L * side, w = width(i / N) / 2, len2 = 1.8 + 2.4 * (1 - i / N), tx0 = dx / L, ty0 = dy / L;
    const x0 = ax + nx * (w - 0.5), y0 = ay + ny * (w - 0.5), tx = x0 + nx * len2 - tx0 * len2 * 0.7, ty = y0 + ny * len2 - ty0 * len2 * 0.7;
    if (y0 > 0) continue;
    p.tri(x0 - tx0 * 1.6, y0 - ty0 * 1.6, x0 + tx0 * 1.4, y0 + ty0 * 1.4, tx, ty, T[1]);
    p.line(x0 + tx0 * 0.8, y0 + ty0 * 0.8, tx, ty, T[2]);
    p.px(tx, ty, T[3]);
  }
  for (const k of [7, 13, 18]) {
    const [ax, ay] = pts[k], [bx, by] = pts[k + 1], a = Math.atan2(by - ay, bx - ax), side = k % 2 ? 1 : -1;
    if (ay > -2) continue;
    const la = a + side * 1.1 + Math.sin(t * 9 + k) * 0.2, lx = ax + Math.cos(la) * 4, ly = ay + Math.sin(la) * 4;
    drawLeaf(p, lx, ly, 7, 2.2, la, 0.3 + Math.sin(t * 5 + k) * 0.4, [C[1], C[3], C[5], C[6]]);
  }
}
function create7(o) {
  const C = fit(o.palette, 8), T = fit(o.thorn, 4), S = fit(o.soil, 8), R4 = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R4, ground: floor, sparks: [C[7], C[6], C[5], C[4]] });
  const drops = new Drops(floor), lights = new Lights(), chips = [], torn = [], spots = [];
  let t = 0, burst = false, cracked = false, sunk = false;
  const dirt = (n, sp) => {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + R4.range(-1.2, 1.2), v = R4.range(60, 200) * sp;
      chips.push({ x: R4.range(-3, 3), y: -1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: R4.range(0, TAU), va: R4.range(-15, 15), s: R4.range(1.4, 2.6), pts: stoneShape(R4), life: Math.min(R4.range(0.6, 0.9), meta8.duration - 0.05 - t) });
    }
    for (let i = 0; i < n * 3; i++) {
      const a = -Math.PI / 2 + R4.range(-1, 1), v = R4.range(50, 200) * sp;
      ps.spawn(P.GRIT, R4.range(-3, 3), -1, Math.cos(a) * v, Math.sin(a) * v, Math.min(R4.range(0.5, 0.9), meta8.duration - 0.05 - t), R4.pick([S[5], S[4], S[3]]), R4.chance(0.3) ? 2 : 1);
    }
    for (let i = 0; i < n; i++) ps.spawn(P.DUST, R4.range(-4, 4), -R4.range(0, 3), R4.sign() * R4.range(15, 60), -R4.range(4, 20), Math.min(R4.range(0.4, 0.8), meta8.duration - 0.05 - t), S[5], R4.range(2, 4));
  };
  return {
    update(dt) {
      t += dt;
      if (!burst) burst = true, dirt(6, 1);
      if (!cracked && t >= CRACK) {
        cracked = true;
        const a = pose(t), b = pose(t - 0.01), [x, y] = a[N], vx = (x - b[N][0]) / 0.01, vy = (y - b[N][1]) / 0.01, sp = Math.hypot(vx, vy) || 1;
        lights.add(x, y, 22, WHITE, 0.5, 0.08);
        lights.add(x, y, 50, C[5], 0.35, 0.4);
        for (let i = 0; i < 18; i++) {
          const ang = Math.atan2(vy, vx) + R4.range(-0.7, 0.7), v = R4.range(80, 260);
          drops.add(x, y, Math.cos(ang) * v, Math.sin(ang) * v - R4.range(0, 60), R4.chance(0.3) ? 2 : 1);
        }
        for (let i = 0; i < 4; i++) torn.push({ x, y, vx: vx / sp * R4.range(40, 120) + R4.range(-30, 30), vy: R4.range(-90, -20), a: R4.range(0, TAU), va: R4.range(-12, 12), fl: R4.range(0, TAU), vf: R4.range(8, 16), life: R4.range(0.65, 0.8), max: 0 });
        for (const l of torn) l.max = l.life;
        for (let i = 0; i < 8; i++) ps.spawn(P.STAR, x + R4.range(-6, 6), y + R4.range(-6, 6), R4.range(-20, 20), R4.range(-20, 20), R4.range(0.15, 0.35), C[7], R4.range(0.6, 1.6));
      }
      if (!sunk && t >= 1.08) sunk = true, dirt(3, 0.5);
      drops.update(dt, (d) => spots.push({ x: d.x, t0: t, w: d.s * 0.7 + R4.range(0.2, 1) }));
      for (let i = chips.length - 1; i >= 0; i--) {
        const c = chips[i];
        if ((c.life -= dt) <= 0) chips.splice(i, 1);
        c.vy += 950 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.a += c.va * dt;
        if (c.y > 0) c.y = 0, c.vy *= -0.3, c.vx *= 0.6;
      }
      for (let i = torn.length - 1; i >= 0; i--) {
        const l = torn[i];
        if ((l.life -= dt) <= 0) torn.splice(i, 1);
        l.vy += 160 * dt;
        l.vx -= l.vx * 2.5 * dt;
        l.vy -= l.vy * 2 * dt;
        l.x += l.vx * dt + Math.sin(l.fl) * 20 * dt;
        l.y += l.vy * dt;
        l.a += l.va * dt;
        l.fl += l.vf * dt;
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const k = 1 - smooth(1.15, 1.35, t);
      for (let x = -5; x <= 5; x++) p.dot(x, 0, Math.abs(x) < 3 ? S[0] : S[1], k * (1 - Math.abs(x) / 7));
      for (const s of spots) {
        const a = (1 - smooth(0.25, 0.6, t - s.t0)) * (1 - smooth(1.2, 1.35, t));
        for (let x = Math.floor(s.x - s.w); x <= Math.ceil(s.x + s.w); x++) p.dot(x, 0, t - s.t0 < 0.1 ? C[6] : C[4], a);
      }
      ps.draw(p, "back");
    },
    draw(p) {
      const pts = pose(t);
      if (t > LASH + 0.04 && t < CRACK + 0.1) {
        const age = clamp((t - CRACK + 0.02) / 0.12), hist = [];
        for (let k = 0; k < 12; k++) hist.push(pose(t - k * 45e-4));
        for (let k = 0; k < 6; k++) haze(p, [hist[k][N], hist[k + 1][N], hist[k + 1][N - 12], hist[k][N - 12]], k < 2 ? C[6] : C[5], 0.4 * (1 - k / 6) * (1 - age));
        for (let i = N - 12; i <= N; i += 2) {
          const q = (N - i) / 12, col = q < 0.1 ? WHITE : q < 0.3 ? C[7] : q < 0.55 ? C[6] : q < 0.8 ? C[5] : C[4], len2 = Math.round(11 * (1 - q * 0.6));
          for (let k = 0; k < len2; k++) p.line(hist[k][i][0], hist[k][i][1], hist[k + 1][i][0], hist[k + 1][i][1], k < 2 && q < 0.1 ? WHITE : col, (1 - age) * (k < len2 * 0.5 ? 1 : 2 * (1 - k / len2)));
        }
        p.glowLine(hist[0][N][0], hist[0][N][1], hist[6][N][0], hist[6][N][1], 14, C[5], 0.35 * (1 - age));
      }
      vine(p, pts, C);
      thorns(p, pts, T, C, t, null);
      const lk = smooth(LASH, CRACK, t) * (1 - smooth(CRACK, CRACK + 0.35, t));
      if (lk > 0) for (let i = 6; i <= N; i += 6) p.glow(pts[i][0], pts[i][1], 12, C[5], 0.18 * lk);
      const e = t - CRACK;
      if (e >= 0 && e < 0.12) {
        const [x, y] = pts[N], k = 1 - e / 0.12;
        for (let j = 0; j < 7; j++) {
          const a = j / 7 * TAU + 0.3, r0 = 4 + 10 * (1 - k), r1 = r0 + 5 * k;
          p.line(x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1, k > 0.5 ? WHITE : C[6]);
        }
        p.ring(x, y, 3 + 8 * (1 - k), 1, C[7], k);
        sparkle(p, x, y, 7 * k, C[7], C[5], 0.4);
      }
      for (const c of chips) drawRock(p, c.x, c.y, c.s, c.a, c.pts, S, Math.min(1, c.life / 0.25));
      for (const l of torn) drawLeaf(p, l.x, l.y, 6, 2, l.a, l.fl, [C[1], C[3], C[5], C[6]], Math.min(1, l.life / 0.3));
      drops.draw(p, C);
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
}

// pixelfx/fx/nature/root-snare.js
var root_snare_exports = {};
__export(root_snare_exports, {
  act: () => act5,
  create: () => create8,
  meta: () => meta9
});
var meta9 = {
  name: "Root snare",
  desc: "The floor cracks and roots burst up round the character, spiralling round its legs; they cinch tight with a snap, hold, then crack and crumble into bark and dust.",
  tags: ["nature", "roots", "plant", "snare", "root", "status", "actor", "one-shot"],
  size: [128, 96],
  origin: [64, 78],
  duration: 2.7,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#140c08", "#2a1a10", "#46301e", "#64462a", "#86623a", "#a8824e", "#ccaa70", "#ecd6a0"],
    glow: ["#123818", "#2f7a2a", "#6cb83a", "#c8f070"],
    seed: 7
  }
};
var GRAB = { turn: 0.9, crouch: 3, fx: -12, fy: -34, bx: 12, by: -28, ffx: -2, fbx: 3 };
var act5 = {
  poses: [
    [-0.24, { ...READY, ffx: -2, fbx: 3 }],
    [0.3, { turn: 0.9, lean: -1, crouch: 2, fx: -10, fy: -24, bx: 11, by: -24, ffx: -2, fbx: 3 }],
    [0.62, GRAB, "snap"],
    [0.86, { ...GRAB, lean: -3, fy: -37, by: -27 }],
    [1.1, { ...GRAB, lean: 3, fy: -27, by: -37 }],
    [1.34, { ...GRAB, lean: -3, fy: -37, by: -27 }],
    [1.58, { ...GRAB, lean: 3, fy: -27, by: -37 }],
    [1.75, { ...GRAB, crouch: 6 }],
    [1.8, { turn: 1.1, crouch: -1, y: -3, fx: -14, fy: -36, bx: 15, by: -36, ffx: -3, ffy: -6, fbx: 4, fby: -6 }, "snap"],
    [2.05, { ...READY, y: 0, crouch: 5 }],
    [2.7, { ...READY, ffx: -2, fbx: 3 }]
  ],
  hits: [{ t: 0.62, stop: 0.05, shake: 0.1, amp: 1 }, { t: 1.75, stop: 0.04, shake: 0.14, amp: 2 }]
};
var SY2 = 0.34;
var CINCH = 0.62;
var BREAK = 1.75;
var NP = 48;
function path(r, cinch) {
  const pts = [];
  for (let i = 0; i <= NP; i++) {
    const s = i / NP, th = r.th0 + r.dir * TAU * r.turns * s, rad = lerp(r.r0, r.leg - cinch * 1.6, ease.outCubic(Math.min(1, s * 3.5)));
    pts.push({ x: Math.cos(th) * rad, y: -r.h * Math.pow(s, 1.05) + Math.sin(th) * rad * SY2, z: Math.sin(th), s });
  }
  return pts;
}
function root(p, pts, g, C, back, a) {
  const n = Math.floor(NP * g);
  for (let i = 0; i < n; i++) {
    const A = pts[i], Bp = pts[i + 1], front = (A.z + Bp.z) / 2 >= 0;
    if (front === back) continue;
    const dx = Bp.x - A.x, dy = Bp.y - A.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, up = nx * -0.6 + ny * -0.8 > 0 ? 1 : -1;
    const w = (1.4 + 3.6 * Math.pow(1 - A.s, 0.8)) / 2 + 0.35, dim = back ? 1 : 0;
    for (let y = Math.floor(Math.min(A.y, Bp.y) - w - 1); y <= Math.ceil(Math.max(A.y, Bp.y) + w + 1); y++)
      for (let x = Math.floor(Math.min(A.x, Bp.x) - w - 1); x <= Math.ceil(Math.max(A.x, Bp.x) + w + 1); x++) {
        if (y > 0) continue;
        const px = x + 0.5 - A.x, py = y + 0.5 - A.y, u = (px * dx + py * dy) / (L * L);
        if (u < -0.2 || u > 1.2) continue;
        const d = px * nx + py * ny;
        if (Math.abs(d) > w) continue;
        const side = Math.sign(d) * up, q = Math.abs(d) / w;
        let i2 = q > 0.72 ? side > 0 ? 7 : 1 : side > 0 ? q > 0.3 ? 6 : 5 : q > 0.35 ? 2 : 3;
        if (q < 0.25 && rand(Math.round(A.s * 40), 3) < 0.4) i2 = 4;
        p.dot(x, y, C[Math.max(1, i2 - dim)], a);
      }
    if (i % 7 === 3 && w > 1.2) p.dot(A.x - nx * up * (w + 1), A.y - ny * up * (w + 1), C[2 - dim], a);
  }
}
function create8(o) {
  const C = fit(o.palette, 8), G2 = fit(o.glow, 4), R4 = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R4, ground: floor, sparks: [G2[3], G2[2], G2[1], G2[0]] });
  const lights = new Lights(), chips = [];
  const roots = Array.from({ length: 5 }, (_, i) => ({
    th0: i / 5 * TAU + R4.range(-0.3, 0.3),
    dir: i % 2 ? 1 : -1,
    turns: R4.range(1.1, 1.6),
    r0: R4.range(14, 19),
    leg: R4.range(8, 10),
    h: R4.range(13, 21),
    at: 0.16 + i * 0.07 + R4.range(0, 0.04),
    buds: [R4.range(0.35, 0.55), R4.range(0.6, 0.85)]
  }));
  const cracks2 = [floorCrack(R4, -1, R4.range(18, 26)), floorCrack(R4, 1, R4.range(18, 26))];
  let t = 0, cinched = false, broken = false;
  const grow = (r) => ease.outCubic(clamp((t - r.at) / 0.32));
  const squeeze = () => smooth(CINCH - 0.03, CINCH + 0.05, t) * (1 - 0.4 * smooth(CINCH + 0.05, CINCH + 0.25, t));
  return {
    update(dt) {
      t += dt;
      const f = Math.min(1, dt * 120);
      if (t < 0.4 && R4.chance(0.3 * f)) {
        const sd = R4.sign();
        ps.spawn(P.GRIT, sd * R4.range(4, 22), -1, R4.range(-20, 20), -R4.range(30, 90), R4.range(0.5, 0.9), R4.pick([C[5], C[4]]), 1);
      }
      for (const r of roots)
        if (!r.burst && t >= r.at) {
          r.burst = true;
          const x = Math.cos(r.th0) * r.r0;
          for (let i = 0; i < 4; i++) chips.push({ x, y: -1, vx: R4.range(-60, 60), vy: -R4.range(60, 160), a: R4.range(0, TAU), va: R4.range(-15, 15), s: R4.range(1.2, 2), pts: stoneShape(R4), life: R4.range(0.6, 0.9) });
          for (let i = 0; i < 3; i++) ps.spawn(P.DUST, x, -1, R4.range(-25, 25), -R4.range(4, 18), R4.range(0.4, 0.8), C[5], R4.range(2, 3.5));
          lights.add(x, -4, 20, G2[2], 0.35, 0.3);
        }
      if (!cinched && t >= CINCH) {
        cinched = true;
        lights.add(0, -10, 40, G2[3], 0.5, 0.3);
        lights.add(0, -10, 16, WHITE, 0.4, 0.06);
        for (let i = 0; i < 8; i++) ps.spawn(P.DUST, R4.range(-12, 12), -R4.range(0, 4), R4.sign() * R4.range(20, 60), -R4.range(4, 14), R4.range(0.5, 0.9), C[5], R4.range(2, 3.5));
        for (let i = 0; i < 6; i++) ps.spawn(P.STAR, R4.range(-9, 9), -R4.range(4, 20), 0, -4, R4.range(0.25, 0.5), G2[3], R4.range(0.8, 1.8), R4.range(0, 0.1));
      }
      if (t > CINCH && t < BREAK && R4.chance(0.06 * f)) ps.spawn(P.MOTE, R4.range(-9, 9), -R4.range(3, 18), R4.range(-6, 6), -R4.range(14, 30), R4.range(0.5, 0.9), G2[3], 0.6);
      if (!broken && t >= BREAK) {
        broken = true;
        lights.add(0, -10, 36, G2[2], 0.4, 0.25);
        for (const r of roots) {
          const pts = path(r, 1);
          for (let i = 2; i < NP; i += 4) {
            const q = pts[i], w = 1.4 + 3.6 * Math.pow(1 - q.s, 0.8);
            chips.push({ x: q.x, y: Math.min(q.y, -1), vx: (Math.sign(q.x) || 1) * R4.range(25, 85) + q.x * 3, vy: -R4.range(50, 150), a: R4.range(0, TAU), va: R4.range(-10, 10), s: clamp(w * 0.75, 1.5, 3), pts: stoneShape(R4), life: Math.min(R4.range(0.7, 0.95), meta9.duration - 0.05 - t) });
            if (i % 10 === 2) ps.spawn(P.GRIT, q.x, Math.min(q.y, -1), R4.range(-40, 40), -R4.range(20, 80), Math.min(R4.range(0.6, 0.9), meta9.duration - 0.05 - t), R4.pick([C[4], C[3], C[2]]), R4.chance(0.3) ? 2 : 1);
          }
        }
        for (let i = 0; i < 10; i++) ps.spawn(P.SMOKE, R4.range(-12, 12), -R4.range(2, 16), R4.range(-25, 25), -R4.range(5, 20), Math.min(R4.range(0.6, 0.9), meta9.duration - 0.05 - t), C[5], R4.range(3, 5), 0, 0);
      }
      for (let i = chips.length - 1; i >= 0; i--) {
        const c = chips[i];
        if ((c.life -= dt) <= 0) chips.splice(i, 1);
        c.vy += 950 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.a += c.va * dt;
        if (c.y > 0 && c.vy > 0) c.vy > 110 ? (c.y = 0, c.vy *= -0.3, c.vx *= 0.5) : (c.y = 0, c.vy = c.vx = c.va = 0);
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const open = ease.outCubic(clamp(t / 0.25)), hot = smooth(0, 0.3, t) * (1 - smooth(0.5, 1.4, t)), fade = 1 - smooth(meta9.duration - 0.6, meta9.duration - 0.15, t);
      for (const c of cracks2) {
        const m = Math.max(2, Math.ceil(c.length * open));
        for (let k = 1; k < m; k++) {
          const [x0, y0] = c[k - 1], [x1, y1] = c[k];
          p.line(x0, y0 + 1, x1, y1 + 1, C[0], fade);
          p.line(x0, y0, x1, y1, hot > 0.5 ? G2[3] : hot > 0.2 ? G2[2] : C[1], fade);
          if (k % 2 === 0) p.glow(x1, y1, 6, G2[2], 0.3 * hot);
        }
      }
      const hold = smooth(0.3, CINCH, t) * (1 - smooth(BREAK, BREAK + 0.3, t)) * (0.8 + 0.2 * Math.sin(t * 8));
      if (hold > 0) p.glow(0, -12, 30, G2[2], 0.3 * hold), p.glow(0, -1, 22, G2[3], 0.16 * hold);
      if (t < BREAK) {
        for (const r of roots) if (t > r.at) root(p, path(r, squeeze()), grow(r), C, true, 1);
      }
      ps.draw(p, "back");
    },
    draw(p) {
      if (t < BREAK) {
        for (const r of roots) {
          if (t <= r.at) continue;
          const pts = path(r, squeeze()), g = grow(r);
          root(p, pts, g, C, false, 1);
          for (const b of r.buds) {
            const q = pts[Math.floor(b * NP)], lk = clamp((t - CINCH - 0.1 - b * 0.2) / 0.25);
            if (b > g || lk <= 0 || q.z < 0) continue;
            drawLeaf(p, q.x + 2, q.y - 2, 5 * lk, 1.6, -0.6 + Math.sin(t * 5 + b * 9) * 0.2, 0.3, [G2[0], G2[1], G2[2], G2[3]]);
          }
        }
        const e = t - CINCH;
        if (e > 0 && e < 0.12) for (const [x, y] of [[-8, -6], [8, -10], [-7, -15]]) sparkle(p, x, y, 5 * (1 - e / 0.12), C[7], G2[3], 0.4);
        const w = BREAK - t;
        if (w > 0 && w < 0.05) {
          for (const r of roots) for (const q of path(r, 1)) if (q.z >= 0) p.px(q.x, q.y, WHITE);
        }
      }
      const BARK = [C[0], C[1], C[2], C[2], C[3], C[4], C[5]];
      for (const c of chips) drawRock(p, c.x, c.y, c.s, c.a, c.pts, BARK, Math.min(1, c.life / 0.25));
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
}

// pixelfx/fx/nature/earth-spike.js
var earth_spike_exports = {};
__export(earth_spike_exports, {
  create: () => create9,
  meta: () => meta10
});
var meta10 = {
  name: "Earth spike",
  desc: "The floor cracks with light and heaves, a faceted stone spike rams up with two side shards in a burst of chips, grit and dust; rubble rains, then it splits and crumbles.",
  tags: ["nature", "earth", "stone", "spike", "ground", "attack", "one-shot"],
  size: [272, 150],
  origin: [136, 132],
  duration: 3.4,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#120c0c", "#251917", "#3b2a24", "#553d31", "#715440", "#8f6e52", "#b8966e", "#e6d0a8"],
    glow: ["#4a1a0c", "#a8401a", "#ff8a2a", "#ffd27a", "#fff4d0"],
    height: 62,
    seed: 5
  }
};
var UP2 = 0.34;
var RISE2 = 0.09;
var CRACK2 = 1.18;
var SPLIT = 1.5;
var PART2 = 0.1;
var FALL2 = 0.42;
var SINK = 0.55;
function create9(o) {
  const S = fit(o.palette, 8), G2 = fit(o.glow, 5), R4 = new Rng(o.seed), floor = () => 0, H2 = o.height;
  const DUST4 = mix(S[6], hex("#8c8494"), 0.45), DUST22 = mix(S[5], hex("#6c6474"), 0.4);
  const ps = new Particles({ rng: R4, ground: floor, sparks: [G2[4], G2[3], G2[2], G2[1]] });
  const bits = new Bits({ ground: floor }), lights = new Lights();
  const spikes = [
    { x: -H2 * 0.17, H: H2 * 0.52, w: H2 * 0.22, lean: -H2 * R4.range(0.13, 0.18), at: UP2 + 0.045, split: SPLIT - 0.1, back: true },
    { x: H2 * 0.18, H: H2 * 0.4, w: H2 * 0.2, lean: H2 * R4.range(0.11, 0.15), at: UP2 + 0.085, split: SPLIT + 0.08, back: false },
    { x: 0, H: H2, w: H2 * 0.36, lean: R4.range(-2, 2), at: UP2, split: SPLIT, back: false, main: true }
  ];
  for (const s of spikes) {
    s.look = spikeLook(R4);
    s.cracks = [spikeCrack(R4, R4.range(0.04, 0.16), R4.range(-0.6, -0.1), 1), spikeCrack(R4, R4.range(0.22, 0.4), R4.range(0.1, 0.6), -1), spikeCrack(R4, R4.range(0.42, 0.58), R4.range(-0.4, 0.4), R4.sign())];
    s.up = s.split0 = false;
    s.cut = R4.range(0.24, 0.32);
    s.top = 1;
  }
  const cracks2 = [floorCrack(R4, -1, R4.range(34, 44)), floorCrack(R4, 1, R4.range(34, 44)), floorCrack(R4, -1, R4.range(14, 20)), floorCrack(R4, 1, R4.range(14, 20))];
  const slabs = [-1, 1].map((sd) => ({ sd, x: sd * R4.range(13, 16), pts: [[-1.2, -0.32], [1.1, -0.42], [1.2, 0.36], [-1.1, 0.4]], s: R4.range(5.5, 7), a: sd * R4.range(0.45, 0.65) }));
  const rock4 = (b) => bits.add({ ...b, pts: stoneShape(R4) });
  let t = 0;
  const grown = (s) => t < s.at ? 0 : ease.outBack(clamp((t - s.at) / RISE2), 2.2);
  const open = () => ease.outCubic(clamp((t - 0.02) / 0.24));
  const heat2 = () => t < UP2 ? smooth(0, UP2, t) : 1 - smooth(UP2, UP2 + 0.9, t);
  const gap2 = (s) => smooth(s.split, s.split + PART2, t) * (s.main ? 3 : 2);
  const tip = (s) => smooth(s.split, s.split + PART2 + FALL2, t) * 0.12 * s.H;
  const topAt = (s) => lerp(1, s.cut, ease.inQuad(clamp((t - s.split - 0.04) / FALL2)));
  const erupt = (s) => {
    const k = s.H / H2;
    lights.add(s.x, -s.H * 0.4, 30 * k + 14, WHITE, 0.5 * k + 0.1, 0.1);
    lights.add(s.x, -10, 60 * k + 20, G2[2], 0.34 * k, 0.5);
    for (let i = 0; i < Math.round(16 * k) + 3; i++) {
      const a = -Math.PI / 2 + R4.range(-1.1, 1.1), sp = R4.range(140, 360) * (0.6 + 0.4 * k);
      rock4({ kind: B.CHUNK, x: s.x + R4.range(-s.w / 3, s.w / 3), y: -R4.range(1, 6), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 1, drag: 0.35, bounce: 0.32, life: R4.range(1.4, 2.4), a: R4.range(0, TAU), va: R4.range(-14, 14), s: R4.range(1.6, 3.8) * (0.6 + 0.4 * k) });
    }
    for (let i = 0; i < Math.round(55 * k) + 10; i++) {
      const u = R4.range(-1, 1), a = -Math.PI / 2 + u * 0.9, sp = R4.range(90, 330) * (1 - 0.35 * Math.abs(u));
      ps.spawn(P.GRIT, s.x + u * s.w * 0.4, -1, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(1, 2), R4.pick([S[6], S[5], S[4], S[4], S[3]]), R4.chance(0.4) ? 2 : 1);
    }
    for (let i = 0; i < Math.round(9 * k) + 2; i++) {
      const a = -Math.PI / 2 + R4.range(-1.2, 1.2), sp = R4.range(160, 380);
      ps.spawn(P.SPARK, s.x, -R4.range(2, 10), Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.15, 0.4));
    }
    for (let i = 0; i < Math.round(10 * k) + 3; i++) {
      const sd = R4.sign();
      ps.spawn(P.SMOKE, s.x + sd * R4.range(2, 10), -R4.range(1, 4), sd * R4.range(50, 170) * (0.5 + 0.5 * k), -R4.range(3, 16), R4.range(0.9, 1.6), R4.chance(0.5) ? DUST4 : DUST22, R4.range(3, 5.5) * (0.6 + 0.4 * k), R4.range(0, 0.05), PF.BIG);
    }
    for (let i = 0; i < Math.round(14 * k) + 4; i++) {
      const sd = R4.sign();
      ps.spawn(P.DUST, s.x + sd * R4.range(0, 8), -R4.range(0, 3), sd * R4.range(40, 160), -R4.range(2, 20), R4.range(0.5, 1), R4.chance(0.5) ? DUST4 : DUST22, R4.range(1.5, 3.2));
    }
    for (let i = 0; i < Math.round(3 * k) + 1; i++)
      ps.spawn(P.SMOKE, s.x + R4.range(-6, 6), -R4.range(2, 12), R4.range(-20, 20), -R4.range(15, 45), R4.range(1, 1.6), DUST4, R4.range(4, 6) * k + 2, R4.range(0.02, 0.12), PF.BIG);
    if (s.main) {
      for (let i = 0; i < 3; i++) ps.spawn(P.STAR, s.x + R4.range(-5, 5), -R4.range(10, s.H * 0.9), 0, -3, R4.range(0.25, 0.5), S[7], R4.range(1, 2.2), R4.range(0.1, 0.4));
      for (let i = 0; i < 14; i++) ps.spawn(P.GRIT, R4.range(-60, 60), -R4.range(110, 125), R4.range(-15, 15), R4.range(10, 60), R4.range(1.2, 1.8), R4.pick([S[5], S[4], S[3]]), R4.chance(0.35) ? 2 : 1, R4.range(0.25, 0.9));
    }
  };
  const crumble = (s, u0, u1) => {
    const g = gap2(s), lean = s.lean, tp = tip(s);
    for (const half of [-1, 1]) {
      const u = (u0 + u1) / 2, hw = s.w / 2 * Math.pow(1 - u, 0.85), x = s.x + lean * u + half * (g / 2 + hw * 0.45 + tp * u), y = -u * s.H;
      if (hw < 0.8 && half > 0) continue;
      rock4({ kind: B.CHUNK, x, y, vx: half * R4.range(8, 40) + lean * 0.6, vy: -R4.range(0, 50), g: 1, drag: 0.3, bounce: 0.3, life: Math.min(R4.range(1.1, 1.6), meta10.duration - 0.15 - t), a: R4.range(0, TAU), va: R4.range(-8, 8), s: clamp(hw * 0.62, 1.6, 4.8) });
      for (let i = 0; i < 3; i++) ps.spawn(P.GRIT, x + R4.range(-2, 2), y + R4.range(-2, 2), half * R4.range(5, 45), -R4.range(10, 70), R4.range(0.9, 1.6), R4.pick([S[6], S[5], S[4], S[3]]), R4.chance(0.35) ? 2 : 1);
    }
    if (R4.chance(0.5)) ps.spawn(P.DUST, s.x + lean * u1 + R4.range(-4, 4), -u1 * s.H, R4.sign() * R4.range(15, 45), R4.range(20, 60), R4.range(0.35, 0.6), DUST4, R4.range(2, 3.5));
  };
  const drawShard = (p, s) => {
    const g = grown(s);
    if (g <= 0) return;
    if (t < s.split) {
      const white = t - s.at < 0.04 || t > s.split - 0.045, crack = smooth(CRACK2 + (s.main ? 0 : 0.05), s.split - 0.03, t);
      const sw = (t - s.at) * 0.9 - 0.15, glint = sw > 0 && sw % 1.2 < 0.55 ? sw % 1.2 / 0.55 : -1;
      drawSpike(p, s.x, 0, s.H * g, s.w, s.lean * Math.min(1, g), s.look, S, { white, glint, cracks: s.cracks, crack, heat: smooth(CRACK2, s.split, t), glowRamp: G2 });
      return;
    }
    const top = topAt(s), gp = gap2(s), tp = tip(s), sink = smooth(s.split + FALL2, s.split + FALL2 + SINK, t) * s.H * (s.cut + 0.06);
    if (sink >= s.H * (s.cut + 0.05)) return;
    for (const half of [-1, 1]) drawSpike(p, s.x + half * gp / 2, sink, s.H, s.w, s.lean + half * tp, s.look, S, { half, clip: top, floor: 0, cracks: s.cracks, crack: 1, heat: 1 - smooth(s.split, s.split + 0.45, t), glowRamp: G2 });
  };
  return {
    update(dt) {
      t += dt;
      const f = Math.min(1, dt * 120);
      if (t < UP2) {
        const L = open();
        for (const c of cracks2)
          if (R4.chance(0.35 * f)) {
            const q = c[Math.min(c.length - 1, Math.floor(R4.range(0, L) * c.length))];
            ps.spawn(P.GRIT, q[0], -1, R4.range(-20, 20), -R4.range(30, 110), R4.range(0.5, 1), R4.pick([S[5], S[4]]), 1);
            if (R4.chance(0.25)) ps.spawn(P.DUST, q[0], -1, R4.range(-15, 15), -R4.range(4, 14), R4.range(0.3, 0.6), DUST22, R4.range(1.5, 3));
          }
        if (t > 0.12 && R4.chance(0.2 * f)) ps.spawn(P.DUST, R4.sign() * R4.range(10, 16), -R4.range(1, 4), R4.sign() * R4.range(10, 30), -R4.range(4, 12), R4.range(0.4, 0.7), DUST22, R4.range(2, 3.5));
      }
      for (const s of spikes) {
        if (!s.up && t >= s.at) s.up = true, erupt(s);
        if (!s.split0 && t >= s.split) {
          s.split0 = true;
          lights.add(s.x, -s.H * 0.5, 30, WHITE, 0.3, 0.08);
          ps.spawn(P.STAR, s.x + s.lean * 0.5, -s.H * 0.55, 0, -2, 0.3, S[7], 2.5);
        }
        if (t >= s.split) {
          const top = topAt(s);
          while (s.top - top > 0.045 || top <= s.cut + 1e-6 && s.top > s.cut + 1e-6) {
            const u1 = s.top, u0 = Math.max(top, s.top - 0.11);
            crumble(s, u0, u1);
            s.top = u0;
            if (u0 <= s.cut + 1e-6) break;
          }
        }
        if (t < s.split && t > CRACK2 && R4.chance(0.12 * f)) {
          const u = R4.range(0.1, 0.7);
          ps.spawn(P.GRIT, s.x + s.lean * u + R4.range(-2, 2), -u * s.H, R4.range(-15, 15), -R4.range(0, 20), R4.range(0.6, 1.1), R4.pick([S[5], S[4]]), 1);
          if (R4.chance(0.3)) ps.spawn(P.DUST, s.x + s.lean * u, -u * s.H, R4.range(-10, 10), -R4.range(2, 8), R4.range(0.4, 0.7), DUST4, R4.range(1.5, 2.5));
        }
        if (s.up && t < s.split && t > s.at + 0.2 && R4.chance(0.05 * f)) {
          const u = R4.range(0.2, 0.8), sd = R4.sign();
          ps.spawn(P.GRIT, s.x + s.lean * u + sd * (s.w / 2) * (1 - u), -u * s.H, sd * R4.range(10, 30), -R4.range(0, 15), R4.range(0.7, 1.2), R4.pick([S[6], S[5]]), 1);
        }
        if (s.main && s.up && t < s.split && t > s.at + 0.25 && R4.chance(0.03 * f))
          ps.spawn(P.STAR, s.x + R4.range(-4, 2), -R4.range(8, s.H * 0.85), 0, -2, R4.range(0.25, 0.45), R4.chance(0.5) ? S[7] : G2[3], R4.range(0.8, 2));
        if (t > s.split + FALL2 && t < s.split + FALL2 + SINK * 0.8 && R4.chance(0.15 * f))
          ps.spawn(P.DUST, s.x + R4.range(-s.w / 2, s.w / 2), -R4.range(0, 2), R4.sign() * R4.range(20, 60), -R4.range(0, 5), R4.range(0.4, 0.7), DUST22, R4.range(1.5, 3));
      }
      bits.update(dt);
      for (const b of bits.list)
        if (b.rest && !b.dusted) {
          b.dusted = true;
          for (let i = 0; i < 2; i++) ps.spawn(P.DUST, b.x + R4.range(-1.5, 1.5), -0.5, R4.sign() * R4.range(8, 35), -R4.range(2, 14), R4.range(0.3, 0.6), DUST22, R4.range(1.3, 2.6));
        }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const L = open(), hk = heat2(), fade = 1 - smooth(meta10.duration - 1.1, meta10.duration - 0.3, t);
      for (const c of cracks2) {
        const m = Math.max(2, Math.ceil(c.length * L));
        for (let k = 1; k < m; k++) {
          const [x0, y0] = c[k - 1], [x1, y1] = c[k];
          p.line(x0, y0 + 1, x1, y1 + 1, S[0], fade);
          p.line(x0, y0, x1, y1, hk > 0.65 ? G2[4] : hk > 0.35 ? G2[3] : hk > 0.12 ? G2[2] : hk > 0.03 ? G2[1] : S[1], fade);
          if (k % 2 === 0) p.glow(x1, y1, 6, G2[2], 0.3 * hk);
        }
      }
      if (hk > 0) p.glow(0, -3, 26, G2[2], 0.35 * hk);
      ps.draw(p, "back");
      for (const s of spikes) if (s.back) drawShard(p, s);
    },
    draw(p) {
      if (t < UP2 + 0.02) {
        const k = smooth(0.06, UP2, t), hm = 8 * k, jx = Math.sin(t * 95) * 0.8 * k;
        if (hm > 0.6)
          p.shade(-16, -hm - 1, 16, 1, (x, y, out) => {
            const dx = (x - jx) / 15, dy = y / hm, d = dx * dx + dy * dy;
            if (y > 0.5 || d > 1.18) return;
            out.c = d > 1 ? S[0] : dy < -0.72 ? S[6] : dx < -0.3 ? S[5] : dx > 0.35 ? S[3] : S[4];
          });
      }
      if (t >= UP2) {
        const sink = smooth(SPLIT + FALL2, SPLIT + FALL2 + SINK, t) * 7, a = 1 - smooth(SPLIT + FALL2, SPLIT + FALL2 + SINK, t);
        for (const sl of slabs) {
          const g = ease.outBack(clamp((t - UP2) / 0.1), 2);
          if (a > 0) drawRock(p, sl.x, -1.5 + sink, sl.s * Math.min(1, g), sl.a * g, sl.pts, S, a, t - UP2 < 0.04);
        }
      }
      for (const s of spikes) if (!s.back) drawShard(p, s);
      const m0 = spikes[2], leak = smooth(CRACK2, SPLIT, t) * (1 - smooth(SPLIT, SPLIT + 0.5, t));
      if (leak > 0) p.glowLine(m0.x, -4, m0.x + m0.lean * 0.6, -m0.H * 0.6, 20, G2[2], 0.22 * leak);
      for (const b of bits.list) drawRock(p, b.x, b.y, b.s, b.a, b.pts, S, Math.min(1, b.life / 0.4));
      ps.draw(p, "front");
      const m = spikes[2], e = t - m.at;
      if (e > 0 && e < 0.2) {
        const g = ease.outBack(clamp(e / RISE2), 2.2);
        sparkle(p, m.x + m.lean, -m.H * g, 10 * (1 - e / 0.2), S[7], G2[3], 0.5);
        p.glowLine(m.x, 0, m.x + m.lean, -m.H * g, 10, G2[3], 0.3 * (1 - e / 0.2));
      }
      lights.draw(p);
    }
  };
}

// pixelfx/fx/lightning/lightning-strike.js
var lightning_strike_exports = {};
__export(lightning_strike_exports, {
  create: () => create10,
  meta: () => meta11
});

// pixelfx/fx/lightning/_lib.js
var VOLT = ["#120a33", "#2a1b78", "#4630c0", "#5a62f0", "#58a6ff", "#9ed8ff", "#e4f6ff", "#ffffff"];
var PLASMA = ["#ffffff", "#c8f8ff", "#7ff3ff", "#1ab8e6"];
var SOOT4 = hex("#110c16");
var SOOT24 = hex("#1c1522");
function zigzag(R4, x0, y0, x1, y1, jag = 0.32, forks = 0.35, w = 1, depth = 0) {
  const out = { paths: [] }, L = Math.hypot(x1 - x0, y1 - y0);
  let pts = [[x0, y0], [x1, y1]], off = L * jag;
  while (pts.length < 2 + L / 3) {
    const nxt = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay) || 1, o = R4.range(-off, off);
      nxt.push([(ax + bx) / 2 + -(by - ay) / l * o, (ay + by) / 2 + (bx - ax) / l * o], [bx, by]);
    }
    pts = nxt;
    off *= 0.52;
  }
  out.paths.push({ pts, w });
  if (depth < 2) {
    for (let i = 2; i < pts.length - 3; i++)
      if (R4.chance(forks / (1 + depth) / Math.max(4, pts.length / 6))) {
        const [ax, ay] = pts[i], [bx, by] = pts[Math.min(pts.length - 1, i + 3)];
        const a = Math.atan2(by - ay, bx - ax) + R4.sign() * R4.range(0.35, 0.9), l = (L - i / pts.length * L) * R4.range(0.25, 0.55);
        out.paths.push(...zigzag(R4, ax, ay, ax + Math.cos(a) * l, ay + Math.sin(a) * l, jag * 1.1, forks, w * 0.55, depth + 1).paths);
      }
  }
  return out;
}
function bend(b, fn) {
  return { paths: b.paths.map((q) => ({ w: q.w, pts: q.pts.map(([x, y]) => fn(x, y)) })) };
}
var N2 = 1024;
var HALF = 512;
var GRID = new Uint8Array(N2 * N2);
var HIT = [];
function mark(x, y, lvl) {
  const X = Math.floor(x) + HALF, Y = Math.floor(y) + HALF;
  if (X < 0 || Y < 0 || X >= N2 || Y >= N2) return;
  const i = Y * N2 + X, v = GRID[i];
  if (!v) HIT.push(i);
  if (lvl > v) GRID[i] = lvl;
}
function stamp(x, y, r, lvl) {
  if (r <= 0.5) return mark(Math.round(x), Math.round(y), lvl);
  const r2 = r * r;
  for (let py = Math.floor(y - r); py <= Math.ceil(y + r); py++) {
    const dy = py + 0.5 - y;
    for (let px = Math.floor(x - r); px <= Math.ceil(x + r); px++) {
      const dx = px + 0.5 - x;
      if (dx * dx + dy * dy <= r2) mark(px, py, lvl);
    }
  }
}
function flush(p, cols, alphas) {
  for (const i of HIT) {
    const v = GRID[i];
    GRID[i] = 0;
    const x = i % N2 - HALF, y = (i / N2 | 0) - HALF, a = alphas ? alphas[v - 1] : 1;
    if (a >= 1) p.px(x, y, cols[v - 1]);
    else if (a > 0) p.dot(x, y, cols[v - 1], a);
  }
  HIT.length = 0;
}
var walk = (pts, fn) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.max(1, Math.hypot(bx - ax, by - ay));
    for (let d = 0; d <= l; d += 0.5) fn(ax + (bx - ax) * d / l, ay + (by - ay) * d / l, i);
  }
};
function stroke(p, b, k, C, s = 1, o = {}) {
  if (k <= 0.02) return;
  const lk = o.light ?? 0.5;
  for (const q of b.paths) {
    const trunk = q.w >= 1;
    if (!trunk && k < 0.5) continue;
    const rh = (trunk ? k > 0.6 ? 2.1 : 1.6 : 1.1) * s, rb = (trunk ? k > 0.6 ? 1.3 : 0.8 : 0.5) * s;
    const pts = o.upTo !== void 0 && trunk ? q.pts.slice(0, Math.max(2, Math.ceil(q.pts.length * o.upTo))) : q.pts;
    walk(pts, (x, y) => {
      stamp(x, y, rh, 1);
      stamp(x, y, rb, trunk ? 3 : 2);
      if (trunk && k > 0.3) o.core ? stamp(x, y, o.core, 4) : mark(x, y, 4);
    });
    for (let i = 0; i < pts.length - 1; i += 3) if (o.minY === void 0 || pts[i][1] > o.minY) p.glow(pts[i][0], pts[i][1], (trunk ? 14 : 7) * s, C[4], lk * k * q.w);
  }
  const a = o.a ?? 1;
  flush(p, o.hero ? [C[3], C[6], C[7], C[7]] : [C[2], C[4], C[5], C[7]], [a, a, a, a]);
}
function crackle(p, b, k, C, glowK = 0.5, a = 1) {
  if (k <= 0.02) return;
  for (const q of b.paths) {
    const thick = q.w >= 1;
    walk(q.pts, (x, y) => {
      if (k > 0.45 && thick) for (const [dx, dy] of CROSS2) mark(x + dx * 1.5, y + dy * 1.5, 1);
      if (k > 0.25 && (thick || q.w > 0.4)) mark(x + 1, y, 2), mark(x, y + 1, 2);
      mark(x, y, thick && k > 0.3 ? 4 : 3);
    });
    for (let i = 0; i < q.pts.length - 1; i += 3) p.glow(q.pts[i][0], q.pts[i][1], (thick ? 9 : 5) * (0.5 + k * 0.5), C[4], glowK * k * q.w);
  }
  flush(p, [C[3], C[5], C[5], C[7]], [Math.min(1, (k - 0.45) * 1.6) * a, a, a, a]);
}
var CROSS2 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function trace2(p, pts, c, a = 1, from = 0, to = pts.length - 1) {
  for (let i = Math.max(0, from); i < Math.min(to, pts.length - 1); i++) p.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, a);
}
function scorch2(p, cx, cy, rx, T0, fade = 1, ry = Math.max(2.5, rx * 0.12)) {
  if (fade <= 0) return;
  for (let y = Math.floor(cy); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 1) continue;
      const n = rand(x, y, 41), T = T0 * (1.25 - d) - n * 0.35;
      if (T > 0.06) {
        const c = FIRE_RAMP[Math.min(FIRE_RAMP.length - 1, Math.floor((1 - Math.min(1, T)) * (FIRE_RAMP.length - 1)))];
        p.dot(x, y, c, fade);
        if ((x & 3) === 0) p.glow(x + 0.5, y, 6, c, 0.18 * T * fade);
      } else p.dot(x, y, d < 0.5 ? SOOT4 : SOOT24, (d < 0.95 - n * 0.3 ? 1 : 1 - d) * fade);
    }
}
var heat = (T) => T > 0.06 ? FIRE_RAMP[Math.min(FIRE_RAMP.length - 1, Math.floor((1 - Math.min(1, T)) * (FIRE_RAMP.length - 1)))] : 0;

// pixelfx/fx/lightning/lightning-strike.js
var meta11 = {
  name: "Lightning strike",
  desc: "A targeted strike: a sigil charges on the floor, the scene darkens, a thick bolt slams into it, arcs race out along the cracks it splits, the channel crumbles to a scorch.",
  tags: ["lightning", "electric", "strike", "spell", "target", "impact", "ground", "one-shot"],
  size: [240, 264],
  origin: [120, 228],
  duration: 3,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: VOLT, sparks: PLASMA, seed: 5 }
};
var W = 120;
var TOP = -224;
var RX = 28;
var SY3 = 0.22;
var REACH = 52;
var LEAD0 = 0.48;
var STEPS = 9;
var MEET = -30;
var STROKES = [{ t: 0.76, k: 1 }, { t: 1.04, k: 0.8 }, { t: 1.26, k: 0.55 }];
var FLICK = [1, 0.72, 0.3, 0.95, 0.5, 0.8, 0.22];
var level = (a) => a < 0 ? 0 : FLICK[Math.floor(a * 30 + 1e-4)] ?? 0;
var NIGHT = hex("#04030a");
var DUST2 = hex("#6e6382");
var ASH = hex("#5b5566");
var STONE = ["#655b7a", "#4a4263", "#342d45"].map(hex);
var S1 = STROKES[0].t;
function cracks(R4) {
  const out = [];
  const grow = (x, y, a, len2, w, d, depth) => {
    const pts = [[x, y, d]];
    for (let s = 0; s < len2; s += 1.5) {
      a += R4.range(-0.32, 0.32);
      x += Math.cos(a) * 1.5;
      y = clamp(y + Math.sin(a) * 0.45, 0, 5);
      d += 1.5;
      pts.push([x, y, d]);
      if (depth < 2 && s > 3 && R4.chance(0.09)) grow(x, y, a + R4.sign() * R4.range(0.5, 1.2), (len2 - s) * R4.range(0.3, 0.6), w * 0.6, d, depth + 1);
    }
    out.push({ pts, w });
  };
  for (let i = 0; i < 6; i++) grow(R4.range(-1, 1), R4.range(0, 1), i % 2 ? R4.range(-0.5, 0.7) : Math.PI + R4.range(-0.7, 0.5), REACH * R4.range(0.55, 1), 1, 0, 0);
  return out;
}
function sigil(p, t, C, k, near) {
  const reveal = clamp(t / 0.22), spin = t * 0.8, burnt = t > S1 ? t - S1 : -1;
  if (burnt > 0.45) return;
  const a0 = burnt < 0 ? 1 : burnt < 0.07 ? 1 : 1 - (burnt - 0.07) / 0.38, hot = burnt >= 0 && burnt < 0.07;
  const on = (a) => Math.sin(a) >= 0 === near;
  const from = (a) => Math.abs(((a - Math.PI / 2) % TAU + TAU + Math.PI) % TAU - Math.PI) / Math.PI;
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * TAU + spin;
    if (!on(a) || from(a) > reveal) continue;
    for (const da of [0, 0.06, 0.12]) {
      const x = Math.cos(a + da) * RX, y = Math.sin(a + da) * RX * SY3;
      p.dot(x, y, hot ? WHITE : near ? k > 0.7 ? C[6] : C[5] : k > 0.7 ? C[4] : C[3], a0);
      if (near) p.dot(x, y + 1, hot ? C[6] : C[2], a0);
    }
    if (i % 3 === 0) p.glow(Math.cos(a) * RX, Math.sin(a) * RX * SY3, 5, C[4], 0.3 * k * a0);
  }
  for (let j = 0; j < 4; j++) {
    const a = spin * -0.5 + j * TAU / 4 + Math.PI / 4;
    if (!on(a) || reveal < 1) continue;
    p.line(Math.cos(a) * (RX - 5), Math.sin(a) * (RX - 5) * SY3, Math.cos(a) * (RX + 5), Math.sin(a) * (RX + 5) * SY3, hot ? WHITE : near ? C[6] : C[4], a0);
  }
  if (t > 0.3)
    for (let a = 0; a < TAU; a += 0.09) {
      if (!on(a)) continue;
      p.dot(Math.cos(a) * 14, Math.sin(a) * 14 * SY3, hot ? WHITE : near ? C[4] : C[2], a0 * clamp((t - 0.3) / 0.12));
    }
  if (near && burnt < 0) {
    const pulse = 0.6 + 0.4 * Math.sin(t * (10 + 30 * k));
    p.px(0, 0, k > 0.5 ? WHITE : C[6]);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1]]) p.px(dx, dy, C[5]);
    p.glow(0, -1, 10 + 10 * k, C[5], 0.3 + 0.4 * k * pulse);
  }
}
function keep(b) {
  const paths = [];
  for (const q of b.paths) {
    const pts = [];
    for (const pt of q.pts) {
      if (Math.abs(pt[0]) > W - 5 || pt[1] > -3 || pt[1] < TOP + 6) break;
      pts.push(pt);
    }
    if (q.w >= 1 || pts.length > 3) paths.push({ w: q.w, pts: q.w >= 1 ? q.pts : pts });
  }
  return { paths };
}
function create10(o) {
  const C = fit(o.palette, 8), R4 = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R4, ground: floor, sparks: o.sparks }), hot = new Particles({ rng: R4, ground: floor }), lights = new Lights();
  const X0 = R4.range(8, 18) * (R4.chance(0.5) ? 1 : -1);
  const main = keep(zigzag(R4, X0, TOP, 0, -1, 0.17, 0.5)), trunk = main.paths[0].pts;
  const drift2 = (dx) => (x, y) => [x + dx * Math.sin(Math.PI * y / TOP), y];
  const bolts = [main, bend({ paths: [{ pts: trunk, w: 1 }] }, drift2(1.5)), bend({ paths: [{ pts: trunk, w: 1 }] }, drift2(3))];
  const chan = (i) => bolts[i].paths[0].pts, last = STROKES[STROKES.length - 1], end = chan(STROKES.length - 1);
  const tree = cracks(R4);
  const gone = end.map(([, y], i) => last.t + 0.25 + 0.75 * (0.55 * rand(o.seed, i, 5) + 0.45 * (1 - y / TOP)));
  let t = 0, struck = -1;
  const now = () => {
    for (let i = STROKES.length - 1; i >= 0; i--) if (t >= STROKES[i].t) return { i, s: STROKES[i], a: t - STROKES[i].t, k: level(t - STROKES[i].t) * STROKES[i].k };
    return null;
  };
  const charge = () => clamp(t / S1) ** 1.5;
  const heatAt = () => struck < 0 ? 0 : Math.max(...STROKES.slice(0, struck + 1).map((s) => s.k * Math.pow(clamp(1 - (t - s.t) / 1.6), 1.4)));
  return {
    update(dt) {
      t += dt;
      for (const [i, s] of STROKES.entries()) {
        if (struck >= i || t < s.t) continue;
        struck = i;
        const k = s.k;
        lights.add(0, -50, 120, C[4], 0.55 * k, 0.4);
        lights.add(0, -3, 24, WHITE, 0.5 * k, 0.1);
        for (let j = 0; j < Math.round(44 * k); j++) {
          const a = -Math.PI / 2 + R4.range(-1.3, 1.3), sp = R4.range(110, 320) * (0.65 + 0.35 * k);
          ps.spawn(P.SPARK, R4.range(-1.5, 1.5), -2, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.2, 0.55));
        }
        for (let j = 0; j < Math.round(12 * k); j++) {
          const a = -Math.PI / 2 + R4.range(-1.2, 1.2), sp = R4.range(70, 220);
          hot.spawn(P.SPARK, R4.range(-2, 2), -1, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.5, 1));
        }
        for (let j = 0; j < Math.round(5 * k); j++) hot.spawn(P.EMBER, R4.range(-4, 4), -2, R4.range(-25, 25), -R4.range(30, 80), R4.range(0.8, 1.5));
        for (let j = 0; j < Math.round(18 * k); j++) {
          const a = -Math.PI / 2 + R4.range(-1.1, 1.1), sp = R4.range(50, 190);
          ps.spawn(P.GRIT, R4.range(-3, 3), -1, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(1, 1.5), R4.pick(STONE), R4.chance(0.35) ? 2 : 1);
        }
        for (let j = 0; j < 8; j++) ps.spawn(P.DUST, R4.range(-3, 3), -1, R4.sign() * R4.range(30, 110), -R4.range(4, 24), R4.range(0.4, 0.8), DUST2, R4.range(1.5, 3));
        for (let j = 0; j < Math.round(4 * k); j++) ps.spawn(P.SMOKE, R4.range(-8, 8), -4, R4.range(-10, 10), -R4.range(10, 25), R4.range(1.1, 1.6), mix(ASH, C[2], 0.3), R4.range(3, 6), R4.range(0.05, 0.25));
      }
      if (struck >= 0 && t < 1.7 && R4.chance(6 * dt)) ps.spawn(P.SMOKE, R4.range(-8, 8), -2, R4.range(-4, 4), -R4.range(9, 17), R4.range(1, 1.3), 0, R4.range(2, 3.5));
      for (let i = 0; i < gone.length - 1; i++)
        if (gone[i] <= t && gone[i] > t - dt && rand(o.seed, i, 6) < 0.5) {
          const [x, y] = end[i];
          ps.spawn(P.MOTE, x, y, R4.range(-8, 8), R4.range(6, 22), R4.range(0.4, 0.8), R4.chance(0.5) ? C[5] : C[4], R4.range(0.5, 0.9));
        }
      ps.update(dt);
      hot.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const dark = 0.5 * smooth(0.46, 0.66, t) * (1 - smooth(S1 - 0.01, S1 + 0.02, t));
      if (dark > 0.01)
        for (let y = -228; y < 36; y++)
          for (let x = -W; x < W; x++) {
            const d = Math.hypot(x / W, (y + 96) / 132), a = dark * (1 - smooth(0.55, 1, d));
            if (a > 0.01) p.blend(x + 0.5, y + 0.5, NIGHT, a);
          }
      sigil(p, t, C, charge(), false);
      if (struck >= 0) {
        const s = now(), front = REACH * ease.outCubic(clamp((t - S1) / 0.35)), T0 = heatAt(), fade = 1 - smooth(2.3, 2.95, t);
        const elec = s.a < 0.14 ? s.s.k * (1 - s.a / 0.14) : 0;
        for (const br of tree)
          for (const [x, y, d] of br.pts) {
            if (d > front) break;
            const q = d / REACH, n = rand(Math.round(x * 2), Math.round(y * 2), 9), fresh = d > front - 6 && front < REACH;
            const T = T0 * (1.15 - q) * (br.w < 1 ? 0.8 : 1) - n * 0.25, c = fresh || elec > 0.3 && n < 0.85 ? q < 0.5 ? WHITE : C[6] : heat(T) || SOOT24;
            p.dot(x, y + 1, SOOT4, fade);
            p.dot(x, y, c, fade);
            if (br.w >= 1 && d < 9) p.dot(x, y + 2, SOOT4, fade);
            if ((fresh || elec > 0.3) && (Math.round(d) & 3) === 0) p.glow(x, y, 7, C[5], 0.4);
            else if (T > 0.2 && (Math.round(d) & 3) === 0) p.glow(x, y, 5, c, 0.2 * T);
          }
        scorch2(p, 0, 0, 12, T0, fade);
        if (T0 > 0) p.glow(0, -2, 34, heat(0.55), 0.3 * T0);
      }
      ps.draw(p, "back");
      hot.draw(p, "back");
    },
    draw(p) {
      const s = now(), f = Math.floor(t * 30 + 1e-4), k = charge();
      sigil(p, t, C, k, true);
      if (t > 0.15 && t < S1) {
        const r = rng(o.seed, 61, f);
        for (let i = 0; i < Math.round(1 + 4 * k); i++) {
          const a = r.range(0, TAU), x = Math.cos(a) * RX, y = Math.sin(a) * RX * SY3;
          crackle(p, zigzag(r, x, y, x + r.range(-2.5, 2.5), y - r.range(4, 9) * (0.6 + k), 0.45, 0.3), 0.45 + 0.4 * k, C, 0.3);
        }
        p.glow(0, -2, 36, C[4], 0.12 + 0.3 * k);
      }
      if (t >= LEAD0 && t < S1) {
        const u = clamp((t - LEAD0) / (S1 - LEAD0)), st = Math.min(STEPS, Math.floor(u * STEPS) + 1), fresh = 1 - u * STEPS % 1;
        const reach = TOP + (MEET - TOP) * Math.pow(st / STEPS, 1.2), prev = TOP + (MEET - TOP) * Math.pow((st - 1) / STEPS, 1.2);
        for (const q of main.paths) {
          const tk = q.w >= 1;
          for (let i = 0; i < q.pts.length - 1; i++) {
            const [ax, ay] = q.pts[i], [bx, by] = q.pts[i + 1];
            if (by > reach) {
              if (ay <= reach && i > 0) p.px(ax, ay, WHITE), p.glow(ax, ay, 7, C[5], 0.5 * fresh + 0.15);
              break;
            }
            const young = by > prev;
            p.line(ax, ay, bx, by, young ? fresh > 0.4 ? tk ? C[6] : C[5] : C[4] : tk ? C[3] : C[2]);
            if (i % 4 === 0 && ay > TOP + 14) p.glow(ax, ay, young ? 8 : 5, C[4], young ? 0.3 * fresh + 0.1 : 0.12);
          }
        }
        if (t > 0.62) {
          const h = -MEET * ease.outQuad((t - 0.62) / (S1 - 0.62)), r = rng(o.seed, 77, f);
          const b = zigzag(r, 0, -1, r.range(-2, 2), -Math.max(3, h), 0.3, 0.3), tip = b.paths[0].pts.at(-1);
          crackle(p, b, 0.85, C, 0.45);
          p.px(tip[0], tip[1], WHITE);
          p.glow(tip[0], tip[1], 9, C[5], 0.5);
        }
      }
      const next = STROKES.find((q) => q.t > t);
      if (next && next !== STROKES[0] && t > next.t - 0.06) {
        const tr = chan(STROKES.indexOf(next)), u = (t - (next.t - 0.06)) / 0.06, i1 = Math.floor(u * tr.length);
        trace2(p, tr, C[3], 1);
        trace2(p, tr, C[6], 1, i1 - 18, i1);
        for (let i = Math.max(0, i1 - 18); i < Math.min(tr.length, i1); i += 4) if (tr[i][1] > TOP + 14) p.glow(tr[i][0], tr[i][1], 9, C[4], 0.35);
      } else if (s && s.k > 0) {
        const hero = s.i === 0 && s.a < 1 / 30;
        stroke(p, bolts[s.i], s.k, C, s.i === 0 ? 1.5 : 1.2, { hero, core: s.k > 0.6 ? hero ? 1.2 : 0.8 : 0, minY: TOP + 14 });
        const r = 4.5 * s.k;
        p.circle(0, -1, r + 1.5, C[2]);
        p.circle(0, -1, r + 0.5, C[5]);
        p.circle(0, -1, r * 0.65, WHITE);
        if (s.a < 0.07) sparkle(p, 0, -2, Math.round(12 * s.k * (1 - s.a / 0.07)), C[6], C[4], 0.25);
        p.glow(0, -16, 96, C[3], 0.42 * s.k);
        p.glow(0, -3, 22, C[5], 0.3 * s.k);
        if (hero) p.glow(X0 * 0.5, -110, 170, C[3], 0.3);
      } else if (s) {
        const crumble = s.i === STROKES.length - 1, cool = clamp((s.a - 0.23) / 0.45), tr = chan(s.i);
        for (let i = 0; i < tr.length - 1; i++) {
          if (crumble && t >= gone[i]) continue;
          const h = crumble ? 1 - clamp((t - last.t - 0.23) / (gone[i] - last.t - 0.23)) : 1 - cool;
          p.line(tr[i][0], tr[i][1], tr[i + 1][0], tr[i + 1][1], h > 0.7 ? C[5] : h > 0.4 ? C[4] : h > 0.15 ? C[3] : C[2]);
          if (i % 6 === 0 && h > 0.3 && tr[i][1] > TOP + 14) p.glow(tr[i][0], tr[i][1], 6, C[4], 0.15 * h);
        }
      }
      if (s && s.a < 0.4) {
        const r = rng(o.seed, 91, f), run = s.i === 0 ? REACH * ease.outCubic(clamp(s.a / 0.35)) : REACH * clamp(s.a / 0.22);
        for (const br of tree) {
          if (br.w < 1 || r.next() < 0.3) continue;
          const i1 = br.pts.findIndex(([, , d]) => d > run), j1 = i1 < 0 ? br.pts.length : i1, j0 = Math.max(0, j1 - r.int(7, 13));
          const pts = br.pts.slice(j0, j1).map(([x, y]) => [x + r.range(-0.6, 0.6), y - 1.5 - r.range(0, 2.5)]);
          if (pts.length > 1) crackle(p, { paths: [{ pts, w: 1 }] }, 0.9 * (1 - s.a / 0.4) + 0.1, C, 0.35);
        }
      }
      ps.draw(p, "front");
      hot.draw(p, "front");
      lights.draw(p);
    }
  };
}

// pixelfx/fx/lightning/thunderclap.js
var thunderclap_exports = {};
__export(thunderclap_exports, {
  act: () => act6,
  create: () => create11,
  meta: () => meta12
});
var meta12 = {
  name: "Thunderclap",
  desc: "A thunderclap round the caster: a white flash, forked bolts burst out and stab the floor, a heavy shock ring tears across the ground raising dust and grit, sparks streak away.",
  tags: ["lightning", "electric", "nova", "aoe", "spell", "shockwave", "one-shot"],
  size: [288, 156],
  origin: [144, 124],
  duration: 1.9,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: { palette: VOLT, sparks: PLASMA, reach: 104, seed: 6 }
};
var WIDE = { turn: 1.15, crouch: 5, lean: -1, fx: -15, fy: -33, bx: 15, by: -33, ffx: -7, fbx: 8 };
var CLAP_ = { turn: 1.15, y: -2, crouch: 0, fx: -1, fy: -45, bx: 1, by: -45, ffx: -3, ffy: -5, fbx: 4, fby: -5 };
var act6 = {
  onBody: true,
  follow: 0,
  target: { x: 104 },
  poses: [
    [-0.46, READY],
    [-0.18, WIDE],
    [0.08, { ...WIDE, crouch: 6 }],
    [0.12, CLAP_, "snap"],
    [0.55, { ...CLAP_, y: 0, ffy: -4, fby: -4, crouch: 1 }],
    [1.05, { turn: 1, crouch: 3, fx: -10, fy: -28, bx: 11, by: -28, ffx: -4, fbx: 5 }],
    [1.7, READY]
  ],
  hits: [
    { t: 0.12, stop: 0.13, shake: 0.3, amp: 3, target: false },
    { t: 0.42, push: 2, straw: 14, y: -8, skin: "shock", shiver: 0.5 },
    { t: 1.2, push: 0, straw: 0, flash: 0, skin: null }
  ]
};
var CLAP = 0.12;
var CY = -22;
var BK = [1, 0.7, 0.95, 0.5, 0.8, 0.3];
var DUST3 = hex("#6e6382");
var STONE2 = ["#655b7a", "#4a4263", "#342d45"].map(hex);
var ASH2 = hex("#5b5566");
function create11(o) {
  const C = fit(o.palette, 8), R4 = new Rng(o.seed), REACH2 = o.reach, floor = () => 0;
  const ps = new Particles({ rng: R4, ground: floor, sparks: o.sparks }), hot = new Particles({ rng: R4, ground: floor }), lights = new Lights();
  const bolts = Array.from({ length: 8 }, (_, i) => {
    const down = i % 2 === 0, side = i % 4 < 2 ? -1 : 1, a = down ? side > 0 ? R4.range(0.35, 0.75) : Math.PI - R4.range(0.35, 0.75) : side > 0 ? -R4.range(0.15, 1.2) : Math.PI + R4.range(0.15, 1.2);
    const L = down ? -CY / Math.sin(a) : R4.range(40, 62), x1 = Math.cos(a) * L, y1 = down ? 0 : CY + Math.sin(a) * L;
    return { down, x1, y1, t0: CLAP + R4.range(0, 0.06) };
  });
  const front = (t2) => t2 < CLAP ? 0 : 8 + (REACH2 - 8) * ease.outCubic(clamp((t2 - CLAP) / 0.5));
  let t = 0, clapped = false;
  const landed = bolts.map(() => false);
  return {
    update(dt) {
      t += dt;
      if (t < CLAP && R4.chance(60 * dt)) {
        const a = R4.range(0, TAU), d = R4.range(16, 30), T = R4.range(0.07, 0.1), v = d * 3 / (Math.exp(3 * T) - 1);
        ps.spawn(P.STREAK, Math.cos(a) * d, CY + Math.sin(a) * d * 0.8, -Math.cos(a) * v, -Math.sin(a) * v * 0.8, T, R4.chance(0.5) ? C[6] : C[5]);
      }
      if (t >= CLAP && !clapped) {
        clapped = true;
        lights.add(0, CY - 10, 100, C[4], 0.65, 0.45);
        lights.add(0, CY, 26, WHITE, 0.5, 0.07);
        for (let i = 0; i < 64; i++) {
          const a = R4.range(0, TAU), sp = R4.range(170, 380) * (Math.sin(a) > 0.4 ? 0.5 : 1);
          ps.spawn(P.SPARK, Math.cos(a) * 6, CY + Math.sin(a) * 6, Math.cos(a) * sp, Math.sin(a) * sp - 40, R4.range(0.2, 0.55));
        }
        for (let i = 0; i < 8; i++) ps.spawn(P.SMOKE, R4.range(-8, 8), CY + R4.range(-6, 6), R4.range(-25, 25), -R4.range(10, 30), R4.range(0.8, 1.3), mix(ASH2, C[4], 0.3), R4.range(4, 7), R4.range(0.05, 0.2));
      }
      for (const [i, b] of bolts.entries())
        if (b.down && !landed[i] && t >= b.t0) {
          landed[i] = true;
          lights.add(b.x1, -4, 46, C[4], 0.7, 0.25);
          for (let j = 0; j < 12; j++) {
            const a = -Math.PI / 2 + R4.range(-1.2, 1.2), sp = R4.range(70, 240);
            ps.spawn(P.SPARK, b.x1, -1, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.2, 0.5));
          }
          for (let j = 0; j < 5; j++) hot.spawn(P.SPARK, b.x1 + R4.range(-2, 2), -1, R4.range(-80, 80), -R4.range(60, 180), R4.range(0.4, 0.8));
        }
      const fr = front(t);
      if (t > CLAP && t < CLAP + 0.5)
        for (const s of [-1, 1]) {
          if (R4.chance(70 * dt)) ps.spawn(P.SMOKE, s * fr + R4.range(-3, 3), -R4.range(1, 4), s * R4.range(10, 40), -R4.range(5, 20), R4.range(0.6, 1.1), DUST3, R4.range(3, 6) * (1 - 0.4 * (fr / REACH2)), 0, PF.BIG);
          if (R4.chance(50 * dt)) ps.spawn(P.GRIT, s * fr, -1, s * R4.range(10, 60), -R4.range(60, 180), R4.range(0.8, 1.3), R4.pick(STONE2), R4.chance(0.3) ? 2 : 1);
        }
      ps.update(dt);
      hot.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      for (const b of bolts) if (b.down && t >= b.t0) scorch2(p, b.x1, 0, 9, Math.pow(clamp(1 - (t - b.t0) / 1.1), 1.3), 1 - smooth(1.4, 1.85, t));
      const u = (t - CLAP) / 0.5;
      if (u > 0 && u < 1) band(p, 0, 0.5, front(t), 0.18, Math.max(2, 16 * (1 - u)), 1.25 - u, [C[1], C[2], C[4], C[6]], (g) => Math.sin(g) < 0, u < 0.15);
      ps.draw(p, "back");
      hot.draw(p, "back");
    },
    draw(p) {
      const f = Math.floor(t * 30 + 1e-4), u = (t - CLAP) / 0.5, A = o.actor;
      const a = t - CLAP;
      if (a >= 0 && a < 0.07) p.mask(A.mask, A.x, A.y, a < 0.035 ? WHITE : C[6]);
      if (a >= 0 && a < 0.2) {
        const q = a / 0.2;
        flare(p, 0, CY, 44 * Math.pow(1 - q, 1.4), 1 - q, C);
        if (q < 0.35) p.circle(0, CY, 10 * (1 - q * 2) + 2, WHITE);
        p.glow(0, CY, 44, C[5], 0.32 * (1 - q));
      }
      for (const [i, b] of bolts.entries()) {
        const ba = Math.floor((t - b.t0) * 30 + 1e-4);
        if (t < b.t0 || ba >= BK.length) continue;
        const r = rng(o.seed, 3, i, ba >> 1);
        stroke(p, zigzag(r, 0, CY, b.x1, b.y1, 0.25, b.down ? 0.5 : 0.8), BK[ba], C, ba === 0 ? 1 : 0.8, { hero: ba === 0 });
        if (b.down) {
          p.circle(b.x1, -1, 3 * BK[ba] + 1, C[5]);
          p.px(b.x1, -1, WHITE);
          p.glow(b.x1, -3, 20, C[5], 0.5 * BK[ba]);
        } else if (ba < 2) sparkle(p, b.x1, b.y1, 4, C[6], C[4], 0.4);
      }
      if (u > 0 && u < 1) {
        band(p, 0, 0.5, front(t), 0.18, Math.max(2, 16 * (1 - u)), 1.25 - u, [C[1], C[2], C[4], C[6]], (g) => Math.sin(g) >= 0, u < 0.15);
        for (const s of [-1, 1]) p.glow(s * front(t), -3, 28, C[4], 0.45 * (1 - u));
        const ua = (t - CLAP) / 0.26;
        const ra = 8 + 60 * ease.outCubic(ua);
        if (ua < 1) p.ring(0, CY, ra, Math.max(1, 2 * (1 - ua)), ua < 0.25 ? C[5] : ua < 0.6 ? C[4] : C[3], (v, g) => CY + Math.sin(g) * ra > -1 ? 0 : 0.85 - 0.85 * ua);
      }
      if (a > 0.2 && a < 0.9) {
        const r = rng(o.seed, 9, f), k = 1 - (a - 0.2) / 0.7;
        if (r.next() < 0.8) {
          const x0 = r.range(-14, 14), y0 = r.range(-34, -4), b = r.range(0, TAU), l = r.range(6, 13);
          crackle(p, zigzag(r, x0, y0, x0 + Math.cos(b) * l, y0 + Math.sin(b) * l, 0.4, 0.3), 0.85 * k + 0.1, C, 0.35);
        }
      }
      ps.draw(p, "front");
      hot.draw(p, "front");
      lights.draw(p);
    }
  };
}

// pixelfx/fx/arcane/magic-circle-cast.js
var magic_circle_cast_exports = {};
__export(magic_circle_cast_exports, {
  create: () => create12,
  meta: () => meta13
});

// pixelfx/fx/arcane/_lib.js
var BAYER2 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
var bayer = (x, y) => BAYER2[(Math.floor(y) & 3) << 2 | Math.floor(x) & 3];
function mote(p, x, y, vx, vy, c, size = 1, k = 1, glow = 0.4) {
  const sp = Math.hypot(vx, vy) || 1, ux = vx / sp, uy = vy / sp, len2 = Math.min(16, 0.5 + sp * 0.026) * size, a = k < 0.35 ? k / 0.35 : 1;
  if (len2 > 1.2) p.line(x - ux * len2, y - uy * len2, x - ux * len2 * 0.35, y - uy * len2 * 0.35, scale(c, 0.55), a);
  p.line(x - ux * len2 * 0.4, y - uy * len2 * 0.4, x, y, c, a);
  if (glow > 0) p.glow(x, y, 2.5 + size, c, glow * k);
}
function floorRing(p, cx, cy, r, sy, c, a = 1, keep2 = null) {
  if (r < 0.5) return;
  const fc = typeof c === "function", fa = typeof a === "function", ry = r * sy;
  p.shade(cx - r - 1, cy - ry - 1, cx + r + 1, cy + ry + 1, (x, y, o) => {
    const nx = (x - cx) / r, ny = (y - cy) / Math.max(0.3, ry), d = Math.hypot(nx, ny);
    if (d < 1e-6) return;
    const g = Math.hypot(nx / r, ny / Math.max(0.3, ry)) / d;
    if (Math.abs(d - 1) / g > 0.5) return;
    const ang = Math.atan2(ny, nx);
    if (keep2 && !keep2(ang)) return;
    o.c = fc ? c(ang) : c;
    o.a = fa ? a(ang) : a;
  });
}
var GLYPHS = [
  [".#.", "#.#", ".#.", ".#.", "#.#"],
  ["#.#", "#.#", ".#.", "#.#", "#.#"],
  ["##.", "#.#", "##.", "#..", "#.."],
  ["#..", "#.#", "###", "#.#", "..#"],
  [".##", "#..", ".#.", "..#", "##."],
  ["###", ".#.", "###", ".#.", ".#."],
  ["#.#", "###", "#.#", "..#", "..#"],
  [".#.", ".##", ".#.", "##.", ".#."]
];
function glyph(p, i, x, y, c, a = 1, under = 0) {
  const g = GLYPHS[(i % GLYPHS.length + GLYPHS.length) % GLYPHS.length], X = Math.round(x) - 1, Y = Math.round(y) - g.length + 1;
  if (under) p.sprite(g, {}, X, Y + 1, { tint: under, a });
  p.sprite(g, {}, X, Y, { tint: c, a });
}
function shades(A) {
  const s = new Uint8Array(A.w * A.h);
  for (let i = 0; i < s.length; i++) if (A.mask.data[i]) s[i] = A.pixels ? luma(A.pixels[i]) < 0.24 ? 1 : luma(A.pixels[i]) < 0.62 ? 2 : 3 : 2;
  return s;
}
function squeezed(p, A, sh, sx, body, edge, a = 1, dx = 0) {
  if (sx <= 0.02) return;
  const cx = A.x + A.w / 2, half = A.w / 2 + 1;
  for (let y = 0; y < A.h; y++)
    for (let x = Math.floor(cx - half * sx); x <= Math.ceil(cx + half * sx); x++) {
      const i = Math.round(cx + (x + 0.5 - cx) / sx - 0.5) - A.x, v = i < 0 || i >= A.w ? 0 : sh[y * A.w + i];
      if (v) p.dot(x + dx, A.y + y, v === 1 ? edge : body, a);
    }
}

// pixelfx/fx/arcane/magic-circle-cast.js
var R = 40;
var R2 = 35;
var RI = 24;
var RR2 = 30;
var SY4 = 0.3;
var TOP2 = 192;
var W2 = 11;
var NRUNE = 8;
var PEN = [0.04, 0.42];
var PEN2 = [0.1, 0.48];
var INNER = [0.3, 0.6];
var STAR = [0.52, 0.88];
var RUNES = [0.9, 1.3];
var FLASH = 1.52;
var BREAK2 = 2.42;
var GONE2 = 3.45;
var END = 3.9;
var meta13 = {
  name: "Magic circle cast",
  desc: "A circle draws itself on the floor, runes ignite one by one, it flashes, and a column of light fires up and breaks apart into glints.",
  tags: ["arcane", "magic", "circle", "rune", "cast", "column", "summon", "ground", "one-shot"],
  size: [200, 220],
  origin: [100, 192],
  duration: END,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: PAL.arcane, seed: 6 }
};
var wrap2 = (a) => (a % TAU + TAU) % TAU;
var fromFront = (g) => Math.abs(Math.atan2(Math.sin(g - Math.PI / 2), Math.cos(g - Math.PI / 2)));
var outerAt = (g, w) => w[0] + fromFront(g) / Math.PI * (w[1] - w[0]);
var innerAt = (g) => INNER[0] + wrap2(g + Math.PI / 2) / TAU * (INNER[1] - INNER[0]);
var runeAngle = (k) => -Math.PI / 2 + (k + 0.5) * TAU / NRUNE;
var runeLit = (k) => RUNES[0] + k * (RUNES[1] - RUNES[0]) / (NRUNE - 1);
var runeOut = (k) => BREAK2 + 0.2 + k * 0.08;
function level2(t) {
  if (t < RUNES[0]) return 0.55;
  if (t < FLASH) return 0.55 + 0.4 * smooth(RUNES[0], FLASH, t);
  if (t < FLASH + 0.07) return 1.2;
  if (t < BREAK2) return 0.92;
  return 0.92 * (1 - smooth(BREAK2, GONE2, t));
}
function create12(o) {
  const C = fit(o.palette, 8), S = o.seed, Rg = new Rng(S);
  const ps = new Particles({ rng: Rg, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] }), lights = new Lights();
  const COL = [WHITE, C[6], C[5], C[4], C[3]];
  const strands = Array.from({ length: 9 }, () => ({ o: Rg.range(-0.85, 0.85), w: Rg.range(0.04, 0.1), f: Rg.range(1, 3) }));
  const tri = (a0) => [0, 1, 2].map((k) => a0 + k * TAU / 3).map((a) => [Math.cos(a) * RI, Math.sin(a) * RI]);
  const A = tri(-Math.PI / 2), Bt = tri(Math.PI / 2), edges = [];
  for (let k = 0; k < 3; k++)
    for (const T of [A, Bt]) edges.push({ p0: T[k], p1: T[(k + 1) % 3], t0: STAR[0] + k * (STAR[1] - STAR[0]) / 3, dur: (STAR[1] - STAR[0]) / 3 });
  let t = 0, flashed = false, broke = false;
  const out = new Array(NRUNE).fill(false);
  const lineCol = (lvl, age) => age < 0.05 ? WHITE : age < 0.16 ? C[6] : lvl > 1 ? WHITE : lvl > 0.8 ? C[6] : lvl > 0.45 ? C[5] : lvl > 0.28 ? C[4] : C[3];
  const lineA = (lvl) => clamp(lvl / 0.3);
  function planeLine(p, p0, p1, t0, dur, lvl, far) {
    const s = clamp((t - t0) / dur);
    if (s <= 0) return;
    let u0 = 0, u1 = s;
    const v0 = p0[1], v1 = p1[1];
    if (v0 < 0 !== v1 < 0) {
      const uc = v0 / (v0 - v1);
      if (v0 < 0 === far) u1 = Math.min(u1, uc);
      else u0 = uc;
    } else if (v0 < 0 !== far) return;
    if (u1 <= u0) return;
    const P2 = (u) => [p0[0] + (p1[0] - p0[0]) * u, (v0 + (v1 - v0) * u) * SY4];
    const [xa, ya] = P2(u0), [xb, yb] = P2(u1);
    p.line(xa, ya, xb, yb, (q) => lineCol(lvl, t - (t0 + (u0 + (u1 - u0) * q) * dur)), lineA(lvl));
  }
  function circle2(p, far) {
    if (t >= GONE2) return;
    const lvl = level2(t), keep2 = far ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0, a = lineA(lvl);
    const ring2 = (r, when, chase2) => floorRing(p, 0, 0, r, SY4, (g) => chase2 && chase2(g) ? WHITE : lineCol(lvl, t - when(g)), (g) => t < when(g) ? 0 : a, keep2);
    const run = t > RUNES[0] && t < BREAK2 ? (t - RUNES[0]) * 5 + (t - RUNES[0]) ** 2 * 4 : null;
    const chase = run === null ? null : (g) => [0, Math.PI].some((o2) => Math.abs(Math.atan2(Math.sin(g - run - o2), Math.cos(g - run - o2))) < 0.22);
    ring2(R, (g) => outerAt(g, PEN), chase);
    ring2(R2, (g) => outerAt(g, PEN2));
    ring2(RI, innerAt);
    for (let j = 0; j < 32; j++) {
      const g = (j + 0.5) * TAU / 32;
      if (Math.sin(g) < 0 !== far) continue;
      const when = outerAt(g, PEN2) + 0.03;
      if (t < when) continue;
      p.line(Math.cos(g) * R2, Math.sin(g) * R2 * SY4, Math.cos(g) * R, Math.sin(g) * R * SY4, lineCol(lvl, t - when), a * (j % 2 ? 0.6 : 1));
    }
    for (const e of edges) planeLine(p, e.p0, e.p1, e.t0, e.dur, lvl, far);
  }
  function runes(p, far) {
    for (let k = 0; k < NRUNE; k++) {
      const g = runeAngle(k);
      if (Math.sin(g) < 0 !== far) continue;
      const x = Math.cos(g) * RR2, y0 = Math.sin(g) * RR2 * SY4, lit = t - runeLit(k), gone = clamp((t - runeOut(k)) / 0.25);
      if (t < innerAt(g) || gone >= 1) continue;
      if (lit < 0) {
        glyph(p, k, x, y0 - 1, C[3]);
        continue;
      }
      const rise = 3 * ease.outBack(clamp(lit / 0.2), 2.4), bob = lit > 0.2 ? Math.sin(t * 5 + k) * 0.5 : 0, y = y0 - 1 - rise + bob;
      const hot = lit < 0.07 || t > FLASH && t < FLASH + 0.07, lvl = level2(t);
      glyph(p, k, x, y, hot ? WHITE : lvl > 0.8 ? WHITE : C[6], 1 - gone, hot ? C[6] : C[4]);
      if (lit < 0.1) sparkle(p, x, y - 2, 4 * (1 - lit / 0.1) + 1, C[6], C[5], 0.5);
      p.glow(x, y - 2, 8, C[5], (0.3 + 0.3 * lvl) * (1 - gone));
      p.glow(x, y0, 6, C[4], 0.2 * (1 - gone));
    }
  }
  function column(p) {
    if (t < FLASH - 0.22 || t > BREAK2 + 0.6) return;
    if (t < FLASH) {
      const a = smooth(FLASH - 0.22, FLASH - 0.04, t), top2 = -(TOP2 - 10) * ease.outCubic(a);
      for (let y = -1; y >= top2; y--) p.dot(0, y, y > top2 + 6 ? C[6] : WHITE, a * (0.35 + 0.65 * (1 + y / TOP2)));
      p.glow(0, top2, 9, C[6], 0.5 * a);
      p.glow(0, -6, 24, C[5], 0.4 * a);
      return;
    }
    const u = t - FLASH, brk = clamp((t - BREAK2) / 0.45), top = -TOP2 * ease.outExpo(clamp(u / 0.09));
    const w = t < BREAK2 ? W2 * (1 + 0.38 * Math.exp(-u * 9)) : W2 * (1 - ease.outCubic(brk) * 0.85);
    const fade = 1 - smooth(BREAK2 + 0.25, BREAK2 + 0.55, t), white = u < 0.067;
    if (fade <= 0) return;
    for (let y = 3; y >= Math.ceil(top); y--) {
      const h = -y, ww = w * (1 + 0.5 * Math.exp(-Math.max(0, h) / 6)), pulse = fract(h * 0.022 - u * 2.6) < 0.07 ? 1 : 0;
      for (let x = Math.floor(-ww * 1.3); x <= Math.ceil(ww * 1.3); x++) {
        const q = Math.abs(x + 0.5) / ww;
        if (brk > 0 && noise2(x * 0.32, h * 0.11 - (t - BREAK2) * 6, S) * 0.5 + 0.5 < brk * 1.25 - 0.1) continue;
        let lv = q < 0.2 ? 0 : q < 0.42 ? 1 : q < 0.66 ? 2 : q < 0.88 ? 3 : 4;
        for (const s of strands) if (Math.abs((x + 0.5) / ww - s.o - 0.05 * Math.sin(t * s.f + s.o * 9)) < s.w) lv = Math.max(0, lv - 1);
        lv = white ? 0 : Math.max(0, lv - pulse);
        const a = (q < 0.88 ? 1 : (1.3 - q) / 0.42) * fade;
        if (a <= bayer(x, y) * (q < 0.66 ? 0.2 : 1)) continue;
        p.px(x, y, COL[lv]);
      }
      if ((h & 7) === 0 && h < TOP2 - ww * 2.4 - 8) p.glow(0, y, ww * 2.4 + 6, C[5], 0.3 * fade);
    }
    for (let i = 0; i < 6; i++) {
      const k = (t - (FLASH + 0.08 + i * 0.16)) / 0.8;
      if (k < 0 || k > 1) continue;
      const rx = w * 1.4 * (1 + k * 0.35), ry = rx * 0.3, yc = -3 - ease.outQuad(k) * 120, n = Math.ceil(rx * 7);
      for (let j = 0; j < n; j++) {
        const g = j / n * TAU;
        p.dot(Math.cos(g) * rx, yc + Math.sin(g) * ry, k < 0.3 ? WHITE : C[6], (1 - k) * fade * (Math.sin(g) < 0 ? 0.6 : 1));
      }
    }
    p.glow(0, -4, 34, C[6], 0.45 * fade);
    p.glow(0, -60, 70, C[4], 0.25 * fade);
  }
  function shock(p, far) {
    for (const [d, r0, r1, th, dur] of [[0, R * 0.6, R * 2, 6, 0.5], [0.08, R * 0.4, R * 1.4, 3, 0.4]]) {
      const k = (t - FLASH - d) / dur;
      if (k < 0 || k >= 1) continue;
      band(p, 0, 0, r0 + (r1 - r0) * ease.outCubic(k), SY4, Math.max(1, th * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) < 0 === far, k < 0.2);
    }
  }
  return {
    update(dt) {
      t += dt;
      if (t > PEN[0] && t < STAR[1] && Rg.chance(0.5)) {
        let x, y;
        if (t < PEN[1]) {
          const g = Math.PI / 2 + Rg.sign() * ((t - PEN[0]) / (PEN[1] - PEN[0])) * Math.PI;
          x = Math.cos(g) * R, y = Math.sin(g) * R * SY4;
        } else if (t < INNER[1]) {
          const g = -Math.PI / 2 + (t - INNER[0]) / (INNER[1] - INNER[0]) * TAU;
          x = Math.cos(g) * RI, y = Math.sin(g) * RI * SY4;
        } else {
          const e = Rg.pick(edges.filter((e2) => t >= e2.t0 && t < e2.t0 + e2.dur)) ?? edges[0], s = clamp((t - e.t0) / e.dur);
          x = e.p0[0] + (e.p1[0] - e.p0[0]) * s, y = (e.p0[1] + (e.p1[1] - e.p0[1]) * s) * SY4;
        }
        ps.spawn(P.EMBER, x, y - 1, Rg.range(-12, 12), Rg.range(-30, -8), Rg.range(0.25, 0.55), C[6], 1);
      }
      if (t > RUNES[1] - 0.1 && t < FLASH - 0.05 && Rg.chance(0.7)) {
        const g = Rg.range(0, TAU), D4 = Rg.range(R * 0.7, R * 1.1), T = Rg.range(0.16, 0.24), v = D4 * 3 / (Math.exp(3 * T) - 1);
        const x = Math.cos(g) * D4, y = Math.sin(g) * D4 * SY4 - 1, l = Math.hypot(x, y + 2) || 1;
        ps.spawn(P.STREAK, x, y, -x / l * v, (-2 - y) / l * v, T, Rg.chance(0.5) ? C[6] : C[5]);
      }
      if (!flashed && t >= FLASH) {
        flashed = true;
        lights.add(0, -56, 104, C[5], 0.9, 0.6);
        lights.add(0, -5, 36, WHITE, 0.8, 0.14);
        for (let i = 0; i < 36; i++) {
          const s = Rg.sign(), sp = Rg.range(80, 175);
          ps.spawn(P.SPARK, s * Rg.range(0, R * 0.5), -1, s * sp, -Rg.range(30, 180), Rg.range(0.25, 0.7));
        }
        for (let i = 0; i < 26; i++)
          ps.spawn(P.STAR, Rg.range(-R, R), -Rg.range(1, 6), Rg.range(-20, 20), -Rg.range(40, 130), Rg.range(0.5, 1.1), Rg.pick([WHITE, C[6], C[5]]), Rg.range(0.8, 2.3));
        for (let i = 0; i < 34; i++) {
          const s = Rg.sign();
          ps.spawn(P.STAR, s * Rg.range(0, 14), -Rg.range(1, 4), s * Rg.range(50, 140), -Rg.range(10, 90), Rg.range(0.4, 0.95), Rg.pick([WHITE, C[6], C[6], C[5]]), Rg.range(0.7, 2.2));
        }
      }
      if (t > RUNES[0] && t < BREAK2 + 0.2 && Rg.chance(0.12)) {
        const g = Rg.range(0, TAU), r = Rg.pick([R, R2, RI]);
        ps.spawn(P.STAR, Math.cos(g) * r, Math.sin(g) * r * SY4 - 0.5, 0, -Rg.range(2, 8), Rg.range(0.25, 0.45), Rg.pick([WHITE, C[6]]), Rg.range(0.8, 2));
      }
      if (t > FLASH && t < BREAK2) {
        if (Rg.chance(0.5)) ps.spawn(P.STAR, Rg.range(-1, 1) * W2 * 1.5, -Rg.range(0, 120), Rg.range(-10, 10), -Rg.range(30, 85), Rg.range(0.5, 1.1), Rg.pick([WHITE, C[6], C[5]]), Rg.range(0.7, 2));
        if (Rg.chance(0.35)) ps.spawn(P.MOTE, Rg.range(-1, 1) * W2 * 0.8, -Rg.range(0, 50), 0, -Rg.range(160, 300), Rg.range(0.2, 0.35), Rg.chance(0.5) ? WHITE : C[6], 0.8);
      }
      if (!broke && t >= BREAK2) {
        broke = true;
        for (let i = 0; i < 46; i++)
          ps.spawn(P.STAR, Rg.range(-1, 1) * W2 * 0.9, -Rg.range(2, TOP2 * 0.8), Rg.range(-12, 12), -Rg.range(8, 40), Rg.range(0.5, 1.15), Rg.pick([WHITE, WHITE, C[6], C[5]]), Rg.range(0.6, 2.4));
      }
      if (t > BREAK2 && t < BREAK2 + 0.4 && Rg.chance(0.8)) {
        ps.spawn(P.STAR, Rg.range(-1, 1) * W2 * 0.7, -Rg.range(2, TOP2 * 0.78), Rg.range(-8, 8), -Rg.range(10, 50), Rg.range(0.4, 0.9), Rg.pick([WHITE, C[6], C[5]]), Rg.range(0.6, 1.8));
        if (Rg.chance(0.4)) ps.spawn(P.MOTE, Rg.range(-1, 1) * W2 * 0.5, -Rg.range(2, TOP2 * 0.7), 0, -Rg.range(60, 140), Rg.range(0.2, 0.4), C[6], 0.7);
      }
      for (let k = 0; k < NRUNE; k++)
        if (!out[k] && t >= runeOut(k)) {
          out[k] = true;
          const g = runeAngle(k), x = Math.cos(g) * RR2, y = Math.sin(g) * RR2 * SY4 - 5;
          for (let i = 0; i < 4; i++) ps.spawn(P.STAR, x + Rg.range(-2, 2), y + Rg.range(-2, 2), Rg.range(-14, 14), -Rg.range(10, 40), Rg.range(0.3, 0.55), Rg.pick([WHITE, C[6]]), Rg.range(0.6, 1.6));
        }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const lvl = level2(t);
      if (t < GONE2) {
        const k = lvl * smooth(PEN[0], PEN[1] + 0.2, t);
        p.glow(0, 0, R * 1.3, C[4], 0.28 * k);
        for (const s of [-1, 1]) p.glow(s * R * 0.6, 1, R * 0.7, C[5], 0.12 * k);
      }
      shock(p, true);
      circle2(p, true);
      runes(p, true);
      column(p);
      ps.draw(p, "back");
    },
    draw(p) {
      shock(p, false);
      circle2(p, false);
      runes(p, false);
      const pen = (x, y) => {
        sparkle(p, x, y, 2, C[6], C[5], 0.5);
        p.glow(x, y, 7, C[6], 0.45);
      };
      if (t > PEN[0] && t < PEN[1]) for (const s of [-1, 1]) {
        const g = Math.PI / 2 + s * ((t - PEN[0]) / (PEN[1] - PEN[0])) * Math.PI;
        pen(Math.cos(g) * R, Math.sin(g) * R * SY4);
      }
      if (t > INNER[0] && t < INNER[1]) {
        const g = -Math.PI / 2 + (t - INNER[0]) / (INNER[1] - INNER[0]) * TAU;
        pen(Math.cos(g) * RI, Math.sin(g) * RI * SY4);
      }
      for (const e of edges)
        if (t > e.t0 && t < e.t0 + e.dur) {
          const s = (t - e.t0) / e.dur;
          pen(e.p0[0] + (e.p1[0] - e.p0[0]) * s, (e.p0[1] + (e.p1[1] - e.p0[1]) * s) * SY4);
        }
      if (t >= FLASH && t < FLASH + 0.24) {
        const a = (t - FLASH) / 0.24;
        flare(p, 0, -8, 34 * Math.pow(1 - a, 1.5), 1 - a, C);
        p.glow(0, -26, 56, WHITE, 0.5 * (1 - a));
      }
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
}

// pixelfx/fx/water/waterfall.js
var waterfall_exports = {};
__export(waterfall_exports, {
  draw: () => draw2,
  drawBack: () => drawBack,
  meta: () => meta14
});

// pixelfx/fx/water/_lib.js
var WATER = ["#0a1630", "#123063", "#1b5596", "#2a7fc4", "#45a9e3", "#86d3f5", "#cdf1ff", "#ffffff"];
var ROCK = ["#141219", "#221f2b", "#34303f", "#4a4558", "#655f74", "#8a8498"];
function bead(p, x, y, vx, vy, s, C, a = 1) {
  const sp = Math.hypot(vx, vy) || 1, ux = vx / sp, uy = vy / sp, tail = Math.min(5, sp * 0.011);
  if (tail >= 1) p.line(x - ux * (tail + 1), y - uy * (tail + 1), x - ux * 1.2, y - uy * 1.2, (u) => u < 0.45 ? C[3] : s > 1 ? C[5] : C[4], a);
  if (s >= 3) {
    p.circle(x, y, 1.75, C[4], a);
    p.circle(x - 0.25, y - 0.25, 1.15, C[6], a);
    p.dot(x - 0.7, y - 0.7, WHITE, a);
  } else if (s >= 2) {
    const X = Math.floor(x), Y = Math.floor(y);
    p.dot(X, Y, WHITE, a);
    p.dot(X + 1, Y, C[6], a);
    p.dot(X, Y + 1, C[5], a);
    p.dot(X + 1, Y + 1, C[4], a);
  } else p.dot(x, y, sp > 160 ? C[6] : C[5], a);
}
function ring(p, cx, cy, r, sy, k, C, { n = 2, gap: gap2 = 3, half = 0, hot = false, glint = 0, seed = 0, wob = 0 } = {}) {
  if (k <= 0.02 || r < 0.5) return;
  for (let j = 0; j < n; j++) {
    const rr = r - j * gap2;
    if (rr < 0.6) break;
    const kj = k * (1 - j * 0.42), m = Math.max(6, Math.ceil(rr * TAU * 1.3)), need = 1.15 - 2.3 * Math.min(1, kj * 1.25);
    for (let i = 0; i < m; i++) {
      const a = i / m * TAU, s = Math.sin(a), near = s > 0;
      if (half > 0 && !near || half < 0 && near) continue;
      if (noise(a * 4.7 + seed * 13.1 + j * 5.3, seed) * 0.65 + noise(a * 11.3 + seed * 7.7, seed + 3) * 0.35 < need) continue;
      const lit = kj * (near ? 1 : 0.7) * (0.88 - 0.12 * Math.cos(a));
      const c = hot && near && j === 0 ? WHITE : C[lit > 0.7 ? 6 : lit > 0.38 ? 5 : 4], ra = wob ? rr + wob * noise(a * 2.6 + seed * 1.9 + j, seed + 11) : rr;
      const x = cx + Math.cos(a) * ra, y = cy + s * ra * sy;
      p.dot(x, y, c);
      if (j === 0) p.light(x, y, C[4], 0.3 * lit);
    }
  }
  if (glint > 0 && half >= 0) {
    const x = cx + Math.cos(2.05) * r, y = cy + Math.sin(2.05) * r * sy;
    p.px(x, y, WHITE);
    p.glow(x, y, 3 + glint * 2, C[5], 0.35 * glint);
  }
}
function billow(p, x, y, r, C, a = 1) {
  if (r < 0.9) return p.dot(x, y, C[6], a);
  p.circle(x + r * 0.12, y + r * 0.2, r, C[4], a);
  p.circle(x, y, r * 0.84, C[6], a);
  if (r > 1.6) p.circle(x - r * 0.3, y - r * 0.32, r * 0.46, WHITE, a);
}
var rock3 = () => ROCK.map(hex);

// pixelfx/fx/water/waterfall.js
var meta14 = {
  name: "Waterfall",
  desc: "A river pours from a notch in a rock outcrop: a white curl, a deep sheet that splits into strands, churning foam, spray, drifting mist and rings on a dark pool.",
  tags: ["water", "waterfall", "cascade", "foam", "mist", "ambient", "loop"],
  size: [144, 136],
  origin: [72, 118],
  duration: 2,
  loop: true,
  fps: 30,
  bg: "ground",
  options: { palette: WATER, height: 92, width: 13, ledge: true, seed: 5 }
};
var D2 = meta14.duration;
var SY5 = 0.2;
var G = 760;
var POOL = [56, 11];
var halfW = (W3, d, H2) => W3 + 3.2 * Math.pow(clamp(d / H2), 1.6);
function sheet(p, C, ph, H2, W3, S) {
  for (let y = -H2 + 2; y <= -1; y++) {
    const d = y + 0.5 + H2, v = d / H2, s = Math.sqrt(d + 3), hw0 = halfW(W3, d, H2), split = smooth(0.56, 0.95, v), glass = 1 - smooth(4, 24, d);
    const wl = tileNoise(2, s * 1.4 - ph * 12, 0, 12, S + 2) * (0.4 + 1.8 * v), wr = tileNoise(11, s * 1.4 - ph * 12, 0, 12, S + 2) * (0.4 + 1.8 * v);
    const fan = split > 0 ? tileNoise(3, s * 0.8 - ph * 4, 0, 4, S + 61) * 1.6 : 0, sd = s * 1.5 - ph * 20, sb = s * 0.45 - ph * 6;
    for (let X = -W3 - 8; X <= W3 + 8; X++) {
      const x = X + 0.5, hw = hw0 + (x < 0 ? wl : wr), ax = Math.abs(x);
      if (ax > hw) continue;
      const e = ax / hw;
      let edge = false;
      if (split > 0) {
        const f = ((x / (1 + 0.22 * split) + fan + 64) / 5.4 % 1 + 1) % 1;
        if (f > 1 - 0.46 * split) continue;
        edge = f < 0.2;
      }
      const dash = tileNoise(X * 1.618 + 0.31, sd, 0, 20, S);
      if (rand(X, S + 60) < 0.48 && e < 0.86 && !edge) {
        p.blend(x, y + 0.5, dash > 0.45 ? C[4] : glass > 0.5 ? C[3] : C[2], dash > 0.45 ? 0.7 : 0.42 + 0.15 * v);
        continue;
      }
      const broad = tileNoise(Math.floor((x + 40) / 3) * 2.7, sb, 0, 6, S + 1);
      let b = -0.34 + 0.46 * v + 0.3 * broad - glass * 0.5 + 0.35 * smooth(0.7, 1, e) * (x < 0 ? 1 : 0.3) - (x > 0 ? 0.12 * e : 0) + (edge ? 0.3 : 0);
      if (dash > 0.2 - 0.22 * v) b += 0.36 + 0.7 * (dash - 0.2);
      if (b > -0.2) p.px(X, y, b > 0.62 ? WHITE : b > 0.34 ? C[6] : b > 0.08 ? C[5] : C[4]);
      else p.blend(x, y + 0.5, C[3], 0.8);
    }
  }
  cycle(ph * D2, D2, 16, S + 30, 0.4, (age, life, r) => {
    const side = r.sign(), d0 = r.range(14, H2 * 0.7), d = d0 + 50 * age + 260 * age * age, k = age / life;
    if (d > H2 - 6) return;
    const x = side * (halfW(W3, d, H2) + 1.5 + age * r.range(6, 16)), y = -H2 + d, len2 = 2 + 6 * k;
    p.line(x, y - len2, x, y, (u) => u > 0.7 ? C[6] : C[4], 1 - k * 0.5);
  });
}
var ROCKS = /* @__PURE__ */ new Map();
function rockMap(lumps, x0, y0, w, hgt, Lx, Ly, Lz, S) {
  const id = new Int8Array(w * hgt).fill(-1), lit = new Float32Array(w * hgt);
  for (let j = 0; j < hgt; j++)
    for (let i = 0; i < w; i++) {
      const x = x0 + i + 0.5, y = y0 + j + 0.5;
      let best = -1, z = -1e9, l = 0;
      lumps.forEach(([cx, cy, rx, ry], k) => {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, r2 = nx * nx + ny * ny;
        if (r2 >= 1) return;
        const nz = Math.sqrt(1 - r2), depth = nz * ry + (k === 5 ? -6 : k === 2 ? -3 : k > 2 ? -1 : 0);
        if (depth > z) z = depth, best = k, l = nx * Lx + ny * Ly + nz * Lz;
      });
      id[j * w + i] = best;
      lit[j * w + i] = l + 0.2 * tileNoise(x * 0.32, y * 0.32, 0, 0, S + 70);
    }
  return { id, lit };
}
function outcrop(p, C, ph, H2, W3, S) {
  const ST = rock3(), Lx = -0.55, Ly = -0.72, Lz = 0.42;
  const lumps = [[-W3 - 11, -H2 - 4, 13, 10], [W3 + 8, -H2 - 2, 9, 7.5], [0, -H2 + 3.5, W3 + 3, 4.2], [-W3 - 21, -H2 + 4, 7, 5.5], [W3 + 15, -H2 + 4.5, 5, 4], [-2, -H2 - 5, W3 + 7, 6.5]];
  const x0 = -W3 - 29, x1 = W3 + 21, y0 = -H2 - 15, y1 = -H2 + 10, w = x1 - x0 + 1, hgt = y1 - y0 + 1, key = `${W3}|${H2}|${S}`;
  let map = ROCKS.get(key);
  if (!map) ROCKS.set(key, map = rockMap(lumps, x0, y0, w, hgt, Lx, Ly, Lz, S));
  const { id, lit } = map;
  p.each(-W3 - 26, -H2, W3 + 18, -H2 + 20, (x, y, sx, sy) => {
    const k = 1 - Math.hypot((x + 4) / (W3 + 22), (y + H2) / 20);
    if (k > 0) p.blendPx(sx, sy, ST[0], 0.4 * Math.min(1, k * 3));
  });
  const at2 = (i, j) => i < 0 || j < 0 || i >= w || j >= hgt ? -1 : id[j * w + i];
  for (let j = 0; j < hgt; j++)
    for (let i = 0; i < w; i++) {
      const k = id[j * w + i], x = x0 + i, y = y0 + j;
      if ((k === 2 || k === 5 || k < 0) && y >= -H2 - 5 && y < -H2 + 1 && Math.abs(x + 0.5) < W3 + 1.5) continue;
      if (k < 0) {
        if (at2(i - 1, j) >= 0 || at2(i + 1, j) >= 0 || at2(i, j - 1) >= 0 || at2(i, j + 1) >= 0) p.px(x, y, ST[0]);
        continue;
      }
      const r = at2(i + 1, j), b = at2(i, j + 1);
      if (r >= 0 && r !== k && r < k || b >= 0 && b !== k) {
        p.px(x, y, ST[1]);
        continue;
      }
      const l = lit[j * w + i], wet = Math.abs(x + 0.5) < W3 + 6 && y > -H2 - 9;
      let c = l > 0.9 ? ST[5] : l > 0.64 ? ST[4] : l > 0.3 ? ST[3] : l > -0.05 ? ST[2] : ST[1];
      if (k === 5) c = l > 0.7 ? ST[3] : l > 0.2 ? ST[2] : ST[1];
      if (at2(i, j - 1) < 0 && l > 0.25) c = ST[5];
      if (wet) {
        c = l > 0.9 ? ST[4] : l > 0.64 ? ST[3] : l > 0.3 ? ST[2] : ST[1];
        if (l > 0.3 && tileNoise(x * 0.9, y * 0.6 - ph * 8, 0, 8, S + 71) > 0.42) c = l > 0.6 ? C[6] : C[4];
      }
      p.px(x, y, c);
    }
  for (let q = 0; q < 3; q++) {
    const L = lumps[q % 2], cx = Math.floor(L[0] + (q === 2 ? -0.5 : 0.15) * L[2]), cy = Math.floor(L[1] + L[3] * (q === 2 ? 0.1 : -0.25));
    const len2 = 3 + Math.floor(rand(q, S + 74) * 4), dx = rand(q, S + 75) < 0.5 ? 1 : -1;
    for (let n = 0; n <= len2; n++) {
      const x = cx + Math.round(n * 0.6) * dx, y = cy + n, i = x - x0, j = y - y0;
      if (at2(i, j) < 0 || at2(i, j) > 1 || at2(i, j + 1) < 0) break;
      p.px(x, y, n === len2 ? ST[1] : ST[0]);
      if (n === 0) p.px(x - dx, y - 1, ST[4]);
    }
  }
  for (const sx of [-W3 - 3, W3 + 3]) {
    for (let y = -H2 - 2; y < -H2 + 7; y++) {
      const g = ((y * 0.35 - ph * 6) % 1 + 1) % 1, i = Math.floor(sx) - x0, j = Math.floor(y) - y0;
      if (at2(i, j) >= 0) p.px(sx, y, g < 0.3 ? C[6] : C[3]);
    }
  }
}
function river(p, C, ph, H2, W3, S) {
  const top = -H2 - 6;
  p.shade(-W3 - 3, top, W3 + 3, -H2, (x, y, out) => {
    const back = top + 1.5 + tileNoise(x * 0.3, 4, 0, 0, S + 62) * 1.5, v = (y - back) / (-H2 - back), hw = W3 + 2 - (1 - v) * 3;
    if (y < back || Math.abs(x) > hw) return;
    const n = tileNoise(x * 0.32, (y - top) * 0.7 - ph * 8, 0, 8, S + 3);
    out.c = n > 0.66 ? C[6] : n > 0.4 ? C[5] : v < 0.5 ? C[3] : C[4];
  });
}
function curl(p, C, ph, H2, W3, S) {
  for (let x = -W3; x <= W3; x++) {
    const g = tileNoise(x * 0.45, ph * 4, 0, 4, S + 4);
    p.px(x, -H2 - 1, C[4]);
    p.px(x, -H2, WHITE);
    p.px(x, -H2 + 1, g > 0.2 ? C[6] : C[5]);
  }
  p.glowLine(-W3, -H2, W3, -H2, 6, C[6], 0.18);
  p.glow(0, -H2, 34, C[5], 0.2);
  cycle(ph * D2, D2, 4, S + 5, 0.36, (age, life, r) => {
    const k = Math.sin(Math.PI * age / life), x = r.range(-W3, W3);
    if (k > 0.5) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(x + dx, -H2 + dy, C[6]);
    p.glow(x, -H2, 6, C[5], 0.4 * k);
  });
}
function pool(p, C, ph, W3, S) {
  const [RX3, RY] = POOL, cy = 2;
  const T = ph * TAU, cols = [];
  for (let X = -RX3; X < RX3; X++) {
    const x = X + 0.5;
    cols.push([Math.sin(x * 0.11 - T * 2), Math.sin(T + x * 0.05) * 1.4 + x * 0.13]);
  }
  for (let Y = Math.floor(cy - RY); Y < cy + RY; Y++) {
    const y = Y + 0.5, dy = (y - cy) / RY, sy = Math.sin(y * 0.5 + T);
    for (let X = -RX3; X < RX3; X++) {
      const x = X + 0.5, dx = x / RX3, d = dx * dx + dy * dy;
      if (d > 1) continue;
      p.blend(x, y, d < 0.12 ? C[2] : C[1], 0.62 * Math.min(1, (1 - d) * 4));
      const [cx1, cx2] = cols[X + RX3], u = x * 0.2 + 1.8 * sy, w = y * 0.55 + 1.8 * cx1;
      const f = (Math.max(0, 1 - Math.abs(Math.sin(u) + Math.sin(w)) * 2.6) + 0.6 * Math.max(0, 1 - Math.abs(Math.sin(cx2 + y * 0.3)) * 3)) * (1 - d);
      if (f > 0.5) p.light(x, y, C[5], 0.18 * f);
    }
  }
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (1.12 + 0.76 * ((i + 0.5) / 7)), x = Math.cos(a) * RX3 * 0.96, y = cy + Math.sin(a) * RY * 0.96, g = Math.sin(ph * TAU * 2 + i * 2.4);
    if (g > 0.2) p.px(x, y, g > 0.8 ? C[6] : C[4]);
  }
  p.shade(-W3 - 3, 3, W3 + 3, 10, (x, y, out) => {
    const n = tileNoise(x * 0.9, (y - 3) * 0.35 + ph * 6, 0, 6, S + 6), k = 1 - (y - 3) / 7;
    if (Math.abs(x) > W3 + 2 - (y - 3) * 0.4 || n < 0.25 + (1 - k) * 0.4) return;
    out.c = n > 0.6 && k > 0.6 ? C[6] : C[5];
  });
}
function foam(p, C, t, ph, W3, S) {
  const R4 = W3 + 10;
  p.shade(-R4, -13, R4, 3, (x, y, out) => {
    const ax = Math.abs(x), lump = tileNoise(x * 0.22, ph * 6, 0, 6, S + 7) * 3 + tileNoise(x * 0.55 + 9, ph * 12, 0, 12, S + 8) * 1.5;
    const top = -8 + lump + Math.pow(ax / R4, 2) * 7;
    if (ax > R4 - Math.max(0, -y - 1) * 0.6 || y < top) return;
    const n = tileNoise(x * 0.5, (y - top) * 0.5 - ph * 10, 0, 10, S + 9), boil = tileNoise(x * 0.42 + 3, y * 0.42 - ph * 8, 0, 8, S + 12), u = y - top;
    if (y > 1) out.c = n > 0 ? C[5] : C[4];
    else if (u < 1.2) out.c = WHITE;
    else if (boil < -0.3) out.c = u > 4 ? C[4] : C[5];
    else if (boil < -0.05) out.c = C[6];
    else out.c = n > -0.2 ? WHITE : C[6];
  });
  cycle(t, D2, 30, S + 10, 0.7, (age, life, r) => {
    const k = age / life, side = r.sign(), x0 = r.range(-W3, W3) * 0.9, sp = r.range(2, 8), up = r.range(2, 8);
    const x = x0 + side * ease.outCubic(k) * sp, y = -r.range(2, 5) - ease.outCubic(k) * up, rad = r.range(1.4, 3) * Math.pow(Math.sin(Math.PI * k), 0.7);
    if (rad > 0.6) billow(p, x, y, rad, C);
  });
  cycle(t, D2, 18, S + 11, 1, (age, life, r) => {
    const side = r.sign(), x0 = side * r.range(2, W3 + 4), vx = side * r.range(12, 60), vy = -r.range(70, 150), z = r.range(-3, 9), s = r.next() < 0.3 ? 2 : 1;
    const land = z * SY5, tl = (-vy + Math.sqrt(vy * vy + 2 * G * (land + 5))) / G;
    if (age < tl) bead(p, x0 + vx * age, -5 + vy * age + 0.5 * G * age * age, vx, vy + G * age, s, C);
    else if (age < tl + 0.35) ring(p, x0 + vx * tl, land, 1 + (age - tl) * 12, SY5, 1 - (age - tl) / 0.35, C, { n: 1 });
  });
}
function mist(p, C, t, S, n, seed) {
  cycle(t, D2, n, S + seed, (g) => g.range(1.8, 2.8), (age, life, r) => {
    const k = age / life, side = r.sign(), drift2 = ease.outCubic(k);
    const x = side * (r.range(3, 12) + drift2 * r.range(24, 48)), y = -r.range(2, 7) - k * r.range(3, 12);
    const rad = r.range(4, 6) + k * r.range(5, 9), a = r.range(0.2, 0.3) * Math.min(1, k / 0.12) * Math.pow(1 - k, 1.7);
    p.disc(x, y, rad, C[6], (d) => a * (1 - d * d));
    if (a > 0.05) p.glow(x, y, rad * 1.2, C[4], 0.35 * a);
  });
}
function drawBack(p, t, o) {
  const C = fit(o.palette, 8), ph = t / D2, W3 = o.width;
  pool(p, C, ph, W3, o.seed);
  for (let i = 0; i < 3; i++) {
    const f = (ph + i / 3) % 1;
    ring(p, 0, 1, W3 + 6 + f * 38, SY5, 0.95 * Math.pow(1 - f, 1.5), C, { n: 1, half: -1, seed: i + 1 });
  }
  mist(p, C, t, o.seed, 7, 20);
}
function draw2(p, t, o) {
  const C = fit(o.palette, 8), ph = t / D2, H2 = o.height, W3 = o.width, S = o.seed, T = ph * TAU;
  for (let i = 0; i < 3; i++) {
    const f = (ph + i / 3) % 1;
    ring(p, 0, 1, W3 + 6 + f * 38, SY5, 0.95 * Math.pow(1 - f, 1.5), C, { n: 1, half: 1, seed: i + 1, glint: f < 0.4 ? 1 - f * 2.5 : 0 });
  }
  river(p, C, ph, H2, W3, S);
  if (o.ledge) outcrop(p, C, ph, H2, W3, S);
  sheet(p, C, ph, H2, W3, S);
  curl(p, C, ph, H2, W3, S);
  foam(p, C, t, ph, W3, S);
  mist(p, C, t, S, 5, 21);
  cycle(t, D2, 12, S + 50, (g) => g.range(0.2, 0.4), (age, life, r) => {
    const k = Math.sin(Math.PI * age / life), low = r.next() < 0.45, d = low ? H2 - r.range(4, 16) : r.range(12, H2 - 16);
    const x = low ? r.range(-W3 - 10, W3 + 10) : r.range(-0.8, 0.8) * halfW(W3, d, H2), y = -H2 + d - age / life * (low ? 6 : -10);
    p.px(x, y, WHITE);
    if (k > 0.55) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(x + dx, y + dy, C[6]);
    if (k > 0.85 && r.next() < 0.5) for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) p.px(x + dx, y + dy, C[5]);
    p.glow(x, y, 5, C[5], 0.35 * k);
  });
  cycle(t, D2, 34, S + 51, (g) => g.range(0.9, 1.6), (age, life, r) => {
    const k = age / life, side = r.sign(), x = side * (r.range(0, W3 + 6) + k * r.range(6, 22)) + Math.sin(age * 5 + r.range(0, TAU)) * 1.2, y = -r.range(3, 10) - k * r.range(10, 34);
    if (k > 0.7 && r.next() < (k - 0.7) * 3.3) return;
    p.px(x, y, k < 0.4 && r.next() < 0.5 ? WHITE : C[6]);
  });
  p.glowLine(0, -H2 + 6, 0, -8, 26, C[4], 0.12);
  p.glow(0, -5, 40, C[5], 0.32 + 0.05 * Math.sin(T * 2));
  p.glow(0, 4, 50, C[3], 0.14);
}

// pixelfx/fx/holy/holy-pillar.js
var holy_pillar_exports = {};
__export(holy_pillar_exports, {
  create: () => create13,
  meta: () => meta15
});

// pixelfx/fx/holy/_lib.js
var GOLD = ["#3b1d2a", "#7a3a2c", "#c4652e", "#f0a040", "#ffd25e", "#fff0a0", "#fffbe0", "#ffffff"];
var GREEN = ["#0e2a24", "#14472f", "#1d6e3a", "#2f9a45", "#5cc654", "#a0e46c", "#dcffb4", "#ffffff"];
function oval(p, cx, cy, rx, ry, c, a = 1, keep2 = null) {
  if (rx < 0.5) return;
  const n = Math.ceil(Math.max(rx, ry) * TAU * 1.5) + 6, fc = typeof c === "function", fa = typeof a === "function";
  for (let j = 0; j < n; j++) {
    const g = j / n * TAU;
    if (keep2 && !keep2(g)) continue;
    p.dot(cx + Math.cos(g) * rx, cy + Math.sin(g) * ry, fc ? c(g) : c, fa ? a(g) : a);
  }
}
function feather(p, x, y, ang, len2, wid, R4, a = 1, side = 1, hot = 0, quill = 0.02) {
  if (len2 < 1.5 || a <= 0.02) return;
  const n = R4.length, ca = Math.cos(ang), sa = Math.sin(ang), x1 = x + ca * len2, y1 = y + sa * len2, pad = wid + 1.2, h = hot > 0.5;
  const edge = h ? R4[n - 3] : R4[n - 5], lead = h ? WHITE : R4[n - 2], B2 = h ? [WHITE, WHITE, R4[n - 2]] : [R4[n - 2], R4[n - 3], R4[n - 4]];
  p.each(Math.min(x, x1) - pad, Math.min(y, y1) - pad, Math.max(x, x1) + pad, Math.max(y, y1) + pad, (px, py, sx, sy) => {
    const dx = px - x, dy = py - y, u = (dx * ca + dy * sa) / len2;
    if (u < 0 || u > 1.05) return;
    const v = (-dx * sa + dy * ca) * side, av = Math.abs(v);
    const w = wid * Math.sqrt(clamp((u - quill) / 0.22)) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (u - 0.55) / 0.47), 2)));
    const lim = v < 0 ? w * 0.42 : w, fade = u < 0.72 ? 1 : 1 - (u - 0.72) * 1.6;
    if (av < 0.5 && u < 0.9) return p.put(sx, sy, u < 0.5 ? WHITE : B2[0], a);
    if (av > lim + 0.05 || w < 0.5) return;
    if (lim - av < 1) return v > 0 ? p.put(sx, sy, u > 0.85 ? B2[2] : edge, a * fade) : p.put(sx, sy, lead, a);
    if (u < 0.72) return p.put(sx, sy, u < 0.38 ? B2[0] : B2[1], a);
    p.blendPx(sx, sy, B2[2], a * fade);
  });
}
var Feathers = class {
  constructor(rng2, floor = 0) {
    this.R = rng2;
    this.floor = floor;
    this.list = [];
  }
  add(f) {
    const R4 = this.R;
    this.list.push({ vx: 0, vy: 0, a: 0, len: 7, wid: 2, delay: 0, back: false, side: R4.sign(), ph: R4.range(0, TAU), w: R4.range(3.2, 4.6), amp: R4.range(6, 11), sink: R4.range(14, 24), va: R4.range(-9, 9), tilt: R4.range(-0.35, 0.35), ...f, max: f.life, age: 0, landed: false });
  }
  get count() {
    return this.list.length;
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const f = this.list[i];
      if (f.delay > 0) {
        f.delay -= dt;
        continue;
      }
      if ((f.life -= dt) <= 0) {
        this.list.splice(i, 1);
        continue;
      }
      f.age += dt;
      if (f.landed) {
        f.a += (Math.round(f.a / Math.PI) * Math.PI - f.a) * Math.min(1, dt * 10);
        continue;
      }
      f.vx -= f.vx * 3.4 * dt;
      f.vy -= f.vy * 3.4 * dt;
      const s = smooth(0.1, 0.6, f.age), ph = f.age * f.w + f.ph, c = Math.cos(ph);
      f.x += (f.vx + Math.sin(ph) * f.amp * s * 0.9) * dt;
      f.y += (f.vy + f.sink * s * (c * c * 1.5 - 0.2)) * dt;
      const rest = Math.round(f.a / Math.PI) * Math.PI + f.tilt + Math.sin(ph) * 0.6;
      f.a += f.va * dt * (1 - s) + (rest - f.a) * Math.min(1, dt * 5 * s);
      if (f.y >= this.floor - 0.5) {
        f.y = this.floor - 0.5;
        f.landed = true;
        f.life = Math.min(f.life, 0.6);
      }
    }
  }
  draw(p, R4, layer) {
    for (const f of this.list) {
      if (f.delay > 0 || layer && (f.back ? "back" : "front") !== layer) continue;
      const k = f.life / f.max, a = Math.min(1, f.life / 0.45, f.age / 0.06), ca = Math.cos(f.a), sa = Math.sin(f.a);
      feather(p, f.x - ca * f.len / 2, f.y - sa * f.len / 2, f.a, f.len, f.wid, R4, a, f.side, f.age < 0.06 ? 1 : 0, 0.2);
      p.glow(f.x, f.y, 4 + f.len * 0.5, R4[R4.length - 3], 0.22 * a * (0.4 + 0.6 * k));
    }
  }
};
function plus(p, x, y, L, th, R4, a = 1, glint = false) {
  const n = R4.length, X = Math.round(x), Y = Math.round(y), w = th > 1 ? 1 : 0;
  const ins = (i, j) => Math.abs(i) <= w && Math.abs(j) <= L || Math.abs(j) <= w && Math.abs(i) <= L;
  for (let j = -L - 1; j <= L + 1; j++)
    for (let i = -L - 1; i <= L + 1; i++) {
      if (!ins(i, j)) {
        if (w && (ins(i - 1, j) || ins(i + 1, j) || ins(i, j - 1) || ins(i, j + 1))) p.dot(X + i, Y + j, R4[Math.max(0, n - 6)], a * 0.9);
        continue;
      }
      let c;
      if (!w) c = i === 0 && j === 0 ? WHITE : Math.abs(i) + Math.abs(j) >= L ? R4[n - 3] : R4[n - 2];
      else if (i === 0 && j === 0) c = WHITE;
      else if (i === 0 || j === 0) c = Math.abs(i) + Math.abs(j) < L ? R4[n - 2] : R4[n - 3];
      else c = i < 0 || j < 0 ? R4[n - 3] : R4[n - 5];
      if (glint && (i === 0 && j === -L || i === -L && j === 0)) c = WHITE;
      p.dot(X + i, Y + j, c, a);
    }
}

// pixelfx/fx/holy/holy-pillar.js
var meta15 = {
  name: "Holy pillar",
  desc: "Light breaks through from above: a sun opens at the top and a fan of shafts converges on the mark, pulsing, while a sigil burns on the floor; then the fan folds shut.",
  tags: ["holy", "pillar", "light", "rays", "aoe", "sigil", "ground", "one-shot"],
  size: [192, 232],
  origin: [96, 204],
  duration: 3.5,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: GOLD, shafts: 7, seed: 3 }
};
var TOP3 = -204;
var PY = -1;
var SUN = TOP3 + 38;
var SY6 = 0.24;
var RX2 = 26;
var OPEN = 0.3;
var HIT2 = 0.66;
var FOLD = 2.05;
var SHUT = 2.45;
var LIFT = 2.75;
var frac = (x) => x - Math.floor(x);
function create13(o) {
  const C = fit(o.palette, 8), N4 = Math.max(3, o.shafts | 0), R4 = new Rng(o.seed), mid = (N4 - 1) / 2;
  const WING = [C[2], C[3], C[4], C[5], C[6], WHITE];
  const ps = new Particles({ rng: R4, ground: () => 0, sparks: [WHITE, C[6], C[5], C[3]] });
  const lights = new Lights(), feathers = new Feathers(R4, 0);
  const shafts = Array.from({ length: N4 }, (_, i) => {
    const off = i - mid, far = Math.abs(off) / mid;
    return { th: off * (0.4 / mid) + R4.range(-0.02, 0.02), spread: R4.range(0.05, 0.085) * (1 - far * 0.25), b: (1 - far * 0.35) * R4.range(0.8, 1), ph: R4.range(0, 1), far };
  });
  const motes2 = Array.from({ length: 72 }, () => ({ x: R4.range(-80, 80), y: R4.range(0, 1), v: R4.range(7, 18), amp: R4.range(0.5, 2.5), f: R4.range(0.6, 1.5), ph: R4.range(0, TAU) }));
  for (let i = 0; i < 6; i++)
    feathers.add({ x: R4.range(-46, 46), y: R4.range(-150, -100), vx: R4.range(-8, 8), vy: R4.range(0, 8), a: R4.range(-0.4, 0.4), len: R4.range(7, 9), wid: R4.range(1.9, 2.3), life: R4.range(1.4, 1.7), sink: R4.range(26, 36), back: i % 3 === 0, delay: HIT2 + 0.1 + i * 0.16 + R4.range(0, 0.08) });
  const DMAX = PY - TOP3, row = new Float32Array(192), core = new Uint8Array(192);
  let t = 0, hit = false, shut = false, glinted = false;
  const angle = (s, tt) => {
    const st = s.far * 0.1, open = ease.outBack(seg(tt, OPEN + st, OPEN + st + 0.42), 1.5), fold = ease.inOutCubic(seg(tt, FOLD - s.far * 0.1, SHUT));
    return s.th * open * (1 - fold);
  };
  const frontD = (s, tt) => DMAX * (1 - ease.inQuad(seg(tt, OPEN + s.far * 0.06, HIT2 + s.far * 0.06)));
  const liftD = (tt) => DMAX * ease.inQuad(seg(tt, SHUT + 0.05, LIFT));
  const fade = (tt) => smooth(OPEN, OPEN + 0.1, tt) * (1 - smooth(LIFT - 0.05, LIFT + 0.05, tt));
  const width2 = (s, d, tt) => (1.4 + d * s.spread) * lerp(1, 0.25, smooth(SHUT, LIFT, tt));
  const pulse = (s, d, tt) => {
    if (tt < HIT2 || tt > SHUT) return 1;
    const D4 = DMAX * (1 - frac((tt - HIT2) / 0.6 + s.ph));
    return 1 + 0.9 * Math.exp(-(((d - D4) / 12) ** 2));
  };
  const lightAt = (x, y) => {
    const dy = PY - y;
    if (dy <= 0) return 0;
    let I = 0;
    for (const s of shafts) {
      const a = angle(s, t), d = dy / Math.cos(a), xc = Math.tan(a) * dy, hw = width2(s, d, t) / 2 / Math.cos(a);
      if (d < liftD(t) || d < frontD(s, t)) continue;
      const v = (x - xc) / hw;
      if (Math.abs(v) < 1) I += (1 - v * v) * s.b;
    }
    return I * fade(t);
  };
  function fan(p) {
    const k = fade(t);
    if (k <= 0) return;
    const lift = liftD(t);
    for (let y = Math.ceil(TOP3); y < PY; y++) {
      const dy = PY - (y + 0.5);
      row.fill(0);
      core.fill(0);
      let any = false;
      for (const s of shafts) {
        const a = angle(s, t), ca = Math.cos(a), d = dy / ca;
        if (d < lift || d < frontD(s, t) - 6) continue;
        const xc = Math.tan(a) * dy, hw = width2(s, d, t) / 2 / ca, soft2 = smooth(frontD(s, t) - 6, frontD(s, t) + 4, d) * smooth(lift, lift + 6, d);
        const I0 = s.b * pulse(s, d, t) * soft2 * k;
        for (let x = Math.floor(xc - hw); x <= Math.ceil(xc + hw); x++) {
          const v = (x + 0.5 - xc) / hw, i = x + 96;
          if (i < 0 || i >= 192 || Math.abs(v) >= 1) continue;
          row[i] += I0 * Math.pow(1 - v * v, 1.3);
          any = true;
        }
        const ci = Math.round(xc - 0.5) + 96;
        if (ci >= 0 && ci < 192) core[ci] = Math.max(core[ci], Math.min(255, I0 * 200));
      }
      if (!any) continue;
      for (let i = 0; i < 192; i++) {
        const I = row[i];
        if (I < 0.02) continue;
        const x = i - 96;
        p.blend(x, y, C[6], Math.min(0.6, I * 0.38));
        p.light(x, y, C[4], Math.min(0.9, I * 0.32));
        if (core[i]) p.dot(x, y, core[i] > 150 ? WHITE : C[6], Math.min(1, core[i] / 180));
      }
    }
    if (t > HIT2 - 0.05) p.glow(0, PY - 3, 20, C[5], 0.5 * k);
  }
  function sun(p) {
    const r = 15 * ease.outBack(seg(t, 0.02, 0.45), 1.8) * (1 - ease.inBack(seg(t, SHUT, LIFT + 0.1), 1.5));
    if (r > 0.5) {
      const spin = t * 0.6;
      p.glow(0, SUN, Math.min(32, r * 3), C[4], 0.5);
      p.glow(0, SUN, r * 1.4, WHITE, 0.35);
      p.circle(0, SUN, r * 0.45, WHITE);
      oval(p, 0, SUN, r * 0.62, r * 0.62, C[6], 1);
      oval(p, 0, SUN, r, r, (g) => Math.sin(g * 6 + spin * 4) > 0.5 ? WHITE : C[5], 1);
      for (let j = 0; j < 16; j++) {
        const g = spin + j * TAU / 16, l = j % 2 ? 3 : 6;
        p.line(Math.cos(g) * (r + 2), SUN + Math.sin(g) * (r + 2), Math.cos(g) * (r + 2 + l), SUN + Math.sin(g) * (r + 2 + l), (u) => u < 0.4 ? C[6] : C[4], (u) => 1.1 - u);
      }
    }
    if (t > LIFT && t < LIFT + 0.3) sparkle(p, 0, SUN, 10 * (1 - (t - LIFT) / 0.3), WHITE, C[5], 0.6);
  }
  function sigil2(p, back) {
    if (t < HIT2) return;
    const u = seg(t, HIT2, HIT2 + 0.2), heat2 = 1 - smooth(SHUT, SHUT + 0.8, t), out = 1 - smooth(SHUT + 0.4, SHUT + 1, t);
    if (out <= 0) return;
    const keep2 = back ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0;
    const burnt = (g) => Math.abs(((g - Math.PI / 2 + Math.PI) % TAU + TAU) % TAU - Math.PI) <= u * Math.PI + 0.01;
    const col = (g, hot) => {
      if (!burnt(g)) return 0;
      const flick = rand(Math.round(g * 40), Math.floor(t * 20)) < 0.18;
      return t < HIT2 + 0.08 || flick && heat2 > 0.4 ? WHITE : heat2 > 0.6 ? hot ? C[6] : C[5] : heat2 > 0.3 ? C[4] : heat2 > 0.1 ? C[3] : C[2];
    };
    oval(p, 0, 0, RX2, RX2 * SY6, (g) => col(g, true), out, (g) => keep2(g) && burnt(g));
    oval(p, 0, 0, RX2 * 0.72, RX2 * 0.72 * SY6, (g) => col(g, false), out, (g) => keep2(g) && burnt(g));
    for (let j = 0; j < 12; j++) {
      const g = t * 0.35 + j * TAU / 12;
      if (!keep2(g) || !burnt(g)) continue;
      const c = col(g, j % 2 === 0), r0 = RX2 * 0.78, r1 = RX2 * (j % 3 === 0 ? 0.95 : 0.88);
      if (c) p.line(Math.cos(g) * r0, Math.sin(g) * r0 * SY6, Math.cos(g) * r1, Math.sin(g) * r1 * SY6, c, out);
    }
    if (!back) {
      for (let i = -2; i <= 2; i++) p.glow(i * RX2 * 0.45, -2, 16, C[4], (0.34 - Math.abs(i) * 0.05) * out * (0.5 + 0.5 * heat2));
      p.glow(0, -1, 10, WHITE, 0.3 * heat2 * out);
    }
  }
  return {
    update(dt) {
      t += dt;
      if (t < OPEN + 0.1 && R4.chance(0.5)) {
        const a = R4.range(0, TAU), D4 = R4.range(22, 34), x = Math.cos(a) * D4, y = SUN + Math.sin(a) * D4, T = R4.range(0.18, 0.28), v = (D4 - 10) * 3 / (Math.exp(3 * T) - 1);
        ps.spawn(P.STREAK, x, y, -x / D4 * v, (SUN - y) / D4 * v, T, R4.chance(0.5) ? C[6] : C[5]);
      }
      if (!hit && t >= HIT2) {
        hit = true;
        lights.add(0, -30, 64, C[5], 0.85, 0.5);
        lights.add(0, -6, 30, WHITE, 0.8, 0.12);
        for (let i = 0; i < 26; i++) {
          const a = -Math.PI / 2 + R4.range(-1.2, 1.2), sp = R4.range(70, 190);
          ps.spawn(P.SPARK, R4.range(-3, 3), -2, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.25, 0.6));
        }
      }
      if (t > HIT2 && t < SHUT + 0.1 && R4.chance(0.35)) {
        const g = R4.range(0, TAU), r = RX2 * (R4.chance(0.5) ? 1 : 0.72);
        ps.spawn(P.EMBER, Math.cos(g) * r, Math.sin(g) * r * SY6 - 1, R4.range(-6, 6), -R4.range(12, 30), R4.range(0.5, 0.8), C[5], 1, 0, Math.sin(g) < 0 ? 4 : 0);
      }
      if (t > HIT2 && t < FOLD && R4.chance(0.05)) ps.spawn(P.STAR, R4.range(-1, 1) * 40, -R4.range(20, 160), 0, R4.range(2, 8), R4.range(0.3, 0.6), R4.chance(0.5) ? WHITE : C[6], R4.range(0.8, 1.8));
      if (!shut && t >= SHUT) {
        shut = true;
        lights.add(0, -60, 70, C[5], 0.7, 0.35);
        for (let i = 0; i < 12; i++) ps.spawn(P.STAR, R4.range(-4, 4), -R4.range(10, 170), R4.range(-25, 25), R4.range(-10, 10), R4.range(0.4, 0.8), R4.chance(0.5) ? WHITE : C[6], R4.range(0.8, 2));
      }
      if (!glinted && t >= LIFT) {
        glinted = true;
        lights.add(0, SUN, 40, WHITE, 0.6, 0.2);
      }
      ps.update(dt);
      feathers.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      fan(p);
      sigil2(p, true);
      feathers.draw(p, WING, "back");
      ps.draw(p, "back");
    },
    draw(p) {
      sigil2(p, false);
      for (const m of motes2) {
        const y = TOP3 + ((m.y * DMAX + t * m.v) % DMAX + DMAX) % DMAX, x = m.x + Math.sin(t * m.f + m.ph) * m.amp, I = lightAt(x, y);
        if (I < 0.2) continue;
        p.dot(x, y, I > 0.7 ? WHITE : C[6], Math.min(1, I * 1.3));
        p.light(x, y, C[5], 0.4 * Math.min(1, I));
      }
      sun(p);
      if (t > HIT2 - 0.02 && t < HIT2 + 0.25) sparkle(p, 0, PY - 2, 12 * (1 - (t - HIT2) / 0.25), WHITE, C[5], 0.7);
      if (t > SHUT && t < SHUT + 0.2) sparkle(p, 0, PY - 2, 8 * (1 - (t - SHUT) / 0.2), WHITE, C[5], 0.5);
      feathers.draw(p, WING, "front");
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
}

// pixelfx/fx/holy/sunburst.js
var sunburst_exports = {};
__export(sunburst_exports, {
  draw: () => draw3,
  meta: () => meta16
});
var meta16 = {
  name: "Sunburst",
  desc: "A white-hot core in a gold corona; long and short rays turn slowly round it, breathing, with glints running out along them that wink at the tips.",
  tags: ["holy", "sun", "radiant", "rays", "light", "glow", "loop"],
  size: [128, 128],
  origin: [64, 64],
  duration: 4,
  loop: true,
  fps: 30,
  bg: "dark",
  options: { palette: GOLD, rays: 8, seed: 3 }
};
var CORE2 = 4.5;
var RING = 7.5;
var R02 = 9;
var frac2 = (x) => x - Math.floor(x);
function ray(p, C, a, L, w0, k) {
  const ca = Math.cos(a), sa = Math.sin(a), x1 = ca * (R02 + L), y1 = sa * (R02 + L), pad = w0 + 1;
  p.shade(Math.min(0, x1) - pad, Math.min(0, y1) - pad, Math.max(0, x1) + pad, Math.max(0, y1) + pad, (x, y, out) => {
    const along2 = x * ca + y * sa - R02, u = along2 / L;
    if (u < 0 || u > 1) return;
    const across = Math.abs(-x * sa + y * ca), w = w0 / 2 * (1 - u * 0.85) + 0.25;
    if (across > w) return;
    const spine = across < 0.5, rim = across > w - 0.6 && w > 0.9;
    out.c = spine ? u < 0.4 ? WHITE : u < 0.75 ? C[6] : C[5] : rim && u > 0.15 ? C[3] : u < 0.3 ? C[6] : u < 0.62 ? C[5] : C[4];
    out.a = u < 0.72 ? k : k * (1 - (u - 0.72) / 0.28) * 1.2;
  });
  p.glowLine(ca * R02, sa * R02, ca * (R02 + L * 0.8), sa * (R02 + L * 0.8), 5, C[5], 0.16 * k);
}
function draw3(p, t, o) {
  const C = fit(o.palette, 8), N4 = o.rays * 2, T = meta16.duration, rot = t / T * (2 * TAU / N4);
  p.glow(0, 0, 62, C[4], 0.3 + 0.06 * Math.sin(t / T * TAU * 2));
  for (let i = 0; i < N4; i++) {
    const a = rot + (i + 0.5) * TAU / N4, L = 14 + 6 * Math.sin(a * 3 + t / T * TAU);
    p.line(Math.cos(a) * (R02 + 1), Math.sin(a) * (R02 + 1), Math.cos(a) * (R02 + L), Math.sin(a) * (R02 + L), (u) => u < 0.3 ? C[6] : C[5], (u) => 0.7 - u * 0.8);
  }
  for (let i = 0; i < N4; i++) {
    const a = rot + i * TAU / N4, long = i % 2 === 0, breathe = 0.86 + 0.14 * Math.sin(a * 3 - t / T * TAU * 2);
    const L = (long ? 36 : 21) * breathe;
    ray(p, C, a, L, long ? 4 : 2.6, 1);
    if (long) {
      const g = frac2(t / T * 2 + a * 3 / TAU), r = R02 + g * L;
      if (g < 0.9) {
        p.px(Math.cos(a) * r, Math.sin(a) * r, WHITE);
        p.glow(Math.cos(a) * r, Math.sin(a) * r, 5, C[6], 0.45 * (1 - g));
      } else sparkle(p, Math.cos(a) * (R02 + L), Math.sin(a) * (R02 + L), 1 + 3 * Math.sin((g - 0.9) / 0.1 * Math.PI), WHITE, C[6], 0.5);
    }
  }
  p.shade(-RING - 2, -RING - 2, RING + 2, RING + 2, (x, y, out) => {
    const d = Math.hypot(x, y);
    if (d > RING) return;
    const flick = 0.5 + 0.5 * Math.sin(Math.atan2(y, x) * 5 + t / T * TAU * 3);
    out.c = d < CORE2 ? WHITE : d < CORE2 + 1.5 ? flick > 0.6 ? WHITE : C[6] : flick > 0.5 ? C[5] : C[4];
  });
  p.glow(0, 0, 16, WHITE, 0.28);
  cycle(t, T, 10, o.seed, (g) => g.range(0.35, 0.7), (age, life, R4) => {
    const a = R4.range(0, TAU), d = R4.range(16, 44), k = Math.sin(age / life * Math.PI);
    sparkle(p, Math.cos(a) * d, Math.sin(a) * d, 1 + 2.4 * k * R4.range(0.5, 1), WHITE, C[5], 0.4 * k);
  });
}

// pixelfx/fx/arcane/star-fall.js
var star_fall_exports = {};
__export(star_fall_exports, {
  create: () => create14,
  meta: () => meta17
});
var N3 = 11;
var SPREAD3 = 46;
var H = 124;
var SLANT = 0.38;
var TRAIL = 0.17;
var meta17 = {
  name: "Star fall",
  desc: "Stars streak down on long trails across an area, each landing with a white flash, a ring across the floor and a kick of sparks.",
  tags: ["arcane", "star", "meteor", "rain", "aoe", "magic", "ground", "one-shot"],
  size: [232, 172],
  origin: [124, 150],
  duration: 2.5,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: PAL.arcane, seed: 13 }
};
function create14(o) {
  const C = fit(o.palette, 8), R4 = new Rng(o.seed);
  const ps = new Particles({ rng: R4, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] }), lights = new Lights();
  const xs = Array.from({ length: N3 }, (_, i) => -SPREAD3 + (i + R4.range(0.2, 0.8)) * 2 * SPREAD3 / N3);
  for (let i = N3 - 1; i > 0; i--) {
    const j = R4.int(0, i);
    [xs[i], xs[j]] = [xs[j], xs[i]];
  }
  const stars = xs.map((x, i) => {
    const y = R4.range(-3, 2), h = H * R4.range(0.85, 1);
    return { x, y, sx: x - h * SLANT, sy: y - h, t0: 0.04 + i * 0.105 + R4.range(0, 0.05), T: R4.range(0.3, 0.4), landed: false, big: R4.chance(0.35), ph: R4.range(0, TAU) };
  });
  const hits = [];
  let t = 0;
  const at2 = (s, tt) => {
    const q = clamp((tt - s.t0) / s.T), e = q * (0.35 + 0.65 * q);
    return [s.sx + (s.x - s.sx) * e, s.sy + (s.y - s.sy) * e, q];
  };
  function star(p, s) {
    const [x, y, q] = at2(s, t);
    const n = 20;
    for (let k = n; k >= 1; k--) {
      const [ax, ay] = at2(s, t - k * TRAIL / n), [bx, by] = at2(s, t - (k - 1) * TRAIL / n), u = k / n;
      if (t - k * TRAIL / n < s.t0) continue;
      const c = u < 0.15 ? WHITE : u < 0.4 ? C[6] : u < 0.7 ? C[5] : C[4];
      if (u < (s.big ? 0.55 : 0.35)) p.line(ax + 1, ay, bx + 1, by, u < 0.2 ? C[6] : C[5], 1.1 - u * 1.4);
      p.line(ax, ay, bx, by, c, 1.3 - u);
      if (k % 3 === 0) p.glow(ax, ay, 7 * (1 - u) + 2, C[5], 0.3 * (1 - u));
    }
    if (s.big) flare(p, x, y, 7 + 1.5 * Math.sin(t * 40 + s.ph), 0.8, C);
    else sparkle(p, x, y, 3.5 + Math.sin(t * 40 + s.ph), C[6], C[5], 0.6);
    p.circle(x, y, s.big ? 1.6 : 1.1, WHITE);
    p.glow(x, y, s.big ? 18 : 13, C[5], 0.6);
    p.glow(x, y, 5, WHITE, 0.35);
    return q;
  }
  function hit(p, h, far) {
    const k = (t - h.t) / 0.45;
    if (k < 0 || k >= 1) return;
    band(p, h.x, h.y, 3 + (h.big ? 22 : 16) * ease.outCubic(k), 0.26, Math.max(1, 2.5 * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) < 0 === far, k < 0.2);
  }
  return {
    update(dt) {
      t += dt;
      for (const s of stars) {
        if (t < s.t0 || s.landed) continue;
        const [x, y, q] = at2(s, t);
        if (R4.chance(0.55)) ps.spawn(P.STAR, x + R4.range(-1.5, 1.5), y + R4.range(-1.5, 1.5), R4.range(-12, 12), R4.range(-8, 4), R4.range(0.35, 0.7), R4.pick([WHITE, C[6], C[5]]), R4.chance(0.7) ? R4.range(0.4, 0.9) : R4.range(1.2, 1.8));
        if (q >= 1) {
          s.landed = true;
          hits.push({ x: s.x, y: s.y, t, big: s.big });
          lights.add(s.x, s.y - 12, s.big ? 46 : 38, C[5], 0.9, 0.32);
          lights.add(s.x, s.y - 3, 16, WHITE, 0.8, 0.08);
          for (let i = 0; i < (s.big ? 14 : 9); i++) {
            const a = -Math.PI / 2 + R4.range(-1.35, 1.35), sp = R4.range(50, 150);
            ps.spawn(P.SPARK, s.x, Math.min(-1, s.y - 1), Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.2, 0.5));
          }
          for (let i = 0; i < 4; i++) ps.spawn(P.STAR, s.x + R4.range(-4, 4), s.y - R4.range(2, 8), R4.range(-15, 15), -R4.range(10, 35), R4.range(0.4, 0.8), R4.pick([WHITE, C[6]]), R4.range(0.8, 2));
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const k = clamp(t / 0.3) * (1 - clamp((t - 1.7) / 0.7));
      if (k > 0) for (const x of [-36, 0, 36]) p.glow(x, -1, 40, C[4], 0.14 * k);
      for (const h of hits) hit(p, h, true);
      for (const h of hits) {
        const k2 = 1 - (t - h.t) / 0.7;
        if (k2 <= 0) continue;
        p.dot(h.x, h.y, k2 > 0.6 ? WHITE : C[6], k2 * 1.5);
        for (const dx of [-1, 1]) p.dot(h.x + dx, h.y, C[5], k2 * 1.2);
        p.glow(h.x, h.y - 1, 10, C[5], 0.35 * k2);
      }
      ps.draw(p, "back");
    },
    draw(p) {
      for (const s of stars) if (t >= s.t0 && !s.landed) star(p, s);
      for (const h of hits) {
        hit(p, h, false);
        const k = (t - h.t) / 0.22;
        if (k < 0 || k >= 1) continue;
        if (k < 0.35) p.circle(h.x, h.y - 2, 5 * (1 - k / 0.35) + 1, WHITE);
        flare(p, h.x, h.y - 2, (h.big ? 16 : 12) * Math.pow(1 - k, 1.5) + 2, 1 - k, C);
      }
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
}

// pixelfx/fx/arcane/blink-in.js
var blink_in_exports = {};
__export(blink_in_exports, {
  act: () => act7,
  actorAlpha: () => actorAlpha,
  create: () => create15,
  meta: () => meta18
});
var LINE = 0.26;
var GROW = 0.1;
var OPEN2 = 0.12;
var ARRIVE = LINE + GROW + OPEN2;
var meta18 = {
  name: "Blink in",
  desc: "Glittering bits spiral in to a point of light that opens into a line, then into a white silhouette that cools into the caster.",
  tags: ["arcane", "blink", "teleport", "appear", "movement", "magic", "one-shot"],
  size: [136, 96],
  origin: [68, 80],
  duration: 1.4,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: { palette: PAL.arcane, seed: 12 }
};
var LANDED = { crouch: 7, lean: 3, fx: 9, fy: -12, bx: 12, by: -12, ffx: 8, fbx: -6 };
var act7 = {
  onBody: true,
  poses: [
    [0, LANDED],
    [0.48, LANDED],
    [0.56, { ...LANDED, crouch: 6 }, "snap"],
    [0.95, READY],
    [1.4, READY]
  ],
  hits: [{ t: 0.48, stop: 0.03, shake: 0.1, amp: 1 }],
  dust: [{ t: 0.48, x: 0, n: 7 }]
};
var actorAlpha = (t) => t < ARRIVE ? 0 : 1;
function create15(o) {
  const C = fit(o.palette, 8), R4 = new Rng(o.seed), A = o.actor, sh = shades(A);
  const ps = new Particles({ rng: R4, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] }), lights = new Lights();
  const mx = A.x + A.w / 2, my = A.y + A.h * 0.55, COLS = [WHITE, C[6], C[6], C[5], C[4]];
  const inside = (x, y) => x >= 0 && y >= 0 && x < A.w && y < A.h && A.mask.data[y * A.w + x];
  const bits = Array.from({ length: 230 }, () => {
    const a = R4.range(0, TAU), d = R4.range(16, 46), ty = A.y + R4.range(3, A.h - 2);
    let oy = Math.sin(a) * d * 0.8 - 6;
    if (ty + oy > -2) oy = -Math.abs(oy) - 2;
    return { tx: mx + R4.range(-1, 1), ty, ox: Math.cos(a) * d, oy, t0: R4.range(0, 0.1), t1: LINE + R4.range(-0.02, GROW), spin: R4.range(0.8, 1.8) * R4.sign(), c: R4.pick(COLS) };
  });
  let t = 0, arrived = false;
  const at2 = (b, tt) => {
    const k = clamp((tt - b.t0) / (b.t1 - b.t0)), e = ease.outCubic(k), r = 1 - e, sp = b.spin * r * 1.2;
    const ox = b.ox * Math.cos(sp) - b.oy * Math.sin(sp), oy = b.ox * Math.sin(sp) + b.oy * Math.cos(sp);
    return [b.tx + ox * r, Math.min(-1, b.ty + oy * r), k];
  };
  return {
    update(dt) {
      t += dt;
      if (t < LINE && R4.chance(0.6)) {
        const a = R4.range(0, TAU), D4 = R4.range(22, 44), T = R4.range(0.12, 0.18), v = D4 * 3 / (Math.exp(3 * T) - 1);
        const x = mx + Math.cos(a) * D4, y = Math.min(-2, my + Math.sin(a) * D4), l = Math.hypot(x - mx, y - my) || 1;
        ps.spawn(P.STREAK, x, y, (mx - x) / l * v, (my - y) / l * v, T, R4.chance(0.5) ? C[6] : C[5]);
      }
      if (!arrived && t >= ARRIVE) {
        arrived = true;
        lights.add(mx, my - 6, 56, C[5], 0.9, 0.35);
        lights.add(mx, my, 24, WHITE, 0.8, 0.1);
        for (let i = 0; i < 30; i++) {
          const a = R4.range(0, TAU), sp = R4.range(35, 110);
          ps.spawn(R4.chance(0.6) ? P.STAR : P.MOTE, mx, my, Math.cos(a) * sp, Math.sin(a) * sp * 0.7 - 30, R4.range(0.4, 0.85), R4.pick(COLS), R4.range(0.6, 1.6));
        }
        for (let i = 0; i < 12; i++) {
          const s = R4.sign();
          ps.spawn(P.SPARK, mx + s * R4.range(2, 8), -1, s * R4.range(60, 180), -R4.range(20, 110), R4.range(0.2, 0.45));
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      const k = (t - ARRIVE + 0.03) / 0.5;
      if (k >= 0 && k < 1) band(p, 0, 0, 4 + 30 * ease.outCubic(k), 0.2, Math.max(1, 3 * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) < 0, k < 0.25);
      p.glow(0, -1, 26, C[5], 0.3 * (t < ARRIVE ? t / ARRIVE : 1 - clamp((t - ARRIVE) / 0.5)));
    },
    draw(p) {
      for (const b of bits) {
        if (t < b.t0 || t > b.t1 + 0.02) continue;
        const [x, y, k2] = at2(b, t);
        p.dot(x, y, k2 > 0.75 ? WHITE : b.c, Math.min(1, 0.35 + k2 * 2));
        if (k2 > 0.55) {
          const [px, py] = at2(b, t - 0.015);
          p.dot((x + px) / 2, (y + py) / 2, C[5], 0.8);
        }
        if (k2 > 0.8) p.glow(x, y, 3, C[6], 0.3);
      }
      if (t >= LINE - 0.04 && t < LINE) {
        const q = (t - LINE + 0.04) / 0.04;
        sparkle(p, mx, my, 2 + 3 * q, C[6], C[5], 0.6);
      } else if (t >= LINE && t < LINE + GROW) {
        const q = ease.outCubic((t - LINE) / GROW), hh = (A.h / 2 + 3) * q;
        for (let y = -hh - 2; y <= hh + 2; y++) p.dot(mx, my + y, Math.abs(y) < hh ? WHITE : C[6], Math.abs(y) < hh ? 1 : 0.7);
        for (let y = -hh * 0.7; y <= hh * 0.7; y++) p.dot(mx - 1, my + y, C[5], 0.6), p.dot(mx + 1, my + y, C[5], 0.6);
        p.glow(mx, my, 30, C[5], 0.9);
        p.glow(mx, my, 8, WHITE, 0.5);
      } else if (t >= LINE + GROW && t < ARRIVE) {
        const q = ease.outCubic((t - LINE - GROW) / OPEN2);
        squeezed(p, A, sh, q, WHITE, C[6]);
        p.glow(mx, my, 36, C[5], 0.8);
      } else if (t >= ARRIVE && t < ARRIVE + 0.42) {
        const k2 = 1 - (t - ARRIVE) / 0.42, f = Math.floor(t * 30);
        if (k2 > 0.86) squeezed(p, A, sh, 1, WHITE, C[6]);
        for (let y = 0; y < A.h; y++)
          for (let x = 0; x < A.w; x++)
            if (inside(x, y)) p.light(A.x + x, A.y + y, C[6], k2 * k2 * (sh[y * A.w + x] === 1 ? 0.3 : 0.8));
            else if ((inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) && rand(x, y, f) < 0.85 * k2) p.px(A.x + x, A.y + y, k2 > 0.5 && rand(x, y, 7) < 0.5 ? WHITE : C[6]);
        p.glow(mx, my, 34, C[5], 0.6 * k2);
      }
      if (t >= ARRIVE && t < ARRIVE + 0.2) {
        const q = (t - ARRIVE) / 0.2;
        flare(p, mx, my - 4, 18 * Math.pow(1 - q, 1.5) + 2, 1 - q, C);
      }
      const k = (t - ARRIVE + 0.03) / 0.5;
      if (k >= 0 && k < 1) band(p, 0, 0, 4 + 30 * ease.outCubic(k), 0.2, Math.max(1, 3 * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) >= 0, k < 0.25);
      ps.draw(p);
      lights.draw(p);
    }
  };
}

// pixelfx/fx/arcane/blink-out.js
var blink_out_exports = {};
__export(blink_out_exports, {
  act: () => act8,
  actorAlpha: () => actorAlpha2,
  create: () => create16,
  meta: () => meta19
});
var OUT2 = 0.32;
var SQUEEZE = 0.12;
var COLLAPSE = 0.08;
var POP = OUT2 + SQUEEZE + COLLAPSE;
var meta19 = {
  name: "Blink out",
  desc: "The caster crackles with gathering light, flashes white, squeezes into a line of light that collapses and pops away in sparks.",
  tags: ["arcane", "blink", "teleport", "vanish", "movement", "magic", "one-shot"],
  size: [136, 96],
  origin: [68, 80],
  duration: 1.6,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: { palette: PAL.arcane, seed: 11 }
};
var IN = { turn: 1, crouch: 4, fx: -2, fy: -25, bx: 2, by: -25, armsFront: true, ffx: 0, fbx: 2 };
var act8 = {
  onBody: true,
  poses: [
    [-0.36, READY],
    [-0.1, IN],
    [0.2, { ...IN, crouch: 5 }],
    [0.32, { ...IN, crouch: 0 }, "snap"],
    [1.6, { ...IN, crouch: 0 }]
  ]
};
var actorAlpha2 = (t) => t < OUT2 ? 1 : 0;
function create16(o) {
  const C = fit(o.palette, 8), R4 = new Rng(o.seed), A = o.actor, sh = shades(A);
  const ps = new Particles({ rng: R4, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] }), lights = new Lights();
  const mx = A.x + A.w / 2, my = A.y + A.h * 0.55, COLS = [WHITE, C[6], C[6], C[5], C[4]];
  const inside = (x, y) => x >= 0 && y >= 0 && x < A.w && y < A.h && A.mask.data[y * A.w + x];
  let t = 0, out = false, popped = false;
  return {
    update(dt) {
      t += dt;
      if (t < OUT2 - 0.04 && R4.chance(0.7)) {
        const a = R4.range(0, TAU), D4 = R4.range(22, 44), T = R4.range(0.12, 0.18), v = D4 * 3 / (Math.exp(3 * T) - 1);
        const x = mx + Math.cos(a) * D4, y = Math.min(-2, my + Math.sin(a) * D4), l = Math.hypot(x - mx, y - my) || 1;
        ps.spawn(P.STREAK, x, y, (mx - x) / l * v, (my - y) / l * v, T, R4.chance(0.5) ? C[6] : C[5]);
      }
      if (!out && t >= OUT2) {
        out = true;
        lights.add(mx, my - 6, 54, C[5], 0.9, 0.3);
        lights.add(mx, my, 26, WHITE, 0.8, 0.1);
      }
      if (!popped && t >= POP) {
        popped = true;
        lights.add(mx, my - 6, 58, C[5], 0.9, 0.35);
        lights.add(mx, my, 24, WHITE, 0.9, 0.08);
        for (let i = 0; i < 110; i++) {
          const y = A.y + R4.range(2, A.h - 2), s = R4.sign();
          ps.spawn(P.EMBER, mx + R4.range(-1, 1), y, s * R4.range(25, 105), R4.range(-70, 10), R4.range(0.5, 0.95), R4.pick(COLS), R4.chance(0.3) ? 2 : 1);
        }
        for (let i = 0; i < 18; i++) {
          const a = R4.range(0, TAU), sp = R4.range(80, 240);
          ps.spawn(P.SPARK, mx, my, Math.cos(a) * sp, Math.sin(a) * sp - 40, R4.range(0.2, 0.5));
        }
        for (let i = 0; i < 14; i++) {
          const a = R4.range(0, TAU), sp = R4.range(20, 110);
          ps.spawn(i % 2 ? P.STAR : P.MOTE, mx, my, Math.cos(a) * sp, Math.sin(a) * sp * 0.8 - 20, R4.range(0.4, 0.9), R4.pick([WHITE, C[6], C[5]]), R4.range(0.8, 1.8));
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      if (t > POP && t < POP + 0.6) {
        const k2 = 0.5 * (1 - (t - POP) / 0.6);
        for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) if (sh[y * A.w + x]) p.blend(A.x + x, A.y + y, sh[y * A.w + x] === 1 ? C[3] : C[4], k2);
      }
      const k = (t - POP) / 0.5;
      if (k >= 0 && k < 1) band(p, 0, 0, 4 + 30 * ease.outCubic(k), 0.2, Math.max(1, 3 * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) < 0, k < 0.25);
      if (t < POP + 0.3) p.glow(0, -1, 26, C[5], 0.3 * (t < OUT2 ? t / OUT2 : 1 - clamp((t - POP) / 0.3)));
    },
    draw(p) {
      const f = Math.floor(t * 30);
      if (t < OUT2) {
        const k2 = t / OUT2;
        for (let y = 0; y < A.h; y++)
          for (let x = 0; x < A.w; x++) {
            if (inside(x, y)) {
              p.light(A.x + x, A.y + y, C[6], k2 * k2 * (sh[y * A.w + x] === 1 ? 0.3 : 0.75));
            } else if ((inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) && rand(x, y, f) < 0.25 + 0.65 * k2)
              p.px(A.x + x, A.y + y, k2 > 0.6 && rand(x, y, 7) < 0.5 ? WHITE : C[6]);
          }
        p.glow(mx, my, 30, C[5], 0.5 * k2);
      } else if (t < OUT2 + 0.05) {
        squeezed(p, A, sh, 1, WHITE, C[6]);
        p.glow(mx, my, 40, C[5], 0.8);
      } else if (t < OUT2 + SQUEEZE) {
        const q = ease.inCubic((t - OUT2 - 0.05) / (SQUEEZE - 0.05));
        squeezed(p, A, sh, 1 - q, WHITE, C[6]);
        p.glow(mx, my, 34, C[5], 0.8);
      } else if (t < POP) {
        const q = (t - OUT2 - SQUEEZE) / COLLAPSE, hh = (A.h / 2 + 2) * (1 - ease.inQuad(q));
        for (let y = -hh - 3; y <= hh + 3; y++) p.dot(mx, my + y, Math.abs(y) < hh ? WHITE : C[6], Math.abs(y) < hh ? 1 : 0.7);
        if (hh > 4) for (let y = -hh * 0.7; y <= hh * 0.7; y++) p.dot(mx - 1, my + y, C[5], 0.6), p.dot(mx + 1, my + y, C[5], 0.6);
        p.glow(mx, my, 30, C[5], 0.9);
        p.glow(mx, my, 8, WHITE, 0.5);
      }
      if (t >= POP && t < POP + 0.22) {
        const q = (t - POP) / 0.22;
        flare(p, mx, my, 22 * Math.pow(1 - q, 1.5) + 2, 1 - q, C);
        if (q < 0.3) p.circle(mx, my, 4 * (1 - q / 0.3) + 1, WHITE);
      }
      const k = (t - POP) / 0.5;
      if (k >= 0 && k < 1) band(p, 0, 0, 4 + 30 * ease.outCubic(k), 0.2, Math.max(1, 3 * (1 - k)), 1.15 - k, [C[3], C[5], C[6], WHITE], (g) => Math.sin(g) >= 0, k < 0.25);
      if (t > POP && t < POP + 0.3) sparkle(p, mx, my - 1, 3, C[6], C[5], 0.3 * (1 - (t - POP) / 0.3));
      ps.draw(p);
      lights.draw(p);
    }
  };
}

// pixelfx/fx/holy/heal-aoe.js
var heal_aoe_exports = {};
__export(heal_aoe_exports, {
  create: () => create17,
  meta: () => meta20
});
var meta20 = {
  name: "Healing ring",
  desc: "A seed of green light sinks into the floor and a soft ring rolls out from it; the floor glows where it passes and plus signs sprout and float up.",
  tags: ["holy", "heal", "aoe", "ring", "plus", "ground", "one-shot"],
  size: [256, 136],
  origin: [128, 104],
  duration: 2.9,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: GREEN, reach: 104, seed: 6 }
};
var SY7 = 0.2;
var SEED = 0.3;
var ROLL = 1;
function create17(o) {
  const C = fit(o.palette, 8), REACH2 = o.reach, R4 = new Rng(o.seed);
  const ps = new Particles({ rng: R4, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] });
  const lights = new Lights();
  const front = (tt) => tt < SEED ? 0 : REACH2 * ease.outCubic(seg(tt, SEED, SEED + ROLL));
  const passed = (d) => SEED + ROLL * (1 - Math.cbrt(1 - Math.min(0.999, d / REACH2)));
  const sites = Array.from({ length: 26 }, (_, i) => {
    const a = R4.range(0, TAU), d = REACH2 * Math.sqrt(R4.range(0.04, 0.92)), big = i % 5 < 2;
    return { x: Math.cos(a) * d, z: Math.sin(a) * d, t0: passed(d) + R4.range(0, 0.06), rise: R4.range(18, 34), life: R4.range(0.9, 1.3), sway: R4.range(0, TAU), L: big ? 3 + (i % 5 === 0 ? 1 : 0) : i % 5 === 2 ? 1 : 2, thick: big ? 3 : 1, popped: false };
  });
  const riders = Array.from({ length: 14 }, (_, i) => ({ a: i / 14 * TAU + R4.range(-0.2, 0.2), w: R4.range(0.6, 1.1) * (i % 2 ? 1 : -1) }));
  let t = 0, released = false;
  function wash(p) {
    const fr = front(t);
    if (fr < 2 || t > 2.6) return;
    p.shade(-fr - 1, -fr * SY7 - 1, fr + 1, fr * SY7 + 1, (x, y, out) => {
      const d = Math.hypot(x, y / SY7);
      if (d > fr) return;
      const age = t - passed(d), k = Math.exp(-age / 0.35) * smooth(fr, fr - 6, d) * (1 - smooth(1.4, 1.9, t));
      if (k < 0.04) return;
      out.l = C[4];
      out.k = 0.32 * k;
    });
  }
  function ring2(p, back) {
    if (t < SEED) return;
    const u = seg(t, SEED, SEED + ROLL + 0.25), fr = front(t), k = u < 0.7 ? 1 : (1 - u) / 0.3;
    if (k <= 0) return;
    const keep2 = back ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0;
    band(p, 0, 0, fr, SY7, Math.max(2, 7 * (1 - u * 0.7)), k, C.slice(2), keep2, t < SEED + 0.08);
    oval(p, 0, 0, fr + 1, (fr + 1) * SY7, (g) => Math.sin(g) > 0.3 ? WHITE : C[6], k * (back ? 0.7 : 1), keep2);
    for (let j = 0, n = Math.ceil(fr * 0.9); j < n; j++) {
      const g = j / n * TAU, near = Math.sin(g) >= 0;
      if (near === back || rand(j, Math.floor(t * 20)) > 0.45) continue;
      const x = Math.cos(g) * fr, y = Math.sin(g) * fr * SY7, h = (1 + rand(j, 7) * 4) * k * (near ? 1 : 0.6);
      for (let i = 1; i <= h; i++) p.dot(x, y - i, i > h - 1 ? WHITE : C[6], k * (1.2 - i / (h + 1)));
    }
    for (const r of riders) {
      const g = r.a + r.w * (t - SEED) * 2.2, near = Math.sin(g) >= 0;
      if (near === back) continue;
      const x = Math.cos(g) * fr, y = Math.sin(g) * fr * SY7;
      if (near) sparkle(p, x, y - 1, 2 + (Math.sin(t * 9 + r.a * 5) > 0.3 ? 1 : 0), WHITE, C[6], 0.35 * k);
      else p.dot(x, y, C[6], k);
    }
    if (!back) for (let i = 0; i < 8; i++) {
      const g = i / 8 * TAU;
      p.glow(Math.cos(g) * fr, Math.sin(g) * fr * SY7 - 2, 16, C[4], 0.22 * k);
    }
  }
  function sprouts(p, back) {
    for (const s of sites) {
      const a = t - s.t0;
      if (a < 0 || a > s.life || s.z < 0 !== back) continue;
      const u = a / s.life, h = s.rise * ease.outCubic(u), x = s.x + Math.sin(a * 4 + s.sway) * 1.5 * u, y = s.z * SY7 - 2 - h;
      const pop = ease.outBack(clamp(a / 0.12), 2.6), end = s.life - 0.15, L = Math.max(1, Math.round(s.L * pop - (back ? 1 : 0)));
      if (a < 0.04) sparkle(p, x, y, 3, WHITE, C[6], 0.5);
      else if (a < end) plus(p, x, y, L, back && L < 3 ? 1 : s.thick, back ? C.slice(0, 7) : C, back ? 0.8 : 1, !back && Math.sin(a * 12 + s.sway * 3) > 0.8);
      else {
        const v = (a - end) / 0.15;
        for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) p.dot(x + dx * (2 + v * 5), y + dy * (2 + v * 5) - v * 2, v < 0.4 ? WHITE : C[6], 1 - v);
      }
      if (u < 0.5) for (let j = 1; j < h * (1 - u * 2); j += 1.5) p.dot(s.x, s.z * SY7 - 2 - h + j + 3, C[5], (1 - j / h) * (1 - u * 2) * (back ? 0.5 : 0.8));
      p.glow(x, y, 7 + L * 2, C[5], (back ? 0.2 : 0.34) * (a < end ? 1 : 1 - (a - end) / 0.15));
    }
  }
  return {
    update(dt) {
      t += dt;
      if (t < SEED - 0.04 && R4.chance(0.7)) {
        const a = R4.range(0, TAU), D4 = R4.range(24, 48), x = Math.cos(a) * D4, y = Math.sin(a) * D4 * SY7 - R4.range(1, 8);
        const T = R4.range(0.16, 0.24), l = Math.hypot(x, y + 3) || 1, v = l * 3 / (Math.exp(3 * T) - 1);
        ps.spawn(P.STREAK, x, y, -x / l * v, (-3 - y) / l * v, T, R4.chance(0.5) ? C[6] : C[5]);
      }
      if (!released && t >= SEED) {
        released = true;
        lights.add(0, -16, 76, C[5], 0.85, 0.55);
        lights.add(0, -6, 28, WHITE, 0.8, 0.12);
        for (let i = 0; i < 10; i++) ps.spawn(P.MOTE, R4.range(-2, 2), -R4.range(2, 10), R4.range(-25, 25), -R4.range(80, 170), R4.range(0.3, 0.6), R4.chance(0.5) ? WHITE : C[6], R4.range(0.6, 1));
        for (let i = 0; i < 16; i++) {
          const a = R4.range(Math.PI * 1.05, Math.PI * 1.95), sp = R4.range(40, 120);
          ps.spawn(P.STAR, 0, -3, Math.cos(a) * sp, Math.sin(a) * sp, R4.range(0.4, 0.8), R4.chance(0.5) ? WHITE : C[6], R4.range(0.6, 2));
        }
      }
      for (const s of sites)
        if (!s.popped && t >= s.t0) {
          s.popped = true;
          for (let i = 0; i < 3; i++) ps.spawn(P.STAR, s.x + R4.range(-3, 3), s.z * SY7 - 1, R4.range(-10, 10), -R4.range(15, 40), R4.range(0.3, 0.6), R4.chance(0.5) ? WHITE : C[6], R4.range(0.5, 1.2), 0, s.z < 0 ? 4 : 0);
        }
      if (t > SEED + 0.1 && t < 1.9 && R4.chance(0.35)) {
        const fr = front(t), a = R4.range(0, TAU), d = fr * Math.sqrt(R4.next());
        ps.spawn(P.EMBER, Math.cos(a) * d, Math.sin(a) * d * SY7 - 1, R4.range(-5, 5), -R4.range(10, 30), R4.range(0.5, 1), C[5], 1, 0, Math.sin(a) < 0 ? 4 : 0);
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      wash(p);
      ring2(p, true);
      sprouts(p, true);
      ps.draw(p, "back");
    },
    draw(p) {
      ring2(p, false);
      if (t < SEED) {
        const k = t / SEED;
        sparkle(p, 0, -3, 2 + 4 * k * k, WHITE, C[6], 0.3 + 0.4 * k);
        p.glow(0, -3, 10 + 16 * k, C[4], 0.5 * k);
      } else if (t < SEED + 0.2) flare(p, 0, -3, 22 * Math.pow(1 - (t - SEED) / 0.2, 1.5), 1 - (t - SEED) / 0.2, C.slice(3));
      const g = seg(t, SEED, SEED + 0.5);
      if (g > 0 && g < 1) {
        const top = -4 - 46 * ease.outCubic(Math.min(1, g * 2.2)) - 10 * g, bot = -2 - 50 * ease.inQuad(seg(g, 0.35, 1)), w = 1 + 2.4 * (1 - g);
        if (bot - top > 2) {
          p.beam(0, bot, 0, top, w * 2, (u, v) => v < 0.45 ? WHITE : u > 0.8 ? C[5] : C[6]);
          p.glowLine(0, bot, 0, top, 12, C[5], 0.55 * (1 - g));
          sparkle(p, 0, top, 4 * (1 - g) + 1, WHITE, C[6], 0.5 * (1 - g));
        }
      }
      sprouts(p, false);
      ps.draw(p, "front");
      lights.draw(p);
    }
  };
}

// pixelfx/fx/arcane/rune-circle.js
var rune_circle_exports = {};
__export(rune_circle_exports, {
  draw: () => draw4,
  drawBack: () => drawBack2,
  meta: () => meta21
});
var D3 = 4;
var R3 = 46;
var RR3 = 39;
var RI2 = 23;
var RC = 7;
var SY8 = 0.3;
var NR = 12;
var meta21 = {
  name: "Rune circle",
  desc: "A rune circle turns on the floor in perspective: a carousel of runes lit by chasing light, a turning square, ticks, motes rising off it.",
  tags: ["arcane", "rune", "circle", "magic", "aura", "ground", "loop"],
  size: [136, 100],
  origin: [68, 80],
  duration: D3,
  loop: true,
  fps: 30,
  bg: "ground",
  options: { palette: PAL.arcane, seed: 8 }
};
var at = (g, r) => [Math.cos(g) * r, Math.sin(g) * r * SY8];
var gap = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
function circle(p, C, t, far) {
  const ph = t / D3, spin = ph * TAU / 4, keep2 = far ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0;
  const chase = ph * TAU * 2, lit = (g, w) => gap(g, chase) < w || gap(g, chase + Math.PI) < w;
  const tone = (g, hi, lo) => Math.sin(g) < 0 ? lo : hi;
  floorRing(p, 0, 0, R3, SY8, (g) => lit(g, 0.22) ? WHITE : lit(g, 0.5) ? C[6] : tone(g, C[6], C[5]), 1, keep2);
  floorRing(p, 0, 0, RI2, SY8, (g) => tone(g, C[5], C[4]), 1, keep2);
  floorRing(p, 0, 0, RC, SY8, (g) => tone(g, C[6], C[5]), 1, keep2);
  for (let j = 0; j < 16; j++) {
    const g = spin + (j + 0.5) * TAU / 16;
    if (Math.sin(g) < 0 !== far) continue;
    const [x, y] = at(g, R3 + 3.5), hot = lit(g, 0.3);
    p.px(x, y, hot ? WHITE : tone(g, j % 2 ? C[5] : C[6], C[4]));
    if (j % 2 === 0) for (const [dx, dy] of [[1, 0], [-1, 0]]) p.px(x + dx, y + dy, hot ? C[6] : tone(g, C[4], C[3]));
  }
  const pts = [0, 1, 2, 3].map((k) => at(-spin + k * TAU / 4 + Math.PI / 4, RI2));
  for (let k = 0; k < 4; k++) {
    let [ax, ay] = pts[k], [bx, by] = pts[(k + 1) % 4];
    if (ay < 0 !== by < 0) {
      const u = ay / (ay - by), mx = ax + (bx - ax) * u;
      if (ay < 0 === far) bx = mx, by = 0;
      else ax = mx, ay = 0;
    } else if (ay < 0 !== far) continue;
    p.line(ax, ay, bx, by, far ? C[4] : C[5]);
  }
  const gs = [...Array(NR).keys()].map((k) => [k, spin + (k + 0.5) * TAU / NR]).filter(([, g]) => Math.sin(g) < 0 === far);
  gs.sort((a, b) => Math.sin(a[1]) - Math.sin(b[1]));
  for (const [k, g] of gs) {
    const [x, y] = at(g, RR3), hot = lit(g, 0.2), bob = Math.sin(ph * TAU * 4 + 4 * g) * 0.5;
    glyph(p, [0, 3, 5][k % 3], x, y - 1 + bob, hot ? WHITE : far ? C[5] : C[6], 1, hot ? C[5] : far ? C[2] : C[3]);
    p.glow(x, y - 3, hot ? 10 : 6, C[5], hot ? 0.5 : far ? 0.12 : 0.22);
    p.glow(x, y, 5, C[4], 0.15);
  }
}
function motes(p, C, t, S, far) {
  cycle(t, D3, 76, S * 5 + 1, (g) => g.range(1.1, 1.9), (age, life, r) => {
    const g0 = r.range(0, TAU), r0 = r.pick([R3, R3, RR3, RR3, RI2]), q = age / life, g = g0 + q * r.range(0.6, 1.4);
    if (Math.sin(g) < 0 !== far) return;
    const rr = r0 * (1 - 0.35 * q), h = 2 + ease.outQuad(q) * r.range(26, 52), x = Math.cos(g) * rr, y = Math.sin(g) * rr * SY8 - h;
    const a = Math.min(1, q * 5) * (1 - smooth(0.65, 1, q)), big = r.chance(0.2);
    mote(p, x, y, -Math.sin(g) * rr * 0.8, -36 * (1 - q) - 10, r.chance(0.3) ? WHITE : r.chance(0.6) ? C[6] : C[5], big ? 1.1 : r.range(0.55, 0.9), a, big ? 0.5 : 0.3);
  });
  cycle(t, D3, 14, S * 5 + 2, 0.45, (age, life, r) => {
    const g = r.range(0, TAU);
    if (Math.sin(g) < 0 !== far) return;
    const rr = r.range(8, R3), x = Math.cos(g) * rr, y = Math.sin(g) * rr * SY8 - r.range(6, 34), k = Math.sin(age / life * Math.PI);
    sparkle(p, x, y, 1 + 2.4 * k, C[6], C[5], 0.35 * k);
  });
}
function drawBack2(p, t, o) {
  const C = fit(o.palette, 8), pulse = 0.85 + 0.15 * Math.sin(t / D3 * TAU * 4);
  p.glow(0, 0, R3 * 1.4, C[4], 0.24 * pulse);
  for (const s of [-1, 1]) p.glow(s * R3 * 0.55, 1, R3 * 0.7, C[5], 0.12 * pulse);
  for (let h = 0; h < 66; h += 6) p.glow(0, -h, 26, C[4], 0.11 * pulse * (1 - h / 80));
  circle(p, C, t, true);
  motes(p, C, t, o.seed, true);
}
function draw4(p, t, o) {
  const C = fit(o.palette, 8), chase = t / D3 * TAU * 2;
  circle(p, C, t, false);
  motes(p, C, t, o.seed, false);
  for (const g of [chase, chase + Math.PI]) {
    const [x, y] = at(g, R3);
    sparkle(p, x, y, 2.5 + Math.sin(t * 30) * 0.8, C[6], C[5], 0.5);
    p.glow(x, y, 14, C[5], 0.4);
  }
}
export {
  blink_in_exports as blinkIn,
  blink_out_exports as blinkOut,
  clearFrame,
  composite,
  createFrame,
  createFx,
  double_slash_exports as doubleSlash,
  earth_spike_exports as earthSpike,
  fire_ring_exports as fireRing,
  fireball_exports as fireball,
  flame_pillar_exports as flamePillar,
  frost_nova_exports as frostNova,
  heal_aoe_exports as healAoe,
  hex,
  holy_pillar_exports as holyPillar,
  lightning_strike_exports as lightningStrike,
  magic_circle_cast_exports as magicCircle,
  painterFor,
  root_snare_exports as rootSnare,
  rune_circle_exports as runeCircle,
  small_explosion_exports as smallExplosion,
  star_fall_exports as starFall,
  sunburst_exports as sunburst,
  sword_slash_exports as swordSlash,
  thunderclap_exports as thunderclap,
  vine_whip_exports as vineWhip,
  waterfall_exports as waterfall
};
