// Turkey Run — Art: every sprite is drawn with canvas paths, no image files.
// Palette: warm Thanksgiving autumn — browns, oranges, cream and barn red.
export const PALETTE = {
  skyTop: '#f9b64f', skyMid: '#f7c873', skyBottom: '#f2a65a',
  kitchenTop: '#e8a34c', kitchenBottom: '#c97b2d',
  ground: '#8a5a2b', grass: '#7da05c', dirt: '#a06a35',
  turkeyBody: '#8b5a2b', turkeyWing: '#6e451f', turkeyHead: '#e8b48a',
  wattle: '#d23b2e', beak: '#e8912d', feather: '#b57708',
  farmerShirt: '#4a6fa5', farmerOveralls: '#3b5b8c', farmerSkin: '#f0c08a',
  farmerHat: '#7a5a2e', ovenBody: '#5d6670', ovenFire: '#ff7b1c',
  knifeBlade: '#dfe6ec', knifeHandle: '#5a3a1c', corn: '#ffd23e',
};

function ellipse(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }

// The hero: a plump brown turkey with a fanned tail, mid-stride.
export function drawTurkey(ctx, x, y, scale, opts = {}) {
  const { running = 0, ducking = false, flapping = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (ducking) ctx.scale(1.25, 0.72);

  // Tail feather fan.
  const fan = [ -52, -32, -12, 8, 28 ];
  ctx.fillStyle = '#a8641a';
  fan.forEach((a, i) => {
    ctx.save();
    ctx.rotate((a * Math.PI) / 180);
    ctx.fillStyle = i % 2 ? '#c07f1e' : '#a8641a';
    ellipse(ctx, -26, -16, 7, 22);
    ctx.fillStyle = '#7c4a12';
    ellipse(ctx, -26, -30, 3.5, 8);
    ctx.restore();
  });

  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, 0, 0, 26, 21);
  ctx.fillStyle = PALETTE.turkeyWing;
  const wingSwing = Math.sin(running) * 6;
  ctx.save();
  ctx.translate(-4, -2);
  ctx.rotate(-0.5 + wingSwing * 0.03);
  ellipse(ctx, 0, 0, 15, 9);
  ctx.restore();

  // Legs, alternating while running.
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const legA = Math.sin(running) * 9;
  const legB = -Math.sin(running) * 9;
  ctx.beginPath(); ctx.moveTo(-6, 16); ctx.lineTo(-6 + legA, 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, 16); ctx.lineTo(6 + legB, 30); ctx.stroke();

  // Neck and head.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.fillRect(14, -30, 10, 26);
  ctx.fillStyle = PALETTE.turkeyHead;
  ellipse(ctx, 22, -34, 11, 10);
  // Wattle and snood.
  ctx.fillStyle = PALETTE.wattle;
  ellipse(ctx, 30, -26, 4, 7);
  ellipse(ctx, 26, -44, 2.5, 5);
  // Beak.
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath(); ctx.moveTo(30, -37); ctx.lineTo(40, -33); ctx.lineTo(30, -30); ctx.closePath(); ctx.fill();
  // Eye, wide with panic.
  ctx.fillStyle = '#fff';
  ellipse(ctx, 25, -37, 3.4, 3.4);
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, 26.2, -37, 1.8, 1.8);
  // Flapping wing hint when jumping.
  if (flapping > 0) {
    ctx.fillStyle = PALETTE.turkeyWing;
    ctx.save();
    ctx.translate(-8, -14);
    ctx.rotate(-0.9 - flapping * 0.4);
    ellipse(ctx, 0, -12, 7, 16);
    ctx.restore();
  }
  ctx.restore();
}

