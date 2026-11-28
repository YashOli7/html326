/**
 * Komorebi Ridge Ryokan - Ambient Sakura & Interactive Cursor Trail
 */
(function () {
  'use strict';

  const PETAL_PALETTES = [
    { base: '#F7C6CE', tip: '#FFF4F7', vein: 'rgba(232,142,159,0.7)' },
    { base: '#F4B3C0', tip: '#FFEBF0', vein: 'rgba(220,126,145,0.75)' },
    { base: '#FCE0E5', tip: '#FFFFFF', vein: 'rgba(240,170,185,0.65)' },
    { base: '#ECA1B0', tip: '#FDF0F3', vein: 'rgba(205,110,130,0.8)' }
  ];
  const LEAF_PALETTES = [
    { base: '#8DAF74', tip: '#D7ECB7', vein: 'rgba(70,105,52,0.8)', sub: 'rgba(95,132,75,0.35)', stem: '#587642' },
    { base: '#7BA067', tip: '#C7E4A2', vein: 'rgba(58,88,42,0.85)', sub: 'rgba(82,116,64,0.35)', stem: '#486432' },
    { base: '#9EC285', tip: '#E6F6CF', vein: 'rgba(85,120,65,0.75)', sub: 'rgba(115,150,95,0.35)', stem: '#688C50' }
  ];
  const SPARKLE_COLORS = ['rgba(255,245,234,0.95)', 'rgba(255,228,236,0.95)', 'rgba(255,255,255,0.95)'];
  // Viva: Defines Ghibli-inspired watercolor palettes for sakura petals, young green leaves, and stardust sparkles.
  // Keeps all color variants centralized so particle classes can sample them randomly on spawn.

  const drawPetalShape = (ctx, s, p) => {
    const grad = ctx.createLinearGradient(0, -s, 0, s);
    grad.addColorStop(0, p.tip);
    grad.addColorStop(0.55, p.base);
    grad.addColorStop(1, p.vein);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.9);
    ctx.bezierCurveTo(-s * 0.65, s * 0.35, -s * 0.7, -s * 0.6, -s * 0.16, -s * 0.96);
    ctx.quadraticCurveTo(0, -s * 0.82, s * 0.16, -s * 0.96);
    ctx.bezierCurveTo(s * 0.7, -s * 0.6, s * 0.65, s * 0.35, 0, s * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = p.vein;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.76);
    ctx.quadraticCurveTo(s * 0.05, 0, 0, -s * 0.7);
    ctx.stroke();
  };
  // Viva: Shared Canvas 2D helper that draws a notched sakura petal using Bezier curves and a linear gradient.
  // Reused by both ambient background petals and interactive cursor trail particles to avoid code duplication.

  class AmbientPetal {
    constructor(w, h, initial = false) { this.reset(w, h, initial); }

    reset(w, h, initial = false) {
      this.x = Math.random() * w;
      this.y = initial ? Math.random() * h : -25 - Math.random() * 25;
      this.layer = Math.random() < 0.25 ? 0 : (Math.random() < 0.75 ? 1 : 2);
      const specs = [[7, 4, 0.55, 0.45, 0.45], [11, 5, 0.85, 0.6, 0.75], [16, 6, 1.2, 0.8, 0.9]][this.layer];
      this.size = specs[0] + Math.random() * specs[1];
      this.vy = specs[2] + Math.random() * specs[3];
      this.opacity = specs[4] + Math.random() * 0.15;
      this.swayAngle = Math.random() * Math.PI * 2;
      this.swaySpeed = 0.015 + Math.random() * 0.02;
      this.swayRadius = 0.8 + Math.random() * 1.4;
      this.roll = Math.random() * Math.PI * 2;
      this.rollSpeed = 0.02 + Math.random() * 0.035;
      this.yaw = Math.random() * Math.PI * 2;
      this.yawSpeed = 0.01 + Math.random() * 0.025;
      this.colors = PETAL_PALETTES[Math.floor(Math.random() * PETAL_PALETTES.length)];
    }
    // Viva: Initializes or recycles an ambient petal across three depth-of-field layers (far, mid, near).
    // Assigns randomized size, fall speed, wind sway, and 3D tumbling angles for natural motion.

    update(w, h, bx, by) {
      this.swayAngle += this.swaySpeed;
      this.x += 0.45 + Math.sin(this.swayAngle) * this.swayRadius + bx * (0.8 + this.layer * 0.4);
      this.y += this.vy + by * (0.5 + this.layer * 0.3);
      this.roll += this.rollSpeed;
      this.yaw += this.yawSpeed;
      if (this.y > h + 35 || this.x < -35 || this.x > w + 35) this.reset(w, h, false);
    }

    draw(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.scale(Math.cos(this.roll), Math.abs(Math.sin(this.yaw)) * 0.7 + 0.3);
      ctx.rotate(this.swayAngle * 0.5);
      ctx.globalAlpha = this.opacity;
      drawPetalShape(ctx, this.size, this.colors);
      ctx.restore();
    }
    // Viva: Advances ambient petal position with wind sway and mouse breeze, then renders it with 3D scale simulation.
    // Automatically respawns petals above the viewport once they drift off screen.
  }

  class TrailParticle {
    constructor(x, y, vx, vy, nx, ny) {
      const r = Math.random();
      this.type = r < 0.6 ? 'petal' : (r < 0.9 ? 'leaf' : 'sparkle');
      this.size = this.type === 'sparkle' ? 3.5 + Math.random() * 3.5 : 11 + Math.random() * 8;
      this.palette = this.type === 'petal'
        ? PETAL_PALETTES[Math.floor(Math.random() * PETAL_PALETTES.length)]
        : LEAF_PALETTES[Math.floor(Math.random() * LEAF_PALETTES.length)];
      this.color = SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)];

      const scatter = (Math.random() - 0.5) * 10;
      const eddy = (Math.random() > 0.5 ? 1 : -1) * (0.6 + Math.random() * 1.2);
      this.x = x + nx * scatter;
      this.y = y + ny * scatter;
      this.vx = vx * 0.12 + nx * eddy + (Math.random() - 0.5) * 0.8;
      this.vy = vy * 0.12 + ny * eddy + (Math.random() - 0.5) * 0.8;
      this.gravity = this.type === 'sparkle' ? 0.01 : 0.04 + Math.random() * 0.035;
      this.swayAngle = Math.random() * Math.PI * 2;
      this.swaySpeed = 0.045 + Math.random() * 0.05;
      this.swayRadius = 0.6 + Math.random() * 0.9;
      this.angle = Math.random() * Math.PI * 2;
      this.rotSpeed = (Math.random() - 0.5) * 0.06;
      this.roll = Math.random() * Math.PI * 2;
      this.rollSpeed = 0.035 + (Math.random() - 0.5) * 0.07;
      this.pitch = Math.random() * Math.PI * 2;
      this.pitchSpeed = 0.025 + (Math.random() - 0.5) * 0.05;
      this.maxLife = this.type === 'sparkle' ? 35 + Math.floor(Math.random() * 20) : 60 + Math.floor(Math.random() * 30);
      this.life = this.maxLife;
      this.initialOpacity = 0.92 + Math.random() * 0.08;
    }
    // Viva: Spawns a cursor trail particle (60% petal, 30% young leaf, 10% sparkle) with perpendicular wake swirl.
    // Inherits partial pointer momentum and sets random 3D rotation speeds and lifespan.

    update() {
      this.life--;
      this.vx *= 0.94;
      this.vy = this.vy * 0.94 + this.gravity;
      this.swayAngle += this.swaySpeed;
      this.x += this.vx + Math.sin(this.swayAngle) * this.swayRadius;
      this.y += this.vy;
      this.angle += this.rotSpeed;
      this.roll += this.rollSpeed;
      this.pitch += this.pitchSpeed;
      return this.life > 0;
    }
    // Viva: Applies air drag, gentle gravity, sinusoidal flutter, and 3D tumbling each animation frame.
    // Returns false when life reaches zero so the engine removes expired particles cleanly.

    draw(ctx) {
      if (this.life <= 0) return;
      const p = this.life / this.maxLife;
      const alpha = p < 0.7 ? this.initialOpacity * Math.pow(p / 0.7, 1.4) : this.initialOpacity;
      if (alpha <= 0.01) return;
      const scale = p > 0.85 ? 0.75 + ((1 - p) / 0.15) * 0.25 : (p < 0.25 ? 0.6 + (p / 0.25) * 0.4 : 1);

      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (this.type === 'sparkle') {
        const s = this.size * scale;
        ctx.fillStyle = ctx.strokeStyle = this.color;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-s * 1.3, 0); ctx.lineTo(s * 1.3, 0);
        ctx.moveTo(0, -s * 1.3); ctx.lineTo(0, s * 1.3);
        ctx.stroke();
      } else {
        ctx.scale(Math.cos(this.roll) * scale, (Math.sin(this.pitch) * 0.65 + 0.35) * scale);
        ctx.rotate(this.angle);
        this.type === 'leaf' ? this.drawLeaf(ctx) : drawPetalShape(ctx, this.size, this.palette);
      }
      ctx.restore();
    }
    // Viva: Computes smooth power-curve opacity fade and birth/death scaling before rendering on canvas.
    // Draws either a 4-point stardust glint, a veined green leaf, or a notched sakura petal.

    drawLeaf(ctx) {
      const s = this.size, pal = this.palette;
      const grad = ctx.createLinearGradient(0, -s, 0, s);
      grad.addColorStop(0, pal.tip); grad.addColorStop(0.55, pal.base); grad.addColorStop(1, pal.stem);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, s * 1.05); ctx.lineTo(0, s * 0.85);
      ctx.bezierCurveTo(-s * 0.58, s * 0.45, -s * 0.52, -s * 0.45, 0, -s);
      ctx.bezierCurveTo(s * 0.52, -s * 0.45, s * 0.58, s * 0.45, 0, s * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = pal.vein; ctx.lineWidth = 0.75;
      ctx.beginPath(); ctx.moveTo(0, s * 0.98); ctx.quadraticCurveTo(s * 0.04, 0, 0, -s * 0.88); ctx.stroke();
      ctx.strokeStyle = pal.sub; ctx.lineWidth = 0.45;
      [-0.45, -0.15, 0.15, 0.45].forEach((r) => {
        ctx.beginPath();
        ctx.moveTo(0, r * s); ctx.lineTo(-s * 0.28, (r - 0.16) * s);
        ctx.moveTo(0, r * s); ctx.lineTo(s * 0.28, (r - 0.16) * s);
        ctx.stroke();
      });
    }
    // Viva: Renders a spring sakura leaf with stem, central rib, and four pairs of lateral veins.
    // Uses a three-stop vertical linear gradient to create a sunlit painterly leaf effect.
  }

  class SakuraSystem {
    constructor() {
      this.ambientPetals = [];
      this.trailParticles = [];
      this.maxAmbient = 40;
      this.maxTrail = 110;
      this.breezeX = this.breezeY = this.targetBreezeX = this.targetBreezeY = 0;
      this.lastX = this.lastY = null;
      this.lastTime = 0;
      this.stepDist = 14;
      this.rafId = null;
      this.isRunning = false;
      this.init();
    }
    // Viva: Central controller managing both the background ambient petals and the foreground cursor trail.
    // Caps particle counts (40 ambient, 110 trail) and sets a 14px interpolation stride for smooth 60fps performance.

    getCanvas(id, cls, prepend) {
      let c = document.getElementById(id);
      if (!c) {
        c = document.createElement('canvas');
        c.id = id; c.className = cls;
        prepend ? document.body.prepend(c) : document.body.appendChild(c);
      }
      return c;
    }

    init() {
      this.bgCanvas = this.getCanvas('sakura-canvas', 'sakura-backdrop-canvas', true);
      this.bgCtx = this.bgCanvas.getContext('2d', { alpha: true });
      this.cursorCanvas = this.getCanvas('sakura-cursor-canvas', 'sakura-cursor-canvas', false);
      this.cursorCtx = this.cursorCanvas.getContext('2d', { alpha: true });
      this.handleResize();

      for (let i = 0; i < this.maxAmbient; i++) {
        this.ambientPetals.push(new AmbientPetal(this.width, this.height, true));
      }

      window.addEventListener('resize', () => this.handleResize(), { passive: true });
      window.addEventListener('mousemove', (e) => this.handlePointer(e.clientX, e.clientY), { passive: true });
      window.addEventListener('touchmove', (e) => { if (e.touches[0]) this.handlePointer(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
      document.addEventListener('visibilitychange', () => document.hidden ? this.stop() : this.start());
      this.start();
    }
    // Viva: Attaches or creates both canvases, seeds initial petals, and binds resize, mouse, touch, and visibility listeners.
    // Automatically pauses the animation loop when the browser tab is hidden to conserve battery.

    handleResize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      [[this.bgCanvas, this.bgCtx], [this.cursorCanvas, this.cursorCtx]].forEach(([c, ctx]) => {
        c.width = this.width * dpr; c.height = this.height * dpr;
        c.style.width = this.width + 'px'; c.style.height = this.height + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      });
    }
    // Viva: Scales both canvases using devicePixelRatio (capped at 2x) for sharp rendering on Retina displays.
    // Keeps CSS viewport dimensions synced whenever the browser window is resized.

    handlePointer(x, y) {
      const now = performance.now();
      if (this.lastX === null || now - this.lastTime > 300) {
        this.lastX = x; this.lastY = y; this.lastTime = now;
        this.spawnTrail(x, y, 0, 0, 0, 0);
        return;
      }

      const dx = x - this.lastX, dy = y - this.lastY;
      const dist = Math.hypot(dx, dy), dt = Math.max(now - this.lastTime, 1);
      const vx = (dx / dt) * 16.6, vy = (dy / dt) * 16.6;
      const nx = dist > 0.001 ? -dy / dist : 0, ny = dist > 0.001 ? dx / dist : 0;

      if (dist / dt > 0.2) {
        this.targetBreezeX = Math.max(Math.min(dx * 0.015, 1.8), -1.8);
        this.targetBreezeY = Math.max(Math.min(dy * 0.01, 1.2), -0.8);
      }

      if (dist >= this.stepDist) {
        const steps = Math.min(Math.floor(dist / this.stepDist), 15);
        for (let i = 1; i <= steps; i++) this.spawnTrail(this.lastX + dx * (i / steps), this.lastY + dy * (i / steps), vx, vy, nx, ny);
        this.lastX = x; this.lastY = y; this.lastTime = now;
      } else if (dist >= 4 && now - this.lastTime > 45) {
        this.spawnTrail(x, y, vx, vy, nx, ny);
        this.lastX = x; this.lastY = y; this.lastTime = now;
      }
    }
    // Viva: Uses Euclidean distance interpolation every 14px so fast cursor flicks never leave gaps in the leaf trail.
    // Also nudges the background ambient breeze vector and handles slow gliding movements smoothly.

    spawnTrail(x, y, vx, vy, nx, ny) {
      if (this.trailParticles.length >= this.maxTrail) this.trailParticles.shift();
      this.trailParticles.push(new TrailParticle(x, y, vx, vy, nx, ny));
    }

    start() {
      if (this.isRunning) return;
      this.isRunning = true;
      const loop = () => {
        if (!this.isRunning) return;
        this.update(); this.draw();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stop() {
      this.isRunning = false;
      if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
    }
    // Viva: Manages the requestAnimationFrame loop and evicts the oldest trail particle when exceeding 110 items.
    // Provides clean start/stop lifecycle hooks for tab visibility changes.

    update() {
      this.breezeX += (this.targetBreezeX - this.breezeX) * 0.05;
      this.breezeY += (this.targetBreezeY - this.breezeY) * 0.05;
      this.targetBreezeX *= 0.94; this.targetBreezeY *= 0.94;
      this.ambientPetals.forEach((p) => p.update(this.width, this.height, this.breezeX, this.breezeY));
      this.trailParticles = this.trailParticles.filter((p) => p.update());
    }

    draw() {
      this.bgCtx.clearRect(0, 0, this.width, this.height);
      this.ambientPetals.forEach((p) => p.draw(this.bgCtx));
      this.cursorCtx.clearRect(0, 0, this.width, this.height);
      this.trailParticles.forEach((p) => p.draw(this.cursorCtx));
    }
    // Viva: Updates physics for all ambient and trail particles, filtering out expired leaves each frame.
    // Clears and redraws both the backdrop canvas and foreground cursor canvas in synchronized passes.
  }

  const boot = () => new SakuraSystem();
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', boot) : boot();
  // Viva: Boots the SakuraSystem once the DOM is parsed so both canvases initialize without blocking page load.
  // Self-contained IIFE keeps all classes and constants private from the global scope.
})();
