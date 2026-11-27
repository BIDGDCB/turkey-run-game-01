// Turkey Run — Main: boot, input (keyboard + mouse + touch), game loop,
// and the ?shot= presets used to take the entry's screenshots.
import { Game, WORLD } from './game.js';
import { SoundEngine } from './audio.js';

const canvas = document.getElementById('game');
const btnStart = document.getElementById('btn-start');
const btnRestart = document.getElementById('btn-restart');
const btnMute = document.getElementById('btn-mute');

const sound = new SoundEngine();
const game = new Game(canvas, sound);
// Exposed for automated smoke tests and debugging only.
window.__turkeyRun = game;

function syncButtons() {
  const running = game.state === 'play' || game.state === 'paused';
  const over = game.state === 'caught' || game.state === 'escaped';
  btnStart.hidden = running || over;
  btnRestart.hidden = !over;
  btnMute.textContent = sound.muted ? '🔇 Sound: Off' : '🔊 Sound: On';
}

function startGame() {
  sound.ensure();
  sound.click();
  game.startRun();
  syncButtons();
}

function restartGame() {
  sound.ensure();
  sound.click();
  game.startRun();
  syncButtons();
}

btnStart.addEventListener('click', startGame);
btnRestart.addEventListener('click', restartGame);
btnMute.addEventListener('click', () => {
  sound.ensure();
  sound.setMuted(!sound.muted);
  syncButtons();
});

// Keyboard.
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const code = e.code;
  if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
    e.preventDefault();
    sound.ensure();
    if (game.state === 'title' || game.state === 'caught' || game.state === 'escaped') startGame();
    else game.jump();
  } else if (code === 'ArrowDown' || code === 'KeyS') {
    e.preventDefault();
    game.setDucking(true);
  } else if (code === 'KeyP') {
    game.togglePause();
    syncButtons();
  } else if (code === 'KeyM') {
    sound.ensure();
    sound.setMuted(!sound.muted);
    syncButtons();
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowDown' || e.code === 'KeyS') game.setDucking(false);
});

// Mouse / touch: click the canvas to jump; on the title or end screens a
// click starts (or restarts) the run.
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  sound.ensure();
  if (game.state === 'title' || game.state === 'caught' || game.state === 'escaped') {
    startGame();
  } else if (game.state === 'paused') {
    game.togglePause();
    syncButtons();
  } else {
    game.jump();
  }
});

// Screenshot presets: ?shot=start|play|caught|escaped renders a fixed scene
// of the game's own code. The play shot is frozen so the frame stays put.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  game.applyShotPreset(shot);
  syncButtons();
}

// Game loop. The buttons follow the state, including states the game
// reaches on its own (caught / escaped), not only button presses.
let last = performance.now();
let lastState = game.state;
function frame(now) {
  let dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (shot === 'play') dt = 0; // frozen frame for the screenshot
  game.update(dt);
  game.render();
  if (game.state !== lastState) {
    lastState = game.state;
    syncButtons();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
syncButtons();