// The farmer: overalls, straw hat, red face, pitchfork in hand.
export function drawFarmer(ctx, x, y, scale, opts = {}) {
  const { running = 0, grabbing = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const legSwing = Math.sin(running) * 10;
  // Legs.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(-6 + legSwing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -34); ctx.lineTo(6 - legSwing, 0); ctx.stroke();
  // Body: shirt + overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-16, -72, 32, 40);
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-14, -48, 28, 16);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(-14, -40, 28, 4);
  // Arms reaching forward (he wants that turkey).
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  const reach = grabbing ? 16 : 8;
  ctx.beginPath(); ctx.moveTo(12, -64); ctx.lineTo(30 + reach, -52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -56); ctx.lineTo(28 + reach, -44); ctx.stroke();
  // Hands.
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, 31 + reach, -52, 5, 5);
  ellipse(ctx, 29 + reach, -44, 5, 5);
  // Head.
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, 2, -84, 13, 13);
  // Angry moustache and brows.
  ctx.fillStyle = '#5a3a1c';
  ctx.fillRect(-6, -78, 16, 3);
  ctx.fillRect(-8, -92, 7, 2.5);
  ctx.fillRect(4, -92, 7, 2.5);
  ctx.fillStyle = '#fff';
  ellipse(ctx, -3, -88, 2.6, 2.6);
  ellipse(ctx, 7, -88, 2.6, 2.6);
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, -2.4, -88, 1.3, 1.3);
  ellipse(ctx, 7.6, -88, 1.3, 1.3);
  // Straw hat.
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, 2, -94, 20, 5);
  ctx.beginPath(); ctx.ellipse(2, -98, 11, 7, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#a33b2e';
  ctx.fillRect(-9, -97, 22, 3);
  // Pitchfork leaning on his shoulder.
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-18, -60); ctx.lineTo(-30, -110); ctx.stroke();
  ctx.strokeStyle = '#c8ccd2';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-30, -110); ctx.lineTo(-34, -122); ctx.moveTo(-30, -110); ctx.lineTo(-30, -123); ctx.moveTo(-30, -110); ctx.lineTo(-26, -122); ctx.stroke();
  ctx.restore();
}

// The dreaded oven: a big steel box with a glowing door and fire inside.
export function drawOven(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  // Body.
  ctx.fillStyle = PALETTE.ovenBody;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#767f89';
  ctx.fillRect(0, 0, w, 10);
  // Glowing window.
  const flicker = 0.75 + Math.random() * 0.25;
  ctx.fillStyle = `rgba(255, ${Math.floor(110 + 40 * flicker)}, 20, ${flicker})`;
  ctx.fillRect(w * 0.14, h * 0.3, w * 0.72, h * 0.42);
  ctx.strokeStyle = '#3a4046';
  ctx.lineWidth = 4;
  ctx.strokeRect(w * 0.14, h * 0.3, w * 0.72, h * 0.42);
  ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.3); ctx.lineTo(w * 0.5, h * 0.72); ctx.stroke();
  // Dials and handle.
  ctx.fillStyle = '#2c3136';
  for (let i = 0; i < 3; i++) { ellipse(ctx, w * (0.25 + i * 0.25), h * 0.14, 5, 5); }
  ctx.strokeStyle = '#c8ccd2';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(w * 0.1, h * 0.24); ctx.lineTo(w * 0.9, h * 0.24); ctx.stroke();
  // Warning sign: a little turkey silhouette with a red cross.
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(w * 0.36, h * 0.78, w * 0.28, h * 0.16);
  ctx.strokeStyle = '#d23b2e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(w * 0.38, h * 0.8); ctx.lineTo(w * 0.62, h * 0.92); ctx.moveTo(w * 0.62, h * 0.8); ctx.lineTo(w * 0.38, h * 0.92); ctx.stroke();
  // Heat shimmer lines.
  ctx.strokeStyle = 'rgba(255, 140, 40, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const hx = w * (0.25 + i * 0.25);
    ctx.beginPath();
    ctx.moveTo(hx, -6);
    ctx.quadraticCurveTo(hx + 5, -16, hx, -26);
    ctx.stroke();
  }
  ctx.restore();
}

// A carving knife: long silver blade, dark handle. Drawn pointing down when falling,
// or hanging from a string when swinging.
export function drawKnife(ctx, x, y, scale, angle = 0, hanging = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  if (hanging) {
    ctx.strokeStyle = '#d8c9a8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(0, -34); ctx.stroke();
  }
  // Handle.
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-4, -34, 8, 20);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(-4, -16, 8, 3);
  // Blade.
  const grad = ctx.createLinearGradient(-6, 0, 6, 0);
  grad.addColorStop(0, '#9aa5ad');
  grad.addColorStop(0.5, '#eef3f6');
  grad.addColorStop(1, '#9aa5ad');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-6, -14);
  ctx.lineTo(6, -14);
  ctx.lineTo(6, 34);
  ctx.lineTo(0, 44);
  ctx.lineTo(-6, 34);
  ctx.closePath();
  ctx.fill();
  // Glint.
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-2, -10); ctx.lineTo(-2, 30); ctx.stroke();
  ctx.restore();
}

