// Turkey Run — Game: states, physics, spawning, collisions, HUD and stages.
// The turkey auto-runs; the player jumps, ducks and grabs corn while the
// farmer closes in. Reach 1000 m to escape; three stumbles and you are caught.
import { SoundEngine } from './audio.js';
import {
  drawTurkey, drawFarmer, drawOven, drawKnife, drawCorn, drawFeather,
  drawHayBale, drawFence, drawScenery,
} from './art.js';

export const WORLD = {
  width: 960,
  height: 540,
  groundY: 470,
  goalDistance: 1000,
  turkeyX: 180,
};

const STAGE_NAMES = ['1 · THE FARMYARD', '2 · THE BARNYARD', '3 · THE KITCHEN'];
const STAGE_AT = [0, 350, 700];

function stageFor(distance) {
  if (distance >= STAGE_AT[2]) return 2;
  if (distance >= STAGE_AT[1]) return 1;
  return 0;
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function rand(lo, hi) { return lo + Math.random() * (hi - lo); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

export class Game {
  constructor(canvas, sound) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sound = sound || new SoundEngine();
    this.state = 'title'; // title | play | paused | caught | escaped
    this.time = 0;
    this.highScore = 0;
    try { this.highScore = Number(localStorage.getItem('turkey-run-high') || 0) || 0; } catch { /* storage unavailable */ }
    this.resetRun();
    this.leaves = [];
    for (let i = 0; i < 26; i++) this.leaves.push(this.newLeaf(true));
    this.flash = 0;
    this.shake = 0;
    this.announce = '';
    this.announceT = 0;
    this.stepSoundAt = 0;
  }

  newLeaf(anywhere = false) {
    return {
      x: rand(0, WORLD.width),
      y: anywhere ? rand(-20, WORLD.height) : rand(-30, -5),
      s: rand(4, 9),
      vy: rand(18, 42),
      sway: rand(0.6, 1.6),
      phase: rand(0, Math.PI * 2),
      color: pick(['#d97b2d', '#c96a1e', '#e8b13c', '#a8641a']),
    };
  }

  resetRun() {
    this.distance = 0;
    this.score = 0;
    this.stumbles = 0; // 3 stumbles = caught
    this.speed = 300;
    this.scroll = 0;
    this.turkey = { y: WORLD.groundY, vy: 0, jumping: false, ducking: false, runPhase: 0, invuln: 0 };
    this.obstacles = [];
    this.pickups = [];
    this.particles = [];
    this.spawnIn = 1.1;
    this.knifeFall = null;
    this.farmerGrab = 0;
    this.lastStage = 0;
    this.announce = '';
    this.announceT = 0;
  }

  startRun() {
    this.resetRun();
    this.state = 'play';
    this.sound.ensure();
    this.sound.gobble();
    this.sound.startMusic();
  }

  togglePause() {
    if (this.state === 'play') { this.state = 'paused'; this.sound.stopMusic(); }
    else if (this.state === 'paused') { this.state = 'play'; this.sound.startMusic(); }
  }

  // --- spawning ------------------------------------------------------------
  spawnObstacle() {
    const stage = stageFor(this.distance);
    const kinds = stage === 0
      ? ['hay', 'hay', 'fence', 'knife-swing', 'corn-row']
      : stage === 1
        ? ['hay', 'fence', 'knife-swing', 'knife-fall', 'oven', 'corn-row']
        : ['oven', 'oven', 'knife-swing', 'knife-fall', 'fence', 'corn-row'];
    const kind = pick(kinds);
    const x = WORLD.width + 60;
    if (kind === 'corn-row') {
      const y = Math.random() < 0.5 ? WORLD.groundY - 30 : WORLD.groundY - 130;
      for (let i = 0; i < 4; i++) this.pickups.push({ kind: 'corn', x: x + i * 42, y, taken: false });
      return;
    }
    if (kind === 'knife-fall') {
      this.knifeFall = { x: x + 120, y: -60, vy: 0, state: 'falling', warned: false };
      return;
    }
    const base = { kind, x, passed: false };
    if (kind === 'hay') Object.assign(base, { w: 56, h: 52 });
    if (kind === 'fence') Object.assign(base, { w: 90, h: 64 });
    if (kind === 'oven') Object.assign(base, { w: 96, h: 118 });
    if (kind === 'knife-swing') Object.assign(base, { w: 46, h: 96, swing: rand(0, Math.PI * 2), swingSpeed: rand(2.2, 3.2) });
    this.obstacles.push(base);
    // Sometimes a corn trail arcs over a jumpable obstacle.
    if (kind !== 'knife-swing' && Math.random() < 0.55) {
      for (let i = -1; i <= 1; i++) {
        this.pickups.push({ kind: 'corn', x: x + 10 + i * 40, y: WORLD.groundY - 160 + Math.abs(i) * 18, taken: false });
      }
    }
    // Rare golden feather: buys back one stumble.
    if (Math.random() < 0.09) {
      this.pickups.push({ kind: 'feather', x: x + 190, y: WORLD.groundY - 110, taken: false });
    }
  }

  // --- input ---------------------------------------------------------------
  jump() {
    if (this.state !== 'play') return;
    if (!this.turkey.jumping) {
      this.turkey.vy = -640;
      this.turkey.jumping = true;
      this.sound.jump();
      this.puff(this.turkey.x || WORLD.turkeyX, WORLD.groundY, 5);
    }
  }

  setDucking(down) {
    if (this.state === 'play') this.turkey.ducking = down;
  }

  // --- particles -----------------------------------------------------------
  puff(x, y, n) {
    for (let i = 0; i < n; i++) {
      this.particles.push({ x: x + rand(-8, 8), y: y + rand(-4, 4), vx: rand(-40, 10), vy: rand(-50, -5), life: rand(0.3, 0.6), t: 0, size: rand(3, 7), color: '#d8c9a8' });
    }
  }

  feathers(x, y, n) {
    for (let i = 0; i < n; i++) {
      this.particles.push({ x, y, vx: rand(-90, 90), vy: rand(-140, -30), life: rand(0.6, 1.1), t: 0, size: rand(4, 8), color: pick(['#b57708', '#8b5a2b', '#e8b13c']) });
    }
  }

  // --- update --------------------------------------------------------------
  update(dt) {
    this.time += dt;
    // Falling leaves drift everywhere, in every state.
    for (const leaf of this.leaves) {
      leaf.y += leaf.vy * dt;
      leaf.x += Math.sin(this.time * leaf.sway + leaf.phase) * 30 * dt;
      if (leaf.y > WORLD.height + 10) Object.assign(leaf, this.newLeaf());
    }
    for (const p of this.particles) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; }
    this.particles = this.particles.filter((p) => p.t < p.life);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2.2);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);
    if (this.announceT > 0) this.announceT -= dt;

    if (this.state !== 'play') {
      // The farmer keeps creeping forward on the caught screen.
      if (this.state === 'caught') this.farmerGrab = Math.min(1, this.farmerGrab + dt * 0.4);
      return;
    }

    const stage = stageFor(this.distance);
    if (stage !== this.lastStage) {
      this.lastStage = stage;
      this.announce = stage === 1 ? 'INTO THE BARNYARD!' : 'THE KITCHEN — DODGE THE OVEN!';
      this.announceT = 2.2;
      this.sound.gobble();
    }

    // Speed grows with distance: 300 -> 560 px/s.
    this.speed = 300 + Math.min(260, this.distance * 0.26);
    const dx = this.speed * dt;
    this.distance += dx / 34; // ~34 px per metre
    this.score += dx * 0.02;
    this.scroll += dx;

    // Turkey physics.
    const t = this.turkey;
    t.runPhase += dt * (t.jumping ? 6 : 13);
    if (t.invuln > 0) t.invuln -= dt;
    if (t.jumping) {
      t.vy += 1750 * dt;
      t.y += t.vy * dt;
      if (t.y >= WORLD.groundY) {
        t.y = WORLD.groundY;
        t.jumping = false;
        t.vy = 0;
        this.sound.land();
        this.puff(WORLD.turkeyX, WORLD.groundY, 6);
      }
    }
    // Farmer's footsteps get louder as he closes in.
    if (this.time - this.stepSoundAt > 0.55) {
      this.stepSoundAt = this.time;
      if (this.stumbles > 0) this.sound.farmerStep();
    }

    // Spawning.
    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      this.spawnObstacle();
      const gap = clamp(rand(0.95, 1.5) - stage * 0.12 - this.distance * 0.00012, 0.62, 1.5);
      this.spawnIn = gap;
    }

    // Move obstacles and pickups.
    for (const o of this.obstacles) {
      o.x -= dx;
      if (o.kind === 'knife-swing') o.swing += o.swingSpeed * dt;
    }
    this.obstacles = this.obstacles.filter((o) => o.x > -160);
    for (const p of this.pickups) p.x -= dx;
    this.pickups = this.pickups.filter((p) => p.x > -60 && !p.taken);

    // Falling knife: telegraphs, drops, sticks in the ground as a hurdle.
    if (this.knifeFall) {
      const k = this.knifeFall;
      if (k.state === 'falling') {
        k.vy += 2600 * dt;
        k.y += k.vy * dt;
        if (k.y > WORLD.groundY - 150) {
          k.y = WORLD.groundY - 150;
          k.state = 'stuck';
          this.sound.thud();
          this.shake = 6;
          this.obstacles.push({ kind: 'knife-stuck', x: k.x, w: 30, h: 74, passed: false });
          this.knifeFall = null;
        }
      }
    }

    this.checkCollisions();

    // Escape!
    if (this.distance >= WORLD.goalDistance) {
      this.state = 'escaped';
      this.sound.stopMusic();
      this.sound.escapeFanfare();
      this.saveHighScore();
    }
  }

  checkCollisions() {
    const t = this.turkey;
    const tx = WORLD.turkeyX;
    const tTop = t.y - (t.ducking ? 26 : 52);
    const tBottom = t.y;
    const tLeft = tx - 22;
    const tRight = tx + 24;

    for (const o of this.obstacles) {
      if (o.passed) continue;
      let hit = false;
      let box = null;
      if (o.kind === 'hay') box = { l: o.x - 26, r: o.x + 26, top: WORLD.groundY - 52, bot: WORLD.groundY };
      else if (o.kind === 'fence') box = { l: o.x, r: o.x + o.w, top: WORLD.groundY - 64, bot: WORLD.groundY };
      else if (o.kind === 'oven') box = { l: o.x + 4, r: o.x + o.w - 4, top: WORLD.groundY - 118, bot: WORLD.groundY };
      else if (o.kind === 'knife-stuck') box = { l: o.x - 8, r: o.x + 8, top: WORLD.groundY - 74, bot: WORLD.groundY };
      else if (o.kind === 'knife-swing') {
        // The blade hangs from above and swings; duck under it.
        const swingX = o.x + Math.sin(o.swing) * 46;
        const bladeTop = WORLD.groundY - 150;
        const bladeBot = WORLD.groundY - 150 + 96;
        if (!t.ducking && tTop < bladeBot && tBottom > bladeTop && swingX > tLeft - 8 && swingX < tRight + 8) hit = true;
      }
      if (box && tRight > box.l && tLeft < box.r && tBottom > box.top && tTop < box.bot) hit = true;
      if (hit) {
        o.passed = true;
        this.stumble();
      } else if (o.x + (o.w || 50) < tLeft) {
        o.passed = true;
        this.score += 15; // cleared it cleanly
      }
    }

    // Pickups.
    for (const p of this.pickups) {
      if (p.taken) continue;
      const ddx = p.x - tx;
      const ddy = p.y - (t.y - 26);
      if (Math.abs(ddx) < 34 && Math.abs(ddy) < 40) {
        p.taken = true;
        if (p.kind === 'corn') {
          this.score += 25;
          this.sound.corn();
          this.puff(p.x, p.y, 4);
        } else {
          this.stumbles = Math.max(0, this.stumbles - 1);
          this.score += 50;
          this.sound.feather();
          this.announce = 'GOLDEN FEATHER! The farmer falls back!';
          this.announceT = 1.8;
        }
      }
    }

    // A falling knife landing on the turkey.
    if (this.knifeFall && this.knifeFall.state === 'falling') {
      const k = this.knifeFall;
      if (Math.abs(k.x - tx) < 30 && k.y + 44 > tTop && k.y < tBottom) {
        this.knifeFall = null;
        this.stumble();
      }
    }
  }

  stumble() {
    const t = this.turkey;
    if (t.invuln > 0) return;
    t.invuln = 1.2;
    this.stumbles += 1;
    this.flash = 0.8;
    this.shake = 12;
    this.sound.thud();
    this.sound.knifeWhoosh();
    this.feathers(WORLD.turkeyX, t.y - 30, 14);
    if (this.stumbles >= 3) {
      this.state = 'caught';
      this.sound.stopMusic();
      this.sound.caughtSting();
      this.saveHighScore();
    } else {
      this.announce = this.stumbles === 1 ? 'OUCH! The farmer is gaining!' : 'CAREFUL! One more hit and you are dinner!';
      this.announceT = 1.8;
    }
  }

  saveHighScore() {
    const finalScore = Math.floor(this.score);
    if (finalScore > this.highScore) {
      this.highScore = finalScore;
      try { localStorage.setItem('turkey-run-high', String(finalScore)); } catch { /* storage unavailable */ }
    }
  }

  // --- rendering -----------------------------------------------------------
  render() {
    const ctx = this.ctx;
    const { width: W, height: H, groundY } = WORLD;
    ctx.save();
    if (this.shake > 0) ctx.translate(rand(-this.shake, this.shake) * 0.3, rand(-this.shake, this.shake) * 0.3);
    const stage = stageFor(this.distance);
    drawScenery(ctx, W, H, groundY, this.scroll, stage, this.time);

    if (this.state === 'title') {
      this.renderTitle(ctx);
    } else if (this.state === 'caught') {
      this.renderCaught(ctx);
    } else if (this.state === 'escaped') {
      this.renderEscaped(ctx);
    } else {
      this.renderRun(ctx, stage);
      if (this.state === 'paused') this.renderPaused(ctx);
    }

    // Leaves on top, everywhere.
    for (const leaf of this.leaves) {
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(Math.sin(this.time * leaf.sway + leaf.phase) * 0.6);
      ctx.fillStyle = leaf.color;
      ctx.fillRect(-leaf.s, -leaf.s / 2, leaf.s * 2, leaf.s);
      ctx.restore();
    }
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(210, 59, 46, ${this.flash * 0.35})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  renderTitle(ctx) {
    const { width: W, groundY } = WORLD;
    // Title card.
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(43, 26, 14, 0.88)';
    roundRect(ctx, W / 2 - 330, 52, 660, 128, 22);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 64px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('TURKEY RUN', W / 2, 112);
    ctx.fillStyle = '#fff7e8';
    ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('Escape Thanksgiving Dinner!', W / 2, 152);
    // Hero turkey and the farmer lurking behind, kept clear of the text.
    drawFarmer(ctx, 800, groundY, 1.05, { running: this.time * 2, grabbing: true });
    drawTurkey(ctx, 170, groundY, 1.35, { running: this.time * 8, flapping: 0.4 });
    // Instructions.
    ctx.fillStyle = 'rgba(43, 26, 14, 0.88)';
    roundRect(ctx, W / 2 - 300, 200, 600, 128, 16);
    ctx.fill();
    ctx.fillStyle = '#ffe9c4';
    ctx.font = '18px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('SPACE / ↑ / click — JUMP over ovens, fences & hay bales', W / 2, 230);
    ctx.fillText('↓ / S — DUCK under the swinging carving knives', W / 2, 258);
    ctx.fillText('Grab corn for points · Golden feathers push the farmer back', W / 2, 286);
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 19px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('Run 1000 m to freedom — 3 stumbles and you are dinner!', W / 2, 316);
    ctx.fillStyle = '#fff7e8';
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    const pulse = 0.7 + Math.sin(this.time * 4) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillText('▶ Press SPACE or click START to run!', W / 2, 396);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffd28a';
    ctx.font = '17px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`Best score: ${this.highScore}`, W / 2, 428);
  }

  renderRun(ctx, stage) {
    const { width: W, groundY } = WORLD;
    const t = this.turkey;

    // Falling-knife warning shadow.
    if (this.knifeFall) {
      const k = this.knifeFall;
      ctx.fillStyle = 'rgba(210, 59, 46, 0.35)';
      ctx.beginPath(); ctx.ellipse(k.x, groundY + 4, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d23b2e';
      ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ KNIFE!', k.x, groundY - 170);
      drawKnife(ctx, k.x, k.y, 1.15, 0.12);
    }

    // Pickups.
    for (const p of this.pickups) {
      if (p.kind === 'corn') drawCorn(ctx, p.x, p.y, 1, Math.sin(this.time * 5 + p.x * 0.05) * 4);
      else drawFeather(ctx, p.x, p.y, 1.1, Math.sin(this.time * 5 + p.x * 0.05) * 5);
    }

    // Obstacles.
    for (const o of this.obstacles) {
      if (o.kind === 'hay') drawHayBale(ctx, o.x, groundY - 26, 1);
      else if (o.kind === 'fence') drawFence(ctx, o.x, groundY, o.w, o.h);
      else if (o.kind === 'oven') drawOven(ctx, o.x, groundY - o.h, o.w, o.h);
      else if (o.kind === 'knife-stuck') drawKnife(ctx, o.x, groundY - 74, 1, 0.06);
      else if (o.kind === 'knife-swing') {
        const swingX = o.x + Math.sin(o.swing) * 46;
        const topY = groundY - 150;
        drawKnife(ctx, swingX, topY + 48, 1, Math.sin(o.swing) * 0.35, true);
      }
    }

    // The farmer, chasing from the left. He closes in with every stumble.
    const farmerGap = 150 - this.stumbles * 52 - this.farmerGrab * 20;
    const farmerX = WORLD.turkeyX - farmerGap;
    drawFarmer(ctx, farmerX, groundY, 1.0, { running: this.time * 14, grabbing: this.stumbles > 0 });
    if (this.stumbles > 0) {
      ctx.fillStyle = '#d23b2e';
      ctx.font = 'bold 17px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HE IS RIGHT BEHIND YOU!', farmerX + 30, groundY - 150);
    }

    // The turkey.
    const blink = t.invuln > 0 && Math.floor(this.time * 12) % 2 === 0;
    if (!blink) {
      drawTurkey(ctx, WORLD.turkeyX, t.y, 1.05, {
        running: t.runPhase,
        ducking: t.ducking,
        flapping: t.jumping ? 1 : 0,
      });
    }

    // Particles.
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    this.renderHud(ctx, stage);
  }

  renderHud(ctx, stage) {
    const { width: W } = WORLD;
    // Top bar.
    ctx.fillStyle = 'rgba(43, 26, 14, 0.72)';
    roundRect(ctx, 12, 10, W - 24, 52, 12);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`SCORE ${Math.floor(this.score)}`, 28, 44);
    ctx.fillStyle = '#fff7e8';
    ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`DISTANCE ${Math.floor(this.distance)} / ${WORLD.goalDistance} m`, 250, 43);
    // Progress bar to freedom.
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(ctx, 520, 26, 180, 14, 7);
    ctx.fill();
    ctx.fillStyle = '#7dc24a';
    const prog = clamp(this.distance / WORLD.goalDistance, 0, 1);
    roundRect(ctx, 520, 26, Math.max(14, 180 * prog), 14, 7);
    ctx.fill();
    ctx.fillStyle = '#fff7e8';
    ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('FREEDOM', 706, 39);
    // Lives: three little turkeys; lost ones go grey.
    ctx.textAlign = 'right';
    ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#ffe9c4';
    ctx.fillText('LIVES', W - 132, 43);
    for (let i = 0; i < 3; i++) {
      const alive = i >= this.stumbles;
      ctx.globalAlpha = alive ? 1 : 0.25;
      drawTurkey(ctx, W - 106 + i * 30, 46, 0.32, { running: 0 });
      ctx.globalAlpha = 1;
    }
    ctx.textAlign = 'left';
    // Stage tag.
    ctx.fillStyle = 'rgba(43, 26, 14, 0.6)';
    roundRect(ctx, 12, 70, 210, 28, 9);
    ctx.fill();
    ctx.fillStyle = '#ffd28a';
    ctx.font = 'bold 16px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(STAGE_NAMES[stage], 24, 89);
    // Announcement banner.
    if (this.announceT > 0) {
      ctx.globalAlpha = clamp(this.announceT, 0, 1);
      ctx.fillStyle = 'rgba(43, 26, 14, 0.75)';
      const aw = ctx.measureText(this.announce).width + 44;
      roundRect(ctx, W / 2 - aw / 2, 108, aw, 40, 12);
      ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 21px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.announce, W / 2, 135);
      ctx.textAlign = 'left';
      ctx.globalAlpha = 1;
    }
  }

  renderPaused(ctx) {
    const { width: W, height: H } = WORLD;
    ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 52px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('PAUSED', W / 2, H / 2 - 10);
    ctx.fillStyle = '#fff7e8';
    ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('Press P or click to keep running', W / 2, H / 2 + 34);
  }

  renderCaught(ctx) {
    const { width: W, height: H, groundY } = WORLD;
    ctx.fillStyle = 'rgba(20, 12, 6, 0.74)';
    ctx.fillRect(0, 0, W, H);
    // The farmer holds the turkey up by the legs.
    drawFarmer(ctx, W / 2 + 150, groundY - 10, 1.2, { grabbing: true });
    ctx.save();
    ctx.translate(W / 2 + 62, groundY - 160);
    ctx.rotate(Math.PI);
    drawTurkey(ctx, 0, 0, 1.0, { running: 0 });
    ctx.restore();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff6b5e';
    ctx.font = 'bold 60px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('CAUGHT!', W / 2, 130);
    ctx.fillStyle = '#fff7e8';
    ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('The farmer got his Thanksgiving dinner…', W / 2, 176);
    ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`You ran ${Math.floor(this.distance)} m  ·  Score ${Math.floor(this.score)}  ·  Best ${this.highScore}`, W / 2, 216);
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    const pulse = 0.7 + Math.sin(this.time * 4) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillText('Press SPACE or click RESTART to run again!', W / 2, 262);
    ctx.globalAlpha = 1;
  }

  renderEscaped(ctx) {
    const { width: W, height: H } = WORLD;
    ctx.fillStyle = 'rgba(20, 60, 20, 0.68)';
    ctx.fillRect(0, 0, W, H);
    // Confetti.
    for (let i = 0; i < 40; i++) {
      const cx = ((i * 97 + this.time * 40) % (W + 40)) - 20;
      const cy = ((i * 61 + this.time * 90) % (H + 40)) - 20;
      ctx.fillStyle = ['#ffd23e', '#ff6b5e', '#7dc24a', '#4a90d9'][i % 4];
      ctx.fillRect(cx, cy, 8, 5);
    }
    drawTurkey(ctx, W / 2 - 180, WORLD.groundY - 10, 1.5, { running: this.time * 8, flapping: 0.8 });
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7dc24a';
    ctx.font = 'bold 60px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('ESCAPED!', W / 2, 130);
    ctx.fillStyle = '#fff7e8';
    ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('1000 m of freedom — no Thanksgiving dinner for you!', W / 2, 176);
    ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`Final score ${Math.floor(this.score)}  ·  Best ${this.highScore}`, W / 2, 216);
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    const pulse = 0.7 + Math.sin(this.time * 4) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.fillText('Press SPACE or click RESTART to run again!', W / 2, 262);
    ctx.globalAlpha = 1;
  }

  // --- screenshot presets --------------------------------------------------
  // ?shot=start|play|caught|escaped renders a fixed, readable scene for the
  // screenshots: real frames of this game's own code, no mocks.
  applyShotPreset(shot) {
    if (shot === 'start') {
      this.state = 'title';
    } else if (shot === 'play') {
      this.resetRun();
      this.state = 'play';
      this.distance = 428;
      this.score = 365;
      this.scroll = 4200;
      this.lastStage = 1;
      this.turkey.y = WORLD.groundY - 95;
      this.turkey.jumping = true;
      this.turkey.vy = -180;
      this.turkey.runPhase = 2.1;
      this.stumbles = 1;
      this.obstacles = [
        { kind: 'oven', x: 640, w: 96, h: 118, passed: false },
        { kind: 'hay', x: 820, w: 56, h: 52, passed: false },
        { kind: 'knife-swing', x: 470, w: 46, h: 96, swing: 0.6, swingSpeed: 0, passed: false },
      ];
      this.pickups = [
        { kind: 'corn', x: 300, y: WORLD.groundY - 130, taken: false },
        { kind: 'corn', x: 345, y: WORLD.groundY - 130, taken: false },
        { kind: 'corn', x: 560, y: WORLD.groundY - 30, taken: false },
        { kind: 'feather', x: 880, y: WORLD.groundY - 110, taken: false },
      ];
      // Freeze the action for a clean shot: update loop still runs, but the
      // preset is re-applied each frame by main.js while ?shot=play holds.
      this.frozen = true;
    } else if (shot === 'caught') {
      this.resetRun();
      this.state = 'caught';
      this.distance = 512;
      this.score = 480;
      this.stumbles = 3;
      this.farmerGrab = 1;
      this.saveHighScore();
    } else if (shot === 'escaped') {
      this.resetRun();
      this.state = 'escaped';
      this.distance = 1000;
      this.score = 1240;
      this.saveHighScore();
    }
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