// An ear of corn, the turkey's favourite snack.
export function drawCorn(ctx, x, y, scale, bob = 0) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5f9e3f';
  ctx.beginPath(); ctx.moveTo(-12, 8); ctx.quadraticCurveTo(-20, -6, -8, -12); ctx.lineTo(-4, 6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(12, 8); ctx.quadraticCurveTo(20, -6, 8, -12); ctx.lineTo(4, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.corn;
  ellipse(ctx, 0, 0, 9, 15);
  ctx.strokeStyle = '#d9a400';
  ctx.lineWidth = 1;
  for (let r = -2; r <= 2; r++) {
    ctx.beginPath(); ctx.moveTo(-7, r * 5); ctx.lineTo(7, r * 5); ctx.stroke();
  }
  ctx.restore();
}

// A golden feather: restores one step of distance from the farmer.
export function drawFeather(ctx, x, y, scale, bob = 0) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  ctx.rotate(Math.sin(bob * 0.1) * 0.2);
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.quadraticCurveTo(12, -8, 8, 8);
  ctx.quadraticCurveTo(4, 18, 0, 20);
  ctx.quadraticCurveTo(-4, 18, -8, 8);
  ctx.quadraticCurveTo(-12, -8, 0, -18);
  ctx.fill();
  ctx.strokeStyle = '#c07f1e';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 18); ctx.stroke();
  ctx.restore();
}

export function drawHayBale(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#d9a83e';
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b5852a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8a6a20';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 19, Math.sin(a) * 19);
    ctx.lineTo(Math.cos(a) * 25, Math.sin(a) * 25);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFence(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(0, -h * 0.35, w, 7);
  ctx.fillRect(0, -h * 0.7, w, 7);
  for (let px = 4; px < w; px += 22) {
    ctx.fillRect(px, -h, 8, h);
    ctx.beginPath();
    ctx.moveTo(px, -h);
    ctx.lineTo(px + 4, -h - 8);
    ctx.lineTo(px + 8, -h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Background scenery for the three stages. stage: 0 farmyard, 1 barnyard, 2 kitchen.
export function drawScenery(ctx, W, H, groundY, scroll, stage, time) {
  ctx.save();
  if (stage === 2) {
    // Kitchen: warm tiled wall, window, hanging pots.
    const g = ctx.createLinearGradient(0, 0, 0, groundY);
    g.addColorStop(0, PALETTE.kitchenTop);
    g.addColorStop(1, PALETTE.kitchenBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, groundY);
    ctx.strokeStyle = 'rgba(120, 60, 10, 0.25)';
    ctx.lineWidth = 2;
    for (let ty = 40; ty < groundY; ty += 56) { ctx.beginPath(); ctx.moveTo(0, ty); ctx.lineTo(W, ty); ctx.stroke(); }
    for (let tx = 0; tx < W; tx += 56) { ctx.beginPath(); ctx.moveTo(tx, 0); ctx.lineTo(tx, groundY); ctx.stroke(); }
    // Window with the farm outside.
    ctx.fillStyle = '#7ec8e3';
    ctx.fillRect(640, 60, 190, 150);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(628, 48, 214, 12);
    ctx.fillRect(628, 210, 214, 12);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(800, 90, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7da05c';
    ctx.fillRect(640, 180, 190, 30);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(735, 60); ctx.lineTo(735, 210); ctx.moveTo(640, 135); ctx.lineTo(830, 135); ctx.stroke();
    // Hanging pots.
    for (let i = 0; i < 3; i++) {
      const px = 120 + i * 110;
      ctx.strokeStyle = '#5a3a1c';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, 46); ctx.stroke();
      ctx.fillStyle = '#3a4046';
      ctx.beginPath(); ctx.arc(px, 62, 26, 0, Math.PI); ctx.fill();
      ctx.fillRect(px - 26, 56, 52, 8);
    }
  } else {
    // Outdoor stages: autumn sky, sun, drifting clouds, hills, barn and trees.
    const g = ctx.createLinearGradient(0, 0, 0, groundY);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, groundY);
    // Sun.
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(830, 84, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath(); ctx.arc(830, 84, 30, 0, Math.PI * 2); ctx.fill();
    // Clouds.
    ctx.fillStyle = 'rgba(255, 250, 235, 0.9)';
    for (const [cx, cy, s] of [[180, 80, 1], [430, 55, 0.7], [620, 120, 0.85]]) {
      const off = ((cx - scroll * 0.15) % (W + 260) + W + 260) % (W + 260) - 130;
      ellipse(ctx, off, cy, 46 * s, 16 * s);
      ellipse(ctx, off + 30 * s, cy + 4, 34 * s, 13 * s);
      ellipse(ctx, off - 32 * s, cy + 5, 30 * s, 12 * s);
    }
    // Rolling hills.
    ctx.fillStyle = stage === 1 ? '#a8873c' : '#7da05c';
    ctx.beginPath();
    ctx.moveTo(0, groundY - 70);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, groundY - 70 + Math.sin((x + scroll * 0.4) * 0.006) * 22);
    ctx.lineTo(W, groundY);
    ctx.lineTo(0, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = stage === 1 ? '#c9a227' : '#6b8f4e';
    ctx.beginPath();
    ctx.moveTo(0, groundY - 34);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, groundY - 34 + Math.sin((x + scroll * 0.55 + 300) * 0.008) * 14);
    ctx.lineTo(W, groundY);
    ctx.lineTo(0, groundY);
    ctx.closePath();
    ctx.fill();
    // Barn, far in the distance.
    const bx = ((140 - scroll * 0.25) % (W + 400) + W + 400) % (W + 400) - 200;
    ctx.fillStyle = '#a33b2e';
    ctx.fillRect(bx, groundY - 118, 130, 78);
    ctx.fillStyle = '#7a2a20';
    ctx.beginPath(); ctx.moveTo(bx - 8, groundY - 118); ctx.lineTo(bx + 65, groundY - 158); ctx.lineTo(bx + 138, groundY - 118); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(bx + 48, groundY - 84, 34, 44);
    ctx.strokeStyle = '#a33b2e';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(bx + 65, groundY - 84); ctx.lineTo(bx + 65, groundY - 40); ctx.moveTo(bx + 48, groundY - 62); ctx.lineTo(bx + 82, groundY - 62); ctx.stroke();
    // Trees.
    for (const [tx, ts] of [[560, 1], [900, 1.25]]) {
      const ox = ((tx - scroll * 0.5) % (W + 300) + W + 300) % (W + 300) - 150;
      ctx.fillStyle = '#6e451f';
      ctx.fillRect(ox - 6, groundY - 90 * ts, 12, 90 * ts);
      ctx.fillStyle = stage === 1 ? '#c96a1e' : '#d97b2d';
      ctx.beginPath(); ctx.arc(ox, groundY - 110 * ts, 42 * ts, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e8912d';
      ctx.beginPath(); ctx.arc(ox - 26 * ts, groundY - 88 * ts, 26 * ts, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(ox + 26 * ts, groundY - 88 * ts, 26 * ts, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Ground.
  const gg = ctx.createLinearGradient(0, groundY, 0, H);
  if (stage === 2) {
    gg.addColorStop(0, '#b98a52');
    gg.addColorStop(1, '#8a5f30');
  } else {
    gg.addColorStop(0, PALETTE.grass);
    gg.addColorStop(0.25, PALETTE.dirt);
    gg.addColorStop(1, PALETTE.ground);
  }
  ctx.fillStyle = gg;
  ctx.fillRect(0, groundY, W, H - groundY);
  if (stage === 2) {
    ctx.strokeStyle = 'rgba(90, 50, 10, 0.35)';
    ctx.lineWidth = 2;
    for (let tx = -((scroll * 1) % 64); tx < W; tx += 64) {
      ctx.beginPath(); ctx.moveTo(tx, groundY); ctx.lineTo(tx - 30, H); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(0, groundY + 34); ctx.lineTo(W, groundY + 34); ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let i = 0; i < 24; i++) {
      const px = ((i * 173 - scroll) % (W + 40) + W + 40) % (W + 40) - 20;
      ellipse(ctx, px, groundY + 14 + (i % 3) * 16, 14, 4);
    }
  }
  ctx.restore();
}
