import Phaser from 'phaser';
import './style.css';
import { createLaboratory } from './laboratory.js';
import { createAchievements } from './achievements.js';
import { createCodex } from './codex.js';
import { createCameraControls } from './camera.js';
import { capacity } from './mixture-model.js';
import { liquidColor } from './mixture-view.js';

const isMobile = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
document.documentElement.classList.toggle('is-mobile', isMobile);
const achievements = createAchievements(playSound);
const codex = createCodex(kind => laboratory.replayCinematic(kind, 'codex'));
const laboratory = createLaboratory(playSound, achievements, codex);
laboratory.setCameraOnly(isMobile);
const camera = createCameraControls(
  (index, point, gesture) => laboratory.trackHand(index, point, gesture),
  (_enabled, message) => syncMobileGates(message),
);
const shelves = { left: -415, width: 780, tops: [-174, -62] };
const counterTop = 141;

const defaultKeybinds = {
  dropLeft: 'z',
  dropRight: 'x',
  useLeft: 'q',
  useRight: 'e',
  inspect: 'i',
  burner: 'f',
  drain: 'd',
  window: 'v',
  reset: 'r',
};
const keybindMeta = [
  ['dropLeft', 'Soltar mano izquierda'],
  ['dropRight', 'Soltar mano derecha'],
  ['useLeft', 'Usar mano izquierda'],
  ['useRight', 'Usar mano derecha'],
  ['inspect', 'Inspeccionar / leer carta'],
  ['burner', 'Encender / apagar mechero'],
  ['drain', 'Abrir / cerrar drenaje'],
  ['window', 'Abrir / cerrar ventana'],
  ['reset', 'Reiniciar laboratorio'],
];
const defaults = { master: 75, music: 45, effects: 55, muted: false, assisted: false, reducedMotion: false, cameraMirror: false, cameraSwapHands: false };
const settings = { ...defaults, keybinds: { ...defaultKeybinds } };
try {
  const saved = JSON.parse(localStorage.getItem('chemical-settings'));
  if (saved && typeof saved === 'object') {
    Object.assign(settings, saved);
    settings.keybinds = { ...defaultKeybinds, ...(saved.keybinds && typeof saved.keybinds === 'object' ? saved.keybinds : {}) };
  }
} catch {}

let audio, output, music, effects, beat = 0;
function playSound(kind) {
  if (!audio || audio.state !== 'running' || document.hidden) return;
  const now = audio.currentTime;
  if (kind === 'victory') {
    [523, 659, 784, 1046].forEach((f, i) => note(effects, f, now + i * .09, .24, .16, 'triangle'));
  } else if (kind === 'explode') {
    note(effects, 78, now, .45, .28, 'sawtooth');
    note(effects, 52, now + .05, .52, .25, 'square');
    note(effects, 196, now + .02, .18, .12, 'sawtooth');
  } else if (kind === 'toxic') {
    [320, 275, 220, 165].forEach((f, i) => note(effects, f, now + i * .12, .2, .14, 'sawtooth'));
  } else if (kind === 'foam') {
    [290, 390, 510, 440].forEach((f, i) => note(effects, f, now + i * .06, .14, .12, 'sine'));
  } else if (kind === 'fail') {
    note(effects, 311, now, .22, .14, 'triangle');
    note(effects, 261, now + .18, .32, .14, 'triangle');
  } else if (kind === 'drain') {
    note(effects, 260, now, .09, .08, 'sine');
  } else if (kind === 'button') {
    note(effects, 180, now, .08, .14, 'square');
  } else if (kind === 'suspense') {
    [165, 185, 208, 233].forEach((f, i) => note(effects, f, now + i * .32, .28, .09, 'sine'));
  } else if (kind === 'wind') {
    note(effects, 310, now, .32, .07, 'sine');
    note(effects, 390, now + .1, .28, .06, 'triangle');
  } else if (kind === 'burn') {
    [420, 290, 190].forEach((f, i) => note(effects, f, now + i * .07, .14, .11, 'sawtooth'));
  } else if (kind === 'police') {
    [740, 560, 740, 560].forEach((f, i) => note(effects, f, now + i * .24, .22, .12, 'sawtooth'));
  } else if (kind === 'frozen') {
    [1046, 1318, 1567, 2093].forEach((f, i) => note(effects, f, now + i * .08, .22, .09, 'sine'));
  } else if (kind === 'alien') {
    [320, 480, 360, 540, 420, 620].forEach((f, i) => note(effects, f, now + i * .12, .14, .1, 'sine'));
  } else if (kind === 'laser') {
    [980, 720, 460, 240].forEach((f, i) => note(effects, f, now + i * .06, .12, .14, 'sawtooth'));
  } else if (kind === 'funk') {
    [523, 622, 698, 784, 698, 784, 1046].forEach((f, i) => note(effects, f, now + i * .1, .16, .15, 'square'));
  } else if (kind === 'cash') {
    note(effects, 1175, now, .1, .15, 'triangle');
    note(effects, 1568, now + .09, .28, .18, 'triangle');
    [659, 784, 1046].forEach((f, i) => note(effects, f, now + .22 + i * .08, .22, .13, 'triangle'));
  } else if (kind === 'nobel') {
    [392, 523, 659, 784, 659, 1046].forEach((f, i) => note(effects, f, now + i * .11, .28, .16, 'triangle'));
  } else if (kind === 'achievement') {
    // Classic Steam-like "tu-ruu!" ascending chime
    note(effects, 587.3, now, .16, .16, 'triangle');
    note(effects, 880, now + .11, .38, .18, 'triangle');
    note(effects, 1174.6, now + .11, .42, .09, 'sine');
  }
}
function updateAudio() {
  if (!audio) return;
  output.gain.value = settings.muted ? 0 : settings.master / 100;
  music.gain.value = settings.music / 100;
  effects.gain.value = settings.effects / 100;
}

function note(bus, frequency, time, duration, volume, waveform = 'triangle') {
  if (!audio || audio.state !== 'running') return;
  const oscillator = audio.createOscillator();
  const envelope = audio.createGain();
  oscillator.type = waveform;
  oscillator.frequency.value = frequency;
  envelope.gain.setValueAtTime(.001, time);
  envelope.gain.exponentialRampToValueAtTime(volume, time + .014);
  envelope.gain.exponentialRampToValueAtTime(.001, time + duration);
  oscillator.connect(envelope).connect(bus);
  oscillator.start(time);
  oscillator.stop(time + duration);
}

function unlockAudio() {
  if (!audio) {
    if (!window.AudioContext) return;
    audio = new AudioContext();
    output = audio.createGain();
    music = audio.createGain();
    effects = audio.createGain();
    music.connect(output);
    effects.connect(output);
    output.connect(audio.destination);
    updateAudio();
    const melody = [392, 466, 523, 587, 523, 466, 349, 392, 311, 392, 466, 523, 466, 392, 349, 294];
    setInterval(() => {
      if (document.hidden || audio.state !== 'running') return;
      const step = beat++ % melody.length;
      note(music, melody[step], audio.currentTime, .23, .1);
      if (step % 4 === 0) note(music, [98, 87, 78, 73][step / 4], audio.currentTime, .46, .18, 'sine');
    }, 245);
  }
  if (audio.state !== 'running') audio.resume().catch(() => {});
}

document.addEventListener('pointerdown', unlockAudio);
document.addEventListener('keydown', unlockAudio);
document.addEventListener('click', event => {
  if (event.target.closest('button') && audio) note(effects, 440, audio.currentTime, .11, .09);
});
for (const button of document.querySelectorAll('[data-open]')) {
  button.addEventListener('click', () => {
    if (button.dataset.open === 'achievements') achievements.render();
    else if (button.dataset.open === 'stats') codex.renderStats();
    else if (button.dataset.open === 'codex') codex.renderCodex();
    document.getElementById(button.dataset.open).showModal();
  });
}
function saveSettings() {
  try { localStorage.setItem('chemical-settings', JSON.stringify(settings)); } catch {}
}

function formatKeyLabel(key) {
  if (!key) return '—';
  if (key === ' ') return 'ESPACIO';
  if (key === 'enter') return 'ENTER';
  if (key === 'tab') return 'TAB';
  if (key === 'backspace') return 'BORRAR';
  return key.length === 1 ? key.toUpperCase() : key.toUpperCase();
}

const settingSyncers = [];
for (const [key, fallback] of Object.entries(defaults)) {
  const input = document.getElementById(key);
  if (!input) continue;
  const readout = document.getElementById(`${key}-value`);
  const syncControl = () => {
    if (typeof fallback === 'boolean') {
      input.checked = settings[key] === true;
    } else {
      settings[key] = Number.isFinite(settings[key]) ? Phaser.Math.Clamp(settings[key], 0, 100) : fallback;
      input.value = settings[key];
      settings[key] = Number(input.value);
      if (readout) {
        const percentage = `${input.value}%`;
        readout.textContent = percentage;
        input.style.setProperty('--volume', percentage);
        input.setAttribute('aria-valuetext', percentage);
      }
    }
  };
  syncControl();
  settingSyncers.push(syncControl);
  input.addEventListener('input', () => {
    settings[key] = input.type === 'checkbox' ? input.checked : Number(input.value);
    syncControl();
    saveSettings();
    updateAudio();
    if (key === 'assisted') laboratory.setAssisted(settings.assisted);
    if (key === 'cameraMirror') camera.setMirror(settings.cameraMirror);
    if (key === 'cameraSwapHands') camera.setSwapHands(settings.cameraSwapHands);
  });
}

// Settings category tabs
const settingsDialog = document.getElementById('settings');
const settingsTabs = [...document.querySelectorAll('[data-settings-tab]')];
const settingsPanels = [...document.querySelectorAll('[data-settings-panel]')];
for (const tab of settingsTabs) {
  tab.addEventListener('click', () => {
    const target = tab.dataset.settingsTab;
    for (const t of settingsTabs) t.setAttribute('aria-pressed', String(t.dataset.settingsTab === target));
    for (const p of settingsPanels) p.hidden = p.dataset.settingsPanel !== target;
  });
}

document.getElementById('test-sound')?.addEventListener('click', () => {
  unlockAudio();
  playSound('achievement');
});

// Keybind remapper
const keybindsList = document.getElementById('keybinds-list');
let listeningAction = null;
function renderKeybinds() {
  if (!keybindsList) return;
  keybindsList.innerHTML = keybindMeta.map(([action, label]) => {
    const isListening = listeningAction === action;
    return `<div class="keybind-row">
      <span>${label}</span>
      <button type="button" class="keybind-btn${isListening ? ' is-listening' : ''}" data-bind="${action}">
        ${isListening ? 'Pulsa una tecla...' : formatKeyLabel(settings.keybinds[action])}
      </button>
    </div>`;
  }).join('');
}
keybindsList?.addEventListener('click', event => {
  const btn = event.target.closest('[data-bind]');
  if (!btn) return;
  listeningAction = listeningAction === btn.dataset.bind ? null : btn.dataset.bind;
  renderKeybinds();
});
document.addEventListener('keydown', event => {
  if (!listeningAction || !settingsDialog?.open) return;
  if (['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return;
  event.preventDefault();
  event.stopPropagation();
  if (event.key === 'Escape') {
    listeningAction = null;
    renderKeybinds();
    return;
  }
  const newKey = event.key.toLowerCase();
  const prevKey = settings.keybinds[listeningAction];
  for (const [act, k] of Object.entries(settings.keybinds)) {
    if (act !== listeningAction && k === newKey) settings.keybinds[act] = prevKey;
  }
  settings.keybinds[listeningAction] = newKey;
  listeningAction = null;
  saveSettings();
  laboratory.setKeybinds(settings.keybinds);
  renderKeybinds();
}, true);
settingsDialog?.addEventListener('close', () => {
  if (listeningAction) {
    listeningAction = null;
    renderKeybinds();
  }
});

// Reset to defaults
const settingsFeedback = document.getElementById('settings-feedback');
let settingsFeedbackTimer = null;
document.getElementById('settings-reset')?.addEventListener('click', () => {
  listeningAction = null;
  Object.assign(settings, defaults);
  settings.keybinds = { ...defaultKeybinds };
  for (const sync of settingSyncers) sync();
  saveSettings();
  updateAudio();
  laboratory.setAssisted(settings.assisted);
  camera.setMirror(settings.cameraMirror);
  camera.setSwapHands(settings.cameraSwapHands);
  laboratory.setKeybinds(settings.keybinds);
  renderKeybinds();
  if (settingsFeedback) {
    settingsFeedback.textContent = 'Ajustes restablecidos a predeterminados.';
    clearTimeout(settingsFeedbackTimer);
    settingsFeedbackTimer = setTimeout(() => { settingsFeedback.textContent = ''; }, 2600);
  }
});

renderKeybinds();
laboratory.setAssisted(settings.assisted);
camera.setMirror(settings.cameraMirror);
camera.setSwapHands(settings.cameraSwapHands);
document.getElementById('camera-mirror-btn')?.addEventListener('click', () => {
  settings.cameraMirror = !settings.cameraMirror;
  for (const sync of settingSyncers) sync();
  saveSettings();
  camera.setMirror(settings.cameraMirror);
});
document.getElementById('camera-swap-btn')?.addEventListener('click', () => {
  settings.cameraSwapHands = !settings.cameraSwapHands;
  for (const sync of settingSyncers) sync();
  saveSettings();
  camera.setSwapHands(settings.cameraSwapHands);
});
laboratory.setKeybinds(settings.keybinds);
document.getElementById('tutorial-start')?.addEventListener('click', () => laboratory.startTutorial());
const fullscreen = document.getElementById('fullscreen');
const fullscreenButtons = [...document.querySelectorAll('[data-fullscreen-toggle]')];
const rotateGate = document.getElementById('mobile-rotate-gate');
const cameraGate = document.getElementById('mobile-camera-gate');
const mobileCameraStatus = document.getElementById('mobile-camera-status');

function isFullscreen() {
  return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
}

async function enterFullscreen() {
  const el = document.documentElement;
  if (!isFullscreen()) {
    if (el.requestFullscreen) await el.requestFullscreen();
    else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
  }
  if (isMobile) {
    try { await screen.orientation?.lock?.('landscape'); } catch {}
  }
}

async function exitFullscreen() {
  if (document.exitFullscreen) await document.exitFullscreen();
  else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
}

async function toggleFullscreen() {
  const status = document.getElementById('status');
  try {
    if (isFullscreen()) await exitFullscreen();
    else await enterFullscreen();
    if (status) status.textContent = '';
  } catch {
    if (status) status.textContent = 'El navegador no permite activar la pantalla completa.';
  }
}

function syncFullscreenButtons() {
  const activeFs = isFullscreen();
  const label = activeFs ? 'Salir de pantalla completa' : 'Pantalla completa';
  if (fullscreen) fullscreen.textContent = label;
  for (const btn of fullscreenButtons) {
    btn.textContent = btn.closest('.lab-console')
      ? (activeFs ? 'Salir' : 'Pantalla')
      : (activeFs ? 'Salir pantalla completa' : 'Pantalla completa');
  }
}

function syncMobileGates(cameraMessage = '') {
  if (!isMobile) {
    if (rotateGate) rotateGate.hidden = true;
    if (cameraGate) cameraGate.hidden = true;
    return;
  }
  const isPortrait = window.innerHeight > window.innerWidth;
  if (rotateGate) rotateGate.hidden = !isPortrait;
  const needCamera = !isPortrait && laboratory.active && !camera.isEnabled();
  if (cameraGate) cameraGate.hidden = !needCamera;
  if (mobileCameraStatus) {
    mobileCameraStatus.textContent = cameraMessage || 'En celular el laboratorio se controla 100% con tus manos frente a la cámara frontal.';
  }
}

async function prepareMobilePlay() {
  if (!isMobile) return;
  try { await enterFullscreen(); } catch {}
  if (!camera.isEnabled()) camera.start();
  syncMobileGates();
}

fullscreen?.addEventListener('click', toggleFullscreen);
for (const btn of fullscreenButtons) btn.addEventListener('click', toggleFullscreen);
document.getElementById('mobile-fullscreen-rotate')?.addEventListener('click', async () => {
  try { await enterFullscreen(); } catch {}
  syncMobileGates();
});
document.getElementById('mobile-camera-start')?.addEventListener('click', prepareMobilePlay);
document.getElementById('mobile-camera-exit')?.addEventListener('click', () => {
  laboratory.exit();
  syncMobileGates();
});
document.getElementById('play')?.addEventListener('click', prepareMobilePlay);
document.getElementById('tutorial-start')?.addEventListener('click', prepareMobilePlay);
laboratory.onActive(() => syncMobileGates());
let game = null;
let resizeRetryTimers = [];
function syncGameScale() {
  if (!game?.scale) return;
  const w = Math.max(1, Math.round(window.visualViewport?.width ?? window.innerWidth));
  const h = Math.max(1, Math.round(window.visualViewport?.height ?? window.innerHeight));
  if (game.scale.width !== w || game.scale.height !== h) {
    game.scale.resize(w, h);
  }
  const scene = game.scene?.scenes?.[0];
  if (scene) {
    scene.cameras?.main?.setViewport(0, 0, w, h);
    scene.backdropKey = '';
  }
}
function handleViewportChange() {
  syncFullscreenButtons();
  syncMobileGates();
  syncGameScale();
  for (const id of resizeRetryTimers) clearTimeout(id);
  resizeRetryTimers = [150, 380].map(delay => setTimeout(() => {
    syncMobileGates();
    syncGameScale();
  }, delay));
}

document.addEventListener('fullscreenchange', handleViewportChange);
document.addEventListener('webkitfullscreenchange', handleViewportChange);
window.addEventListener('resize', handleViewportChange);
window.addEventListener('orientationchange', handleViewportChange);
window.visualViewport?.addEventListener('resize', handleViewportChange);
screen.orientation?.addEventListener?.('change', handleViewportChange);
syncFullscreenButtons();
syncMobileGates();

class Lab extends Phaser.Scene {
  create() {
    this.art = this.add.graphics();
    this.backdropArt = this.make.graphics({}, false);
    this.backdrop = this.add.image(0,0,'__WHITE').setOrigin(0).setDepth(-1);
    this.elapsed = 0;
    this.burst = -1;
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.armPositions = [{ x: -108, y: 131 }, { x: 62, y: 131 }];
    this.scale.on('resize', gameSize => {
      this.cameras?.main?.setViewport(0, 0, gameSize.width, gameSize.height);
      this.backdropKey = '';
    });
  }

  update(_now, delta) {
    const { width, height } = this.scale;
    if (width < 2 || height < 2) return;
    const playing = laboratory.active;
    const mobileBlocked = isMobile && (window.innerHeight > window.innerWidth || !camera.isEnabled());
    if (playing && !mobileBlocked) laboratory.tick(delta / 1000);
    this.elapsed += delta / 1000;
    const elapsed = this.elapsed + 3;
    const reducedMotion = this.motion.matches || settings.reducedMotion;
    const t = elapsed % 12;
    const cycle = Math.floor(elapsed / 12);
    const blast = !playing && t >= 7 && t < 7.85;
    const soot = !playing && t >= 7.25 && t < 9.95;
    if (blast && cycle !== this.burst) {
      this.burst = cycle;
      if (audio && !document.hidden) {
        note(effects, 81, audio.currentTime, .36, .22, 'sawtooth');
        note(effects, 244, audio.currentTime, .15, .1);
      }
    }

    let art = this.art;
    art.clear();
    const cinema = playing ? laboratory.cinematic : null;
    const portraitCompact = !isMobile && width < 860 && height > width;
    const s = isMobile
      ? Math.min(width / 1080, height / 560)
      : Math.min(width / (portraitCompact ? 540 : 960), height / (playing && portraitCompact ? 800 : 570));
    const baseX = width * (isMobile ? (playing ? .64 : .69) : portraitCompact ? .53 : .71);
    const x = cinema ? Phaser.Math.Linear(baseX, width * .52, .85) : baseX;
    const y = isMobile
      ? height * (playing ? .44 : .50)
      : portraitCompact ? height * .52 - 141 * s : height * (playing ? .47 : .51);
    const flaskRise = playing ? 36 : 0;
    if (playing) {
      laboratory.placeMixer(x+63*s,y+(70-flaskRise)*s,82*s,75*s);
      laboratory.placeBurner(x+83*s,y+112*s,40*s,34*s);
      laboratory.placeDrain(x+146*s,y+102*s,34*s,42*s);
      laboratory.placeServe(x-162*s,y+116*s,46*s,30*s);
      laboratory.placeWindow(x+188*s,y-38*s,102*s,108*s);
      laboratory.placeSpillZone(x+25*s,y+118*s,175*s,52*s);
      laboratory.placeEyeZone(x-115*s,y-115*s,155*s,145*s);
    }
    const ink = 0x162b28;
    const rect = (a,b,w,h,c) => art.fillStyle(c).fillRect(x+a*s,y+b*s,w*s,h*s);
    const oval = (a,b,w,h,c) => art.fillStyle(c).fillEllipse(x+a*s,y+b*s,w*s,h*s);
    const line = (a,b,c,d,color,size) => {
      art.lineStyle(size*s,color).lineBetween(x+a*s,y+b*s,x+c*s,y+d*s);
    };
    const shape = (points,color,stroke=ink) => {
      art.fillStyle(color).lineStyle(4*s,stroke);
      const path = points.map(([a,b]) => new Phaser.Math.Vector2(x+a*s,y+b*s));
      art.fillPoints(path,true).strokePoints(path,true);
    };
    const bottle = (a,b,color) => {
      shape([[a+13,b],[a+26,b],[a+26,b+20],[a+37,b+36],[a+37,b+67],[a+2,b+67],[a+2,b+36],[a+13,b+20]],0xbadace);
      rect(a+6,b+42,27,21,color);
      rect(a+11,b-5,17,8,0x6b4436);
      rect(a+11,b+47,17,9,0xffe3ab);
    };

    const backdropKey = `${width}:${height}:${playing}:${Boolean(cinema)}`;
    if (backdropKey !== this.backdropKey) {
      this.backdropKey = backdropKey;
      art = this.backdropArt;
      art.clear().fillStyle(0x182f30).fillRect(0,0,width,height);
      for (let i=-12;i<=8;i++) {
        rect(i*60,-height/s,2,height*2/s,0x264542);
        rect(i*60+2,-height/s,4,height*2/s,0x162e2c);
      }
      for (let ring=0;ring<12;ring++) {
        art.fillStyle(0x72a77a,.037).fillEllipse(x+22*s,y-34*s,(710-ring*36)*s,(670-ring*36)*s);
      }
      rect(-215,-174,3,110,0x54736a);
      rect(119,-174,3,110,0x54736a);
      for (const top of shelves.tops) {
        rect(shelves.left,top+4,shelves.width,15,0x182f2b);
        rect(shelves.left,top,shelves.width,7,0x856041);
      }
      [0xe97b56,0xead480,0x70ba91,0xa88ac9,0xd99455,0x8fcdb3].forEach((color,i) => {
        if (!playing) bottle(-350+i*65,-242+(i%2)*3,color);
        bottle(140+i*41,-130,color);
      });
      rect(-width/s,158,width*2/s,height/s,0x644438);
      rect(-width/s,144,width*2/s,20,0xd4985d);
      rect(-width/s,counterTop,width*2/s,6,0xffca83);
      rect(-width/s,164,width*2/s,5,0x412e2d);
      rect(-width/s,190,width*2/s,2,0x7c5541);
      oval(93,139,127,12,0x9d663f);
      const tw = Math.max(1, Math.round(width));
      const th = Math.max(1, Math.round(height));
      if (this.textures.exists('lab-backdrop')) this.textures.remove('lab-backdrop');
      art.generateTexture('lab-backdrop',tw,th);
      this.backdrop.setTexture('lab-backdrop').setDisplaySize(width,height);
      art = this.art;
      const labEl = document.getElementById('laboratory');
      if (labEl && playing) {
        const counterBottom = Math.min(Math.round(y + 174 * s), Math.max(0, height - 155));
        labEl.style.setProperty('--counter-bottom', `${counterBottom}px`);
      }
    }
    for (let i=0;i<11;i++) {
      const drift = (i*29+t*8)%290;
      art.fillStyle(0xfbe5a2,.17).fillCircle(x+(-175+drift)*s,y+(-210+(i*51)%335+Math.sin(t+i)*8)*s,(1+i%3*.5)*s);
    }

    // Laboratory window below the right shelf (affects cooling & foam when open!)
    if (playing) {
      const wx = 188, wy = -38, ww = 102, wh = 108;
      rect(wx-5, wy-5, ww+10, wh+10, ink);
      rect(wx-2, wy-2, ww+4, wh+4, 0x5c7a72);
      rect(wx, wy, ww, wh, 0x16394e);
      // Night sky moon & stars
      oval(wx+72, wy+24, 18, 18, 0xf6e6a4);
      oval(wx+77, wy+21, 16, 16, 0x16394e);
      for (const [sx, sy] of [[24,18],[44,32],[28,58],[68,64],[86,48]]) {
        art.fillStyle(0xfdf5d0, .7).fillCircle(x+(wx+sx)*s, y+(wy+sy)*s, 1.6*s);
      }
      if (laboratory.windowOpen) {
        // Swung-open glass sash on the right
        shape([[wx+ww,wy],[wx+ww+26,wy+10],[wx+ww+26,wy+wh-10],[wx+ww,wy+wh]], 0x7cb8bd);
        // Animated breeze ribbons blowing left toward flask & chemist
        for (let i = 0; i < 4; i++) {
          const phase = reducedMotion ? i * .25 : (this.elapsed * 1.35 + i * .25) % 1;
          const bx = wx + ww - 8 - phase * 265;
          const by = wy + 22 + i * 24 + Math.sin(phase * Math.PI * 3 + i) * 9;
          const alpha = Math.sin(phase * Math.PI) * .62;
          art.lineStyle(2.4 * s, 0xa8f0eb, alpha);
          art.beginPath();
          art.moveTo(x + (bx + 28) * s, y + by * s);
          art.lineTo(x + bx * s, y + (by + Math.cos(phase * 9 + i) * 4) * s);
          art.strokePath();
        }
      } else {
        // Closed glass reflection & muntin bars
        shape([[wx+12,wy+4],[wx+34,wy+4],[wx+14,wy+wh-4],[wx+4,wy+wh-4]], 0x9cd4d6, 0x9cd4d6);
        art.fillStyle(0x16394e, .62).fillRect(x+wx*s, y+wy*s, ww*s, wh*s);
        rect(wx+ww/2-2, wy, 4, wh, 0x4b6a63);
        rect(wx, wy+wh/2-2, ww, 4, 0x4b6a63);
      }
      rect(wx-8, wy+wh+3, ww+16, 8, 0x856041);
    }

    const cinPhase = cinema?.phase ?? null;
    const outKind = cinema && cinPhase !== 'suspense' ? cinema.kind : null;
    const outT = cinema ? cinema.elapsed : 0;
    const cinSuspense = cinPhase === 'suspense';
    const cinEmptyPeek = cinSuspense && (cinema?.kind === 'empty-bacteria' || cinema?.kind === 'empty-meh');
    const outBlast = outKind === 'explode' && cinPhase === 'action' && outT < .75;
    const outSoot = outKind === 'explode' && (cinPhase === 'result' || outT >= .35);
    const outToxic = outKind === 'toxic' && (cinPhase === 'result' || outT >= .35);
    const outFoam = outKind === 'foam-blast' && (cinPhase === 'result' || outT >= .25);
    const outBacteria = outKind === 'empty-bacteria';
    const outMeh = outKind === 'empty-meh';
    const outSmoke = outKind === 'smoke';
    const outRadiation = outKind === 'radiation';
    const outPolice = outKind === 'police';
    const outFrozen = outKind === 'frozen';
    const outFireBreath = outKind === 'fire-breath';
    const outGlue = outKind === 'glue-stuck';
    const outAlien = outKind === 'alien';
    const outFlood = outKind === 'flood';
    const outEinstein = outKind === 'timeout-einstein';
    const einsteinZap = outEinstein && cinPhase === 'action' && outT >= 2.75 && outT < 3.45;
    const einsteinDust = outEinstein && (cinPhase === 'result' || outT >= 3.25);
    const outWatch = outKind === 'timeout-watch';
    const outShades = outKind === 'victory-shades';
    const outEinsteinWin = outKind === 'victory-einstein';
    const outMoney = outKind === 'victory-money';
    const outNobel = outKind === 'victory-nobel';
    const outVictory = outKind === 'victory' || outShades || outEinsteinWin || outMoney || outNobel;
    const outFail = outKind === 'fail';

    const lean = Math.max(0,1-Math.abs(t-6.25)/1.7);
    const recoil = blast ? Math.sin(Math.PI*(t-7)/.85)**.45 :
      outBlast ? Math.sin(Math.PI*(outT/.75))**.5 : 0;
    const shake = !playing && t >= 7.85 && t < 8.55
      ? Math.sin((t-7.85)*(reducedMotion ? 9 : 34))*(reducedMotion ? 4 : 13)*(8.55-t)/.7
      : (outToxic || outFrozen) && !reducedMotion ? Math.sin(this.elapsed * 26) * 3.5
      : outGlue && !reducedMotion ? Math.sin(this.elapsed * 18) * 5
      : outBacteria && cinPhase === 'action' && outT > .4 && outT < 1.3 && !reducedMotion ? Math.sin(outT * 30) * 6
      : outSoot && cinPhase === 'action' && outT < 1.5 && !reducedMotion ? Math.sin(outT * 32) * 8 * (1.5 - outT) : 0;
    const wiping = !playing && t >= 8.55 && t < 10;
    const wipe = Phaser.Math.Clamp((t-8.55)/1.4,0,1);
    const aim = playing && !cinema ? laboratory.aimPoint() : null;
    const proud = playing ? outVictory : t > 10;
    const startled = blast || outBlast || outSoot || outFoam || outPolice || outFireBreath || outEinstein || (outBacteria && (cinPhase === 'result' || outT >= .42)) || (playing && !cinema && laboratory.mix.spilling);
    const head = playing ? (cinEmptyPeek ? 36 : outBlast ? -18 : outEinstein ? -12 : outBacteria && (cinPhase === 'result' || outT >= .42) ? -14 + shake : outVictory ? 4 : shake) :
      reducedMotion ? shake-recoil*5 : lean*18-recoil*34+shake+Math.sin(t*2)*3;
    const alienFloat = outAlien ? Math.min(48, (cinPhase === 'result' ? 48 : outT * 26)) + (reducedMotion ? 0 : Math.sin(this.elapsed * 5) * 6) : 0;
    const lift = cinEmptyPeek ? -10 : alienFloat + recoil*(reducedMotion ? 2 : 16)+Math.abs(shake)*.35 + (outVictory && !reducedMotion ? Math.abs(Math.sin(this.elapsed * 5)) * 5 : 0);

    // Background lighting overlays for police & alien beam
    if (outPolice) {
      const redFlash = Math.floor(this.elapsed * 7) % 2 === 0;
      art.fillStyle(redFlash ? 0xff2e43 : 0x2e7bff, .18).fillRect(0, 0, width, height);
    }
    if (outAlien) {
      art.fillStyle(0x7bff8f, .22).fillTriangle(
        x + (-40 + head) * s, 0,
        x + (-150 + head) * s, y + 160 * s,
        x + (70 + head) * s, y + 160 * s
      );
    }
    if (outNobel) {
      art.fillStyle(0xffe178, .22).fillTriangle(
        x + (-36 + head) * s, 0,
        x + (-175 + head) * s, y + 165 * s,
        x + (105 + head) * s, y + 165 * s
      );
    }

    const xray = outRadiation && (reducedMotion || Math.floor(this.elapsed * 10) % 2 === 0);
    const skinMain = xray ? 0x1b3322 : outToxic ? 0x86c96c : outFrozen ? 0x9ed8ed : outFireBreath ? 0xe86c58 : 0xe6a679;
    const skinShade = xray ? 0x112416 : outToxic ? 0x5c9e4c : outFrozen ? 0x67aac7 : outFireBreath ? 0xb53c2f : 0xb86b51;
    const noseColor = xray ? 0x9cf7a8 : outToxic ? 0x99d97e : outFrozen ? 0xb5e5f7 : outFireBreath ? 0xf5826c : 0xf5bf87;
    const face = (a,b,w,h,color) => oval(a+head,b-lift,w,h,color);
    const blink = (t%3.6 > 3.46 || (t>10.4 && t<10.8));

    if (einsteinDust) {
      // Chemist disintegrated into a cartoon pile of dust — ONLY his two blinking eyes remain!
      const dustT = cinPhase === 'result' ? 1 : Math.min(1, (outT - 3.25) / 1.25);
      const dropY = dustT * dustT * 138;
      // Swirling disintegration dust cloud right after zap
      if (cinPhase === 'action' && outT < 4.5 && !reducedMotion) {
        const sp = (outT - 3.25) / 1.25;
        for (let i = 0; i < 18; i++) {
          const ang = i * 1.9 + sp * 4;
          const rad = 18 + sp * (42 + (i % 4) * 18);
          art.fillStyle(i % 3 === 0 ? 0x8cf4ff : 0x9da8a2, Math.max(0, 1 - sp)).fillCircle(
            x + (-36 + Math.cos(ang) * rad) * s,
            y + (10 + Math.sin(ang) * rad * .7 + sp * 75) * s,
            (3.5 + (i % 3) * 1.8) * s
          );
        }
      }
      // Little cartoon pile of ash/dust on the counter
      const pileScale = Math.min(1, .35 + dustT * .65);
      shape([
        [-94, 143], [-74, 143 - 22 * pileScale], [-48, 143 - 34 * pileScale],
        [-22, 143 - 30 * pileScale], [4, 143 - 18 * pileScale], [26, 143]
      ], 0x86918c);
      oval(-40, 136, 74 * pileScale, 14 * pileScale, 0x67706c);
      // Only his two wide blinking eyes + goggles left behind!
      const eyeY = -54 + dropY;
      const dustBlink = (this.elapsed % 2.1) > 1.92;
      oval(-64, eyeY, 54, 42, ink);
      oval(-18, eyeY - 2, 54, 44, ink);
      oval(-64, eyeY, 46, 34, 0x507c6e);
      oval(-18, eyeY - 2, 46, 36, 0x507c6e);
      oval(-64, eyeY, 37, 27, 0xfff4d3);
      oval(-18, eyeY - 2, 37, 29, 0xfff4d3);
      oval(-58, eyeY + 1, 11, dustBlink ? 3 : 15, ink);
      oval(-12, eyeY - 1, 11, dustBlink ? 3 : 15, ink);
      oval(-73, eyeY - 9, 7, 4, 0xffffff);
      oval(-27, eyeY - 11, 7, 4, 0xffffff);
    } else {
    shape([[-113,143-alienFloat],[-118,63-alienFloat],[-87,19-alienFloat],[-42,15-alienFloat],[16,23-alienFloat],[51,75-alienFloat],[56,143-alienFloat]],xray ? 0x162a1d : 0xe2e7ce);
    if (xray) {
      // Cartoon X-ray ribs
      line(-35, 38 - alienFloat, -35, 118 - alienFloat, 0xc8ffd0, 6);
      for (const ry of [52, 68, 84, 100]) line(-68, ry - alienFloat, -2, ry - alienFloat, 0xc8ffd0, 5);
    } else {
      shape([[-114,66-alienFloat],[-92,39-alienFloat],[-97,120-alienFloat],[-79,143-alienFloat],[-113,143-alienFloat]],0xa3bbaf);
      shape([[-77,24-alienFloat],[-55,19-alienFloat],[-28,63-alienFloat],[-60,99-alienFloat]],0xb2c8af);
      shape([[-44,18-alienFloat],[-17,19-alienFloat],[4,35-alienFloat],[-23,71-alienFloat]],0xf6f2d6);
      shape([[-43,28-alienFloat],[-29,42-alienFloat],[-7,30-alienFloat],[-8,53-alienFloat],[-25,59-alienFloat],[-42,50-alienFloat]],0xca583e);
      oval(-29,47-alienFloat,12,13,0xf28455);
      line(-28,71-alienFloat,-24,142-alienFloat,0x98b5a5,2);
      for (const buttonY of [89,111,133]) oval(-20,buttonY-alienFloat,5,5,0x65847b);
      rect(17,84-alienFloat,4,23,0xcf6348);
      rect(24,80-alienFloat,4,25,0x497363);
      shape([[9,94-alienFloat],[36,94-alienFloat],[34,117-alienFloat],[21,122-alienFloat],[10,115-alienFloat]],0x98b5a5);
    }

    face(-47,-43,112,134,ink);
    face(-43,-42,101,123,skinShade);
    face(-39,-47,91,110,skinMain);
    face(-94,-40,30,38,ink);
    face(-94,-40,22,29,skinMain);
    face(-95,-40,9,13,skinShade);
    const frizz = outSoot ? 14 : 0;
    const windHair = playing && laboratory.windowOpen && !reducedMotion ? Math.sin(this.elapsed * 14) * 4 - 4 : 0;
    const hair = (points,color) => shape(points.map(([a,b]) => [a+head+(b < -90 ? windHair : 0),b-lift-(b < -95 ? frizz : 0)]),color);
    hair([[-95,-59],[-108,-99],[-87,-92],[-95,-123],[-68,-112],[-44,-144],[-44,-120],[-8,-128],[16,-110],[9,-92],[20,-92],[9,-69],[-28,-78],[-51,-66],[-72,-76]],outSoot ? 0x221d1c : 0x362c29);
    hair([[-87,-99],[-69,-120],[-59,-103],[-26,-121],[-9,-119],[-36,-99],[-62,-90]],outSoot ? 0x3f3632 : 0x6b4940);
    const goggleTilt = outSoot ? 5 : 0;
    face(-64,-54+goggleTilt,58,46,ink);
    face(-17,-57-goggleTilt,57,49,ink);
    face(-64,-54+goggleTilt,50,38,0x507c6e);
    face(-17,-57-goggleTilt,49,41,0x507c6e);
    face(-64,-54+goggleTilt,41,30,0xfff4d3);
    face(-17,-57-goggleTilt,41,32,0xfff4d3);
    const look = cinEmptyPeek || outEinstein || outEinsteinWin ? 9
      : cinSuspense ? Math.sin(outT * 10) * 8
      : aim ? Phaser.Math.Clamp((aim.x-x+40*s)/(20*s),-10,10)
      : blast ? -3 : Math.sin(t*1.7)*3+lean*6;
    const lookY = cinEmptyPeek ? 5 : cinSuspense ? 2 : aim ? Phaser.Math.Clamp((aim.y-y+54*s)/(20*s),-5,5) : 0;
    if (outSoot) {
      for (const [ex, ey] of [[-62+head, -51-lift+goggleTilt], [-15+head, -54-lift-goggleTilt]]) {
        line(ex-6, ey-6, ex+6, ey+6, ink, 3.2);
        line(ex+6, ey-6, ex-6, ey+6, ink, 3.2);
      }
    } else if (outToxic) {
      face(-62,-51,14,14,ink);
      face(-62,-51,5,5,0xfff4d3);
      face(-15,-54,9,17,ink);
    } else if (outMeh || outWatch) {
      // Unimpressed half-lidded "meh" or disappointed watch eyes
      face(-62,-48,10,9,ink);
      face(-15,-51,10,9,ink);
      rect(-82+head,-67-lift,37,14,0x507c6e);
      rect(-35+head,-70-lift,37,14,0x507c6e);
      line(-82+head,-53-lift,-45+head,-53-lift,ink,3);
      line(-35+head,-56-lift,2+head,-56-lift,ink,3);
    } else if (outSmoke) {
      face(-62,-51,14,4,ink);
      face(-15,-54,14,4,ink);
    } else if (outBacteria && (cinPhase === 'result' || outT >= .42)) {
      // Infected right eye swollen reddish-green, left eye wide in shock
      face(-62,-51,13,18,ink);
      face(-17,-57,38,29,0xe68478);
      face(-15,-54,16,5,0x7a2420);
    } else if (outFail) {
      face(-62,-51,14,4,ink);
      face(-15,-54,14,4,ink);
      oval(4+head, -68-lift + (this.elapsed * 18) % 24, 9, 14, 0x7dcced);
    } else {
      face(-62+look,-51+lookY,12,blink && !proud && !cinSuspense ? 3 : 17,ink);
      face(-15+look,-54+lookY,12,blink && !proud && !cinSuspense ? 3 : 17,ink);
    }
    face(-76,-63+goggleTilt,8,4,0xffffff);
    face(-29,-67-goggleTilt,8,4,0xffffff);
    face(-38,-34,31,21,noseColor);
    if (outToxic) {
      face(-71,-22,26,18,0x73ba5e);
      face(-8,-24,24,18,0x73ba5e);
      line(-50+head,-10-lift,-42+head,-14-lift,0x3a6133,3);
      line(-42+head,-14-lift,-34+head,-8-lift,0x3a6133,3);
      line(-34+head,-8-lift,-24+head,-14-lift,0x3a6133,3);
    } else if (outMeh) {
      face(-71,-24,18,7,0xdb896a);
      face(-12,-26,15,7,0xdb896a);
      line(-50+head,-10-lift,-20+head,-10-lift,0x733934,3.5);
    } else if (outFail || cinSuspense) {
      face(-71,-24,18,7,0xdb896a);
      face(-12,-26,15,7,0xdb896a);
      line(-48+head,-10-lift,-24+head,-12-lift,0x733934,3.5);
    } else {
      face(-71,-24,18,7,0xdb896a);
      face(-12,-26,15,7,0xdb896a);
      face(-35,-9,startled ? 26 : proud ? 34 : 28,startled ? 29 : proud ? 18 : 7,0x733934);
      if (proud) face(-34,-12,24,6,0xffedce);
    }
    if (soot) {
      face(-69,-24,25*Phaser.Math.Clamp(1-(wipe-.2)*5,0,1),12,0x554a42);
      face(-9,-21,17*Phaser.Math.Clamp(1-(wipe-.55)*5,0,1),10,0x554a42);
      face(-39,-81,29*(1-wipe),8,0x554a42);
    }
    if (outSoot) {
      face(-65,-23,34,18,0x342f2c);
      face(-10,-22,26,15,0x342f2c);
      face(-38,-74,40,14,0x342f2c);
      for (let i = 0; i < 4; i++) {
        const rise = (this.elapsed * .9 + i * .25) % 1;
        art.fillStyle(0x7d8078, (1 - rise) * .65).fillEllipse(
          x + (-42 + head + Math.sin(rise * 7 + i) * 18) * s,
          y + (-105 - lift - rise * 70) * s,
          (14 + rise * 28) * s, (10 + rise * 22) * s
        );
      }
    }
    if (outToxic && !reducedMotion) {
      for (let i = 0; i < 6; i++) {
        const rise = (this.elapsed * .85 + i / 6) % 1;
        art.fillStyle(0x9bf06e, (1 - rise) * .8).fillCircle(
          x + (-45 + head + Math.sin(rise * 8 + i * 2) * 32) * s,
          y + (-70 - lift - rise * 78) * s,
          (4 + (i % 3) * 2.5) * s
        );
      }
    }
    if (outFoam) {
      const puff = cinPhase === 'result' ? 1 : Math.min(1, outT * 3);
      for (const [fx, fy, fw, fh] of [[-46, -98, 72, 40], [-78, -68, 38, 34], [-6, -70, 42, 34], [-40, -14, 58, 28], [-64, -22, 34, 24], [-14, -22, 34, 24]]) {
        face(fx, fy, fw * puff, fh * puff, 0xeef6dc);
      }
    }
    if (outBacteria) {
      // Cheeky cartoon bacteria leaping from the empty flask straight onto his eye!
      const leap = cinPhase === 'result' ? 1 : Math.min(1, outT / .42);
      const bx = Phaser.Math.Linear(103, -15 + head, leap);
      const by = Phaser.Math.Linear(76 - flaskRise, -56 - lift, leap) - Math.sin(leap * Math.PI) * 55;
      const bounce = leap >= 1 && !reducedMotion ? Math.sin(this.elapsed * 14) * 2.5 : 0;
      for (let i = 0; i < 6; i++) {
        const ang = i * Math.PI / 3 + (reducedMotion ? 0 : this.elapsed * 4);
        line(bx, by + bounce, bx + Math.cos(ang) * 14, by + bounce + Math.sin(ang) * 14, 0x3b7a2c, 2.5);
      }
      oval(bx, by + bounce, 20, 16, ink);
      oval(bx, by + bounce, 15, 11, 0x7be851);
      oval(bx - 3, by + bounce - 1, 4, 4, 0xffffff);
      oval(bx + 3, by + bounce - 1, 4, 4, 0xffffff);
      oval(bx - 3, by + bounce - 1, 2, 2, ink);
      oval(bx + 3, by + bounce - 1, 2, 2, ink);
    }
    if (outMeh && !reducedMotion) {
      const dp = (this.elapsed * .8) % 1;
      art.fillStyle(0xc9d6cb, (1 - dp) * .55).fillEllipse(x + (103 + dp * 14) * s, y + (68 - flaskRise - dp * 38) * s, (12 + dp * 18) * s, (8 + dp * 12) * s);
    }
    if (outRadiation) {
      art.fillStyle(0x70ff66, .22 + (reducedMotion ? 0 : Math.sin(this.elapsed * 12) * .08)).fillEllipse(x + (-36 + head) * s, y + (15 - lift) * s, 210 * s, 290 * s);
    }
    if (outAlien) {
      // Bouncy green alien antennas on his head
      const wob = reducedMotion ? 0 : Math.sin(this.elapsed * 10) * 6;
      line(-65+head, -110-lift, -85+head+wob, -155-lift, 0x57d466, 4);
      line(-15+head, -112-lift, 8+head-wob, -156-lift, 0x57d466, 4);
      oval(-85+head+wob, -158-lift, 14, 14, 0x9bff8a);
      oval(8+head-wob, -159-lift, 14, 14, 0x9bff8a);
    }
    if (outFireBreath) {
      // Giant cartoon dragon flame jet from mouth!
      const fl = reducedMotion ? 0 : Math.sin(this.elapsed * 28) * 10;
      shape([[-18+head,-10-lift],[185+head,-55-lift+fl],[210+head,-8-lift],[175+head,36-lift-fl],[-18+head,4-lift]],0xff6b2b,0xd43819);
      shape([[-14+head,-7-lift],[130+head,-32-lift-fl*.6],[145+head,-6-lift],[120+head,18-lift+fl*.6],[-14+head,1-lift]],0xffe169,0xffaa33);
    }
    if (outGlue) {
      // Cup glued to his mouth with thick amber glycerin strands
      const cx = -30 + head, cy = 8 - lift;
      line(-35+head, -8-lift, cx, cy, 0xf1bd63, 12);
      shape([[cx-18,cy-6],[cx+18,cy-6],[cx+13,cy+26],[cx-13,cy+26]],0xc8e8dc);
      shape([[cx-13,cy+4],[cx+13,cy+4],[cx+10,cy+22],[cx-10,cy+22]],0xf1bd63);
    }
    if (outFrozen) {
      // Translucent cyan ice block encasing the chemist + snowflakes
      art.fillStyle(0x9ce8ff, .42).lineStyle(4 * s, 0xd9f7ff).fillRoundedRect(x + (-132 + head) * s, y + (-150 - lift) * s, 200 * s, 294 * s, 14 * s).strokeRoundedRect(x + (-132 + head) * s, y + (-150 - lift) * s, 200 * s, 294 * s, 14 * s);
      line(-112+head, -132-lift, -68+head, -88-lift, 0xffffff, 4);
      line(-104+head, -94-lift, -76+head, -66-lift, 0xffffff, 2.5);
      if (!reducedMotion) {
        for (let i = 0; i < 10; i++) {
          const sy = ((this.elapsed * 60 + i * 47) % 340) - 180;
          const sx = -160 + i * 44 + Math.sin(this.elapsed * 3 + i) * 14;
          art.fillStyle(0xffffff, .8).fillCircle(x + sx * s, y + sy * s, 3 * s);
        }
      }
    }
    }
    if (outEinstein || outEinsteinWin) {
      // 1) Animated swirling spacetime portal opening smoothly
      const portalOpen = cinPhase === 'result' ? 1 : Math.min(1, outT / .8);
      const ease = 1 - (1 - portalOpen) ** 3;
      const px = 210, py = 24;
      const pw = 148 * ease, ph = 252 * ease;
      art.fillStyle(outEinsteinWin ? 0x1e5c4a : 0x164a78, .55 * ease).fillEllipse(x + px * s, y + py * s, pw * s, ph * s);
      art.fillStyle(outEinsteinWin ? 0x62e8a8 : 0x3ec8ff, .28 * ease).fillEllipse(x + px * s, y + py * s, pw * .76 * s, ph * .78 * s);
      art.fillStyle(0xc8fbff, .22 * ease).fillEllipse(x + px * s, y + py * s, pw * .42 * s, ph * .46 * s);
      art.lineStyle(5 * s, outEinsteinWin ? 0x7ef7b4 : 0x58d8ff, .95).strokeEllipse(x + px * s, y + py * s, pw * s, ph * s);
      art.lineStyle(2.5 * s, 0xffe484, .85).strokeEllipse(x + px * s, y + py * s, pw * .86 * s, ph * .88 * s);
      if (!reducedMotion && ease > .2) {
        for (let i = 0; i < 10; i++) {
          const ang = this.elapsed * 3.4 + i * Math.PI / 5;
          const rx = px + Math.cos(ang) * (pw * .52);
          const ry = py + Math.sin(ang) * (ph * .5);
          art.fillStyle(i % 2 ? 0x9ef6ff : 0xffe078, .85).fillCircle(x + rx * s, y + ry * s, (2.4 + (i % 3)) * s);
        }
      }

      // 2) Detailed 2D cartoon Albert Einstein stepping out of the portal!
      if (cinPhase === 'result' || outT >= .6) {
        const stepP = cinPhase === 'result' ? 1 : Math.min(1, (outT - .6) / .55);
        const ex = Phaser.Math.Linear(px + 28, px - 14, 1 - (1 - stepP) ** 2);
        // Tweed jacket + lapels + shirt + tie
        shape([[ex-52,143],[ex-46,66],[ex-22,38],[ex+24,38],[ex+48,68],[ex+52,143]], 0x6b5647);
        shape([[ex-22,38],[ex,78],[ex+24,38]], 0xf5f0df);
        shape([[ex-6,48],[ex+6,48],[ex+4,88],[ex,96],[ex-4,88]], 0x3b4852);
        shape([[ex-24,38],[ex-36,68],[ex-10,88],[ex-2,76]], 0x544236);
        shape([[ex+24,38],[ex+36,68],[ex+10,88],[ex+2,76]], 0x544236);
        rect(ex-11, 20, 22, 22, 0xd49672);
        oval(ex-36, -16, 20, 24, ink);
        oval(ex-36, -16, 13, 17, 0xe8ad84);
        oval(ex+36, -16, 20, 24, ink);
        oval(ex+36, -16, 13, 17, 0xe8ad84);
        shape([
          [ex-56,-4],[ex-68,-26],[ex-54,-38],[ex-64,-62],[ex-40,-66],[ex-34,-86],
          [ex-12,-76],[ex+4,-90],[ex+20,-76],[ex+44,-84],[ex+46,-62],[ex+66,-56],
          [ex+56,-34],[ex+68,-16],[ex+52,0],[ex+36,-10],[ex-36,-10]
        ], 0xeceae2);
        shape([
          [ex-48,-24],[ex-54,-48],[ex-32,-56],[ex-18,-72],[ex+4,-68],[ex+26,-74],[ex+42,-54],[ex+52,-30],[ex+32,-34],[ex-30,-34]
        ], 0xfaf9f5, 0xd4d1c7);
        oval(ex, -16, 76, 86, ink);
        oval(ex, -15, 68, 78, 0xc98b67);
        oval(ex - 2, -18, 62, 70, 0xebb088);
        line(ex-14, -40, ex+12, -40, 0xc28562, 2);
        line(ex-10, -34, ex+8, -34, 0xc28562, 1.8);
        shape([[ex-28,-29],[ex-6,-25],[ex-8,-19],[ex-30,-23]], 0xf5f4ee);
        shape([[ex+4,-25],[ex+26,-29],[ex+28,-23],[ex+6,-19]], 0xf5f4ee);
        oval(ex-16, -16, 15, 16, ink);
        oval(ex+12, -16, 15, 16, ink);
        oval(ex-16, -16, 11, 12, 0xfff8e4);
        oval(ex+12, -16, 11, 12, 0xfff8e4);
        oval(ex-19, -16, 5.5, 7, ink);
        oval(ex+9, -16, 5.5, 7, ink);
        oval(ex-3, -4, 18, 13, 0xf2be94);
        shape([
          [ex-30,10],[ex-22,2],[ex-4,4],[ex+16,2],[ex+26,10],
          [ex+22,19],[ex+8,16],[ex-4,20],[ex-16,16],[ex-28,19]
        ], 0xf6f5ef);

        if (outEinsteinWin) {
          // Proud smile + approving thumbs-up!
          oval(ex-2, 20, 20, 8, 0x733934);
          line(ex-36, 58, ex-68, 28, ink, 22);
          line(ex-36, 58, ex-68, 28, 0x6b5647, 14);
          oval(ex-72, 24, 22, 18, ink);
          oval(ex-72, 24, 15, 12, 0xebb088);
          shape([[ex-76,16],[ex-76,-4],[ex-66,-4],[ex-66,16]], 0xebb088);
        } else {
          // Chrono-blaster gun body, grip, brass barrel & glowing plasma core
          const recoilG = einsteinZap && !reducedMotion ? Math.sin(this.elapsed * 45) * 4 : 0;
          const gx = ex - 68 + recoilG, gy = 56;
          line(ex - 36, 58, gx + 18, gy + 8, ink, 22);
          line(ex - 36, 58, gx + 18, gy + 8, 0x6b5647, 14);
          shape([[gx+6,gy+2],[gx+18,gy+2],[gx+22,gy+24],[gx+10,gy+24]], 0x3b484a);
          shape([[gx-36,gy-10],[gx+20,gy-10],[gx+20,gy+8],[gx-36,gy+8]], 0x4b7078);
          rect(gx-48, gy-6, 14, 10, 0xd49c48);
          oval(gx-10, gy-1, 14, 10, einsteinZap ? 0xb8fcff : 0x5be0ff);
          oval(gx+14, gy+10, 18, 16, ink);
          oval(gx+14, gy+10, 12, 10, 0xebb088);
          if (einsteinZap) {
            const tipX = gx - 48, tipY = gy - 1;
            const hitX = -32 + head, hitY = -14 - lift;
            const midX = (tipX + hitX) / 2, midY = (tipY + hitY) / 2;
            const j1 = reducedMotion ? 0 : Math.sin(this.elapsed * 52) * 10;
            const j2 = reducedMotion ? 0 : Math.cos(this.elapsed * 44) * 10;
            line(tipX, tipY, hitX, hitY, 0x5ce6ff, 14);
            line(tipX, tipY, midX, midY + j1, 0xffffff, 5);
            line(midX, midY + j1, hitX, hitY + j2 * .5, 0xffffff, 5);
            oval(tipX, tipY, 22, 22, 0xc8fbff);
            oval(hitX, hitY, 58 + Math.abs(j1) * 2, 58 + Math.abs(j2) * 2, 0x8ef6ff);
            oval(hitX, hitY, 28, 28, 0xffffff);
          }
        }
      }
    }
    if (outShades) {
      // Deal With It sunglasses dropping from top onto goggles + confetti explosion!
      const dropP = cinPhase === 'result' ? 1 : Math.min(1, outT / .72);
      const sy = Phaser.Math.Linear(-230, -56 - lift, 1 - (1 - dropP) ** 3);
      rect(-92+head, sy-14, 104, 7, 0x111517);
      rect(-86+head, sy-10, 44, 24, 0x111517);
      rect(-38+head, sy-10, 44, 24, 0x111517);
      line(-80+head, sy+8, -64+head, sy-6, 0xffffff, 4);
      line(-32+head, sy+8, -16+head, sy-6, 0xffffff, 4);
      const colors = [0xffcf56, 0x68dc93, 0xff6b7a, 0x70d6ff, 0xc38fff];
      for (let i = 0; i < 26; i++) {
        const cy = ((this.elapsed * (95 + (i % 4) * 22) + i * 39) % 440) - 220;
        const cx = -230 + (i * 37) % 460 + Math.sin(this.elapsed * 4 + i) * 16;
        art.fillStyle(colors[i % colors.length], .92).fillRect(x + cx * s, y + cy * s, (8 + (i % 3) * 3) * s, (5 + (i % 2) * 4) * s);
      }
    }
    if (outMoney) {
      // Raining dollar bills & gold coins!
      for (let i = 0; i < 18; i++) {
        const my = ((this.elapsed * (85 + (i % 3) * 25) + i * 47) % 420) - 210;
        const mx = -220 + (i * 49) % 440 + Math.sin(this.elapsed * 3.5 + i) * 18;
        if (i % 3 === 0) {
          oval(mx, my, 15, 15, 0xe8b931);
          oval(mx, my, 9, 9, 0xffe478);
        } else {
          rect(mx - 16, my - 8, 32, 16, 0x4da857);
          rect(mx - 12, my - 5, 24, 10, 0x76cc7d);
          oval(mx, my, 7, 7, 0x2f7538);
        }
      }
    }
    if (outNobel) {
      // Gold Nobel medal on crimson ribbon descending onto his chest + star sparkles!
      const dropP = cinPhase === 'result' ? 1 : Math.min(1, outT / .78);
      const my = Phaser.Math.Linear(-180, 74, 1 - (1 - dropP) ** 3);
      line(-48+head, my-52, -26+head, my-6, 0xc43530, 8);
      line(-6+head, my-52, -26+head, my-6, 0xc43530, 8);
      oval(-26+head, my+10, 34, 34, ink);
      oval(-26+head, my+10, 28, 28, 0xf2be38);
      oval(-26+head, my+10, 20, 20, 0xffe484);
      if (!reducedMotion) {
        for (let i = 0; i < 8; i++) {
          const ang = this.elapsed * 2 + i * Math.PI / 4;
          const rad = 75 + Math.sin(this.elapsed * 5 + i) * 16;
          oval(-34 + head + Math.cos(ang) * rad, -10 + Math.sin(ang) * rad * .7, 8, 8, i % 2 ? 0xffe484 : 0xffffff);
        }
      }
    }
    if (outSmoke) {
      for (let i = 0; i < 12; i++) {
        const rise = reducedMotion ? i / 12 : (this.elapsed * .55 + i / 12) % 1;
        art.fillStyle(0xd8e2dc, (1 - rise * .6) * .55).fillEllipse(
          x + (-140 + (i * 53) % 340 + Math.sin(rise * 5 + i) * 24) * s,
          y + (130 - rise * 310) * s,
          (60 + rise * 75) * s, (45 + rise * 55) * s
        );
      }
    }
    if (outFlood) {
      const level = cinPhase === 'result' ? -8 : Phaser.Math.Linear(145, -8, Math.min(1, outT * 1.1));
      art.fillStyle(0x4cb8d4, .58).fillRect(0, y + level * s, width, height);
      // Yellow cartoon snorkel sticking up next to his goggles
      line(18+head, -10-lift, 18+head, -95-lift, 0xffcc4d, 7);
      line(18+head, -95-lift, 28+head, -95-lift, 0xffcc4d, 7);
      if (!reducedMotion) {
        for (let i = 0; i < 4; i++) {
          const bp = (this.elapsed * 1.4 + i * .25) % 1;
          art.lineStyle(2 * s, 0xe8fbff, 1 - bp).strokeCircle(x + (28 + head + Math.sin(bp * 8) * 6) * s, y + (-102 - lift - bp * 42) * s, (4 + i) * s);
        }
      }
    }
    if (playing && !einsteinDust) {
      for (const [index, hand] of laboratory.hands.entries()) {
        const left = index === 0;
        const shoulder = left ? -96 : 17;
        const rawReach = hand.gesturePoint ?? ((hand.pressed || hand.reaching > 0) ? hand.reachPoint : null);
        const restingLow = Boolean(hand.gesturePoint && !hand.item && (hand.gesturePoint.y - y) / s > 152);
        const reach = restingLow ? null : rawReach;
        const scrub = hand.wiping && !reducedMotion ? Math.sin(this.elapsed * 22) * 26 : 0;
        const victoryRaise = (outKind === 'victory' || outShades) && !left;
        const suspenseTaste = cinSuspense && !cinEmptyPeek && !left;
        const mehShrug = outMeh;
        const handsUp = outPolice || outMoney || outNobel;
        const watchCheck = outWatch && left;
        const gluePull = outGlue;
        const targetX = victoryRaise ? 76
          : handsUp ? (left ? -128 : 72)
          : watchCheck ? -52
          : gluePull ? (left ? -58 : 2)
          : suspenseTaste ? 18
          : mehShrug ? (left ? -136 : 82)
          : hand.wiping ? 103 + scrub
          : hand.held ? (left ? 78 : 131)
          : reach ? (reach.x-x)/s : (left ? -116 : 58);
        const targetY = victoryRaise ? -66 - (reducedMotion ? 0 : Math.sin(this.elapsed * 5) * 8)
          : handsUp ? -74
          : watchCheck ? 18
          : gluePull ? 18
          : suspenseTaste ? -10 - (reducedMotion ? 0 : Math.sin(outT * 4) * 5)
          : mehShrug ? 82
          : hand.wiping ? 132
          : hand.held ? 48-flaskRise
          : reach ? (reach.y-y)/s : 123;
        const arm = this.armPositions[index];
        const blend = reducedMotion ? 1 : 1-Math.exp(-delta/(hand.gesturePoint ? 22 : 44));
        arm.x = Phaser.Math.Linear(arm.x,targetX,blend);
        arm.y = Phaser.Math.Linear(arm.y,targetY,blend);
        const elbowX = Phaser.Math.Linear(shoulder,arm.x,.46)+(left ? -13 : 13);
        const elbowY = Phaser.Math.Linear(61,arm.y,.56)+16;
        line(shoulder,61,elbowX,elbowY,ink,27);
        line(elbowX,elbowY,arm.x,arm.y,ink,27);
        oval(elbowX,elbowY,27,27,ink);
        line(shoulder,61,elbowX,elbowY,0xb8cebc,19);
        line(elbowX,elbowY,arm.x,arm.y,0xb8cebc,19);
        oval(elbowX,elbowY,19,19,0xb8cebc);
        if (victoryRaise || suspenseTaste) {
          const cupColor = Phaser.Display.Color.GetColor(...liquidColor(laboratory.mix));
          const cx = arm.x + 2, cy = arm.y - 34;
          shape([[cx-18,cy-18],[cx+18,cy-18],[cx+12,cy+14],[cx-12,cy+14]],0xc8e8dc);
          shape([[cx-13,cy-4],[cx+13,cy-4],[cx+9,cy+11],[cx-9,cy+11]],cupColor);
          line(cx,cy+14,cx,cy+28,ink,6);
          line(cx,cy+14,cx,cy+28,0xc8e8dc,3);
          oval(cx,cy+29,24,6,0xc8e8dc);
          if (victoryRaise && !reducedMotion) {
            for (let i = 0; i < 6; i++) {
              const ang = this.elapsed * 2.2 + i * Math.PI / 3;
              const rad = 28 + Math.sin(this.elapsed * 6 + i) * 6;
              oval(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * .75, 6, 6, i % 2 ? 0xffdf78 : 0x9ef5bc);
            }
          }
        } else if (hand.item?.id === 'stirrer') {
          const stir = hand.held ? Math.sin(this.elapsed*18)*9 : 0;
          const tipX = hand.held ? 103+stir : arm.x+12;
          const tipY = hand.held ? 118-flaskRise : arm.y+48;
          line(arm.x-12,arm.y-28,tipX,tipY,ink,7);
          line(arm.x-12,arm.y-28,tipX,tipY,hand.item.color,4);
        } else if (hand.item?.id === 'cloth') {
          shape([[arm.x-16,arm.y-6],[arm.x+16,arm.y-8],[arm.x+18,arm.y+12],[arm.x-14,arm.y+14]],hand.item.color);
          line(arm.x-10,arm.y+2,arm.x+12,arm.y+1,0xc99f54,2.5);
          if (hand.wiping && !reducedMotion) {
            oval(arm.x + Math.sin(this.elapsed * 18) * 16, arm.y + 14, 7, 7, 0xfff5d4);
          }
        } else if (hand.item?.id === 'letter') {
          const burn = laboratory.letterBurn;
          const paperCol = burn > .35 ? 0x9c7b52 : 0xe8d5a8;
          shape([[arm.x-17,arm.y-22],[arm.x+15,arm.y-20],[arm.x+18,arm.y+12],[arm.x-14,arm.y+15]],paperCol);
          line(arm.x-10,arm.y-12,arm.x+10,arm.y-11,0x6e5539,2);
          line(arm.x-10,arm.y-5,arm.x+8,arm.y-4,0x6e5539,2);
          oval(arm.x+6,arm.y+5,8,8,0xc9423a);
          if (burn > .04) {
            const fl = reducedMotion ? 0 : Math.sin(this.elapsed * 26) * 4;
            shape([[arm.x-14,arm.y+14],[arm.x-4,arm.y+2-burn*14+fl],[arm.x+6,arm.y+10],[arm.x+14,arm.y-burn*12-fl],[arm.x+17,arm.y+12]],0xff8b3d,0xd64526);
            oval(arm.x, arm.y + 10 - burn * 8, 12, 10, 0xffe478);
          }
        } else if (hand.item) {
          const neck = arm.x+(left ? 13 : -13);
          if (hand.held && laboratory.mix.flows[hand.item.ingredientIndex] > 0) {
            line(neck,arm.y+7,103,105-flaskRise,hand.item.color,4);
          }
          oval(arm.x,arm.y-6,31,28,ink);
          oval(arm.x,arm.y-6,24,21,hand.item.color);
          line(arm.x,arm.y-6,hand.held ? neck : arm.x,hand.held ? arm.y+5 : arm.y-25,hand.item.color,9);
        }
        if (watchCheck) {
          oval(arm.x + 8, arm.y - 4, 18, 18, ink);
          oval(arm.x + 8, arm.y - 4, 13, 13, 0xfff5d4);
          line(arm.x + 8, arm.y - 4, arm.x + 8, arm.y - 9, ink, 2);
          line(arm.x + 8, arm.y - 4, arm.x + 12, arm.y - 4, 0xd64538, 2);
        }
        oval(arm.x,arm.y,24,20,ink);
        oval(arm.x,arm.y,17,14,0xf5bf87);
      }
    } else if (!playing) {
      const handX = 89-recoil*29;
      const handY = reducedMotion ? 60 : 60+Math.sin(t*5)*7-recoil*42;
      line(12,56,52,92,ink,29);
      line(12,56,52,92,0xe2e7ce,20);
      line(44,86,handX,handY,ink,19);
      line(44,86,handX,handY,0xb8cebc,13);
      oval(handX,handY,26,25,ink);
      oval(handX,handY,19,18,0xf5bf87);
      line(handX,handY-14,handX+14,handY+37,ink,8);
      line(handX,handY-14,handX+14,handY+37,0x99cec2,4);
      if (wiping) {
        const reach = Phaser.Math.Clamp(Math.min(wipe,1-wipe)*8,0,1);
        const gloveX = Phaser.Math.Linear(-103,-82+85*wipe+head,reach);
        const gloveY = Phaser.Math.Linear(122,-21+Math.sin(wipe*Math.PI*4)*10-lift,reach);
        line(-103,84,gloveX,gloveY,ink,27);
        line(-103,84,gloveX,gloveY,0xb8cebc,19);
        oval(gloveX,gloveY,31,23,ink);
        oval(gloveX,gloveY,24,16,0xf4e6bc);
        for (let i=0;i<6;i++) {
          const drift = (wipe*4+i/6)%1;
          art.fillStyle(0xb5a38c,(1-drift)*reach).fillCircle(
            x+(gloveX+(i-2.5)*drift*16)*s,y+(gloveY-drift*37)*s,(2+drift*4)*s
          );
        }
      }
    }

    const flaskShape = (points,color) => shape(points.map(([a,b]) => [a,b-flaskRise]),color);
    if (playing) {
      const { spilled, draining } = laboratory.mix;
      const liquid = Phaser.Display.Color.GetColor(...liquidColor(laboratory.mix));
      // Scorch mark on counter after a spill+burner explosion
      if (laboratory.scorch > .02) {
        art.fillStyle(0x1f1918, .72 * laboratory.scorch).fillEllipse(x + 103 * s, y + 148 * s, 128 * s, 16 * s);
      }
      // Puddle on wooden counter
      if (spilled > .1) {
        const spread = Math.min(1, spilled / 120);
        const puddleW = 46 + spread * 170;
        const puddleH = 9 + spread * 12;
        art.fillStyle(liquid, .72).fillEllipse(x + 103 * s, y + 148 * s, puddleW * s, puddleH * s);
        art.fillStyle(0xffffff, .22).fillEllipse(x + (95 - spread * 12) * s, y + 146 * s, puddleW * .42 * s, puddleH * .35 * s);
        if (spilled > 22) {
          const dripLen = Math.min(28, (spilled - 22) * .35);
          art.fillStyle(liquid, .78).fillRoundedRect(x + 74 * s, y + 149 * s, 6 * s, dripLen * s, 3 * s);
          art.fillStyle(liquid, .78).fillRoundedRect(x + 126 * s, y + 149 * s, 5 * s, (dripLen * .75) * s, 2.5 * s);
        }
      }
      // Drain pipe connected to lower-right of the flask down through the counter
      line(132, 130 - flaskRise, 162, 130 - flaskRise, ink, 12);
      line(162, 130 - flaskRise, 162, 166, ink, 12);
      line(132, 130 - flaskRise, 162, 130 - flaskRise, 0x3b5c57, 7);
      line(162, 130 - flaskRise, 162, 166, 0x3b5c57, 7);
      if (draining) {
        line(132, 130 - flaskRise, 162, 130 - flaskRise, liquid, 5.5);
        line(162, 130 - flaskRise, 162, 166, liquid, 5.5);
        if (!reducedMotion) {
          for (let i = 0; i < 4; i++) {
            const p = (this.elapsed * 2.8 + i * .25) % 1;
            const py = (130 - flaskRise) + p * (36 + flaskRise);
            art.fillStyle(0xffffff, .65).fillCircle(x + 162 * s, y + py * s, 2.1 * s);
          }
        }
      }
      // Drain valve handle on pipe
      oval(162, 121, 18, 18, ink);
      oval(162, 121, 12, 12, laboratory.draining ? 0xffb949 : 0x6f9990);
      line(155, 121, 169, 121, ink, 3);
      // Big red finish button on the wooden counter
      const pressShift = laboratory.servePress > 0 ? 4 : 0;
      shape([[-162,143],[-116,143],[-120,132],[-158,132]],0x3c5250);
      shape([[-155,132+pressShift],[-123,132+pressShift],[-126,121+pressShift],[-152,121+pressShift]],0xd9443a);
      oval(-139, 123 + pressShift, 22, 6, 0xff8375);
    }
    flaskShape([[93,75],[112,75],[112,99],[140,129],[135,140],[69,140],[66,130],[93,99]],0xbddecc);
    if (playing) {
      const { total, foam, spilling, evaporating } = laboratory.mix;
      const surface = 136-total/capacity*31;
      const edge = 9+(surface-99)*.83;
      const liquid = Phaser.Display.Color.GetColor(...liquidColor(laboratory.mix));
      if (total > 0) flaskShape([[103-edge,surface],[103+edge,surface],[134,135],[72,135]],liquid);
      if (foam > .5) oval(103,surface-flaskRise,edge*1.9,Math.min(18,foam*.32),0xeef5d9);
      if (total > 0 && laboratory.stirring) {
        oval(103+Math.sin(this.elapsed*18)*edge*.35,surface-flaskRise,edge*.9,3,0xeef5d9);
      }
      if (evaporating && !reducedMotion) {
        for (let i = 0; i < 5; i++) {
          const sp = (this.elapsed * 1.1 + i * .2) % 1;
          art.fillStyle(0xeaf5ef, (1 - sp) * .58).fillEllipse(
            x + (103 + Math.sin(sp * 7 + i * 2) * 14) * s,
            y + (68 - flaskRise - sp * 78) * s,
            (10 + sp * 22) * s, (8 + sp * 16) * s
          );
        }
      }
      if (spilling) {
        const wave = reducedMotion ? 0 : Math.sin(this.elapsed * 26) * 2;
        oval(103, 75 - flaskRise, 22, 6, liquid);
        line(93, 76 - flaskRise, 89 + wave * .4, 102 - flaskRise, liquid, 4.5);
        line(89 + wave * .4, 102 - flaskRise, 71, 145, liquid, 4);
        line(112, 76 - flaskRise, 116 - wave * .4, 102 - flaskRise, liquid, 4.5);
        line(116 - wave * .4, 102 - flaskRise, 134, 145, liquid, 4);
        if (!reducedMotion) {
          for (let i = 0; i < 6; i++) {
            const p = (this.elapsed * 3.2 + i / 6) % 1;
            const side = i % 2 === 0 ? -1 : 1;
            const dx = 103 + side * (16 + p * 38);
            const dy = (78 - flaskRise) + p * p * (70 + flaskRise);
            art.fillStyle(liquid, 1 - p * .6).fillCircle(x + dx * s, y + dy * s, (3.2 - p * 1.4) * s);
          }
        }
      }
    } else {
      shape([[79,120],[128,120],[137,132],[132,137],[73,137],[70,131]],soot ? 0xe47d55 : 0x78c58e);
    }
    line(94,76-flaskRise,111,76-flaskRise,0xeff7d4,4);
    line(96,91-flaskRise,96,101-flaskRise,0xeff7d4,2);
    line(96,101-flaskRise,80,121-flaskRise,0xeff7d4,2);
    if (playing) {
      line(81,104,76,141,ink,4);
      line(125,104,130,141,ink,4);
      line(80,106,126,106,0x698782,5);
      oval(103,140,36,7,0x38484a);
      rect(99,125,8,15,0x6a8a8a);
      rect(96,122,14,5,ink);
      if (laboratory.burning) {
        const flicker = reducedMotion ? 0 : Math.sin(this.elapsed*20)*3;
        shape([[97,122],[95,115],[103,108+flicker],[111,116],[109,122]],0xff934f,0xd65e38);
        shape([[101,122],[103,115+flicker],[107,120],[106,122]],0xffe584,0xffbb59);
      }
      if (laboratory.letterAshTime > 0 && !reducedMotion) {
        const ashP = 1 - laboratory.letterAshTime / 2.6;
        for (let i = 0; i < 8; i++) {
          art.fillStyle(0x4b4744, (1 - ashP) * .85).fillCircle(
            x + (95 + Math.sin(i * 2.1 + ashP * 6) * 26) * s,
            y + (112 - ashP * 90 - (i % 3) * 12) * s,
            (2.5 + (i % 2)) * s
          );
        }
      }
      const firstBottle = width < 700 ? -245 : width < 1450 ? -268 : -368;
      const bottleStep = width < 700 ? 50 : width < 1450 ? 52 : 58;
      for (const [index, item] of laboratory.items.entries()) {
        if (laboratory.hands.some(hand => hand.item === item)) continue;
        if (item.id === 'letter' && laboratory.letterAshTime > 0) continue;
        const rod = item.id === 'stirrer';
        const rag = item.id === 'cloth';
        const doc = item.id === 'letter';
        let a = rod ? -214 : rag ? -266 : doc ? -10 : firstBottle+index*bottleStep;
        let b = rod ? 114 : rag ? 119 : doc ? 120 : -241;
        let angle = -.59;
        if (item.position) {
          const { position } = item;
          const centerX = (Phaser.Math.Clamp(position.x*width,24*s,width-24*s)-baseX)/s;
          const releaseY = (position.y*height-y)/s;
          a = centerX-20;
          const start = releaseY-(rod || rag || doc ? 15 : 32);
          const falling = start+430*position.fallTime**2;
          if (position.surface === null) {
            const aboveShelf = centerX >= shelves.left && centerX <= shelves.left+shelves.width;
            const shelf = aboveShelf ? shelves.tops.find(top => releaseY <= top+7) : undefined;
            const surface = shelf ?? counterTop;
            if (falling+(rod || rag || doc ? 30 : 69) >= surface) position.surface = surface;
          }
          b = position.surface === null ? falling : position.surface-(rod || rag || doc ? 20 : 69);
          if (position.surface !== null) angle = 0;
        }
        laboratory.placeBottle(item,x+(a-4)*s,y+(b-7)*s,47*s,(rod || rag || doc ? 39 : 75)*s);
        if (rod) {
          const dx = Math.cos(angle)*19;
          const dy = Math.sin(angle)*19;
          line(a+20-dx,b+15-dy,a+20+dx,b+15+dy,ink,8);
          line(a+20-dx,b+15-dy,a+20+dx,b+15+dy,item.color,4);
        } else if (rag) {
          shape([[a+3,b+10],[a+36,b+8],[a+39,b+24],[a+6,b+26]],item.color);
          line(a+10,b+17,a+32,b+16,0xc99f54,2.5);
          line(a+12,b+21,a+28,b+20,0xc99f54,2);
        } else if (doc) {
          shape([[a+2,b+8],[a+38,b+6],[a+41,b+26],[a+5,b+28]],0xe8d5a8);
          line(a+9,b+14,a+31,b+13,0x6e5539,2);
          line(a+10,b+19,a+25,b+18,0x6e5539,2);
          oval(a+31,b+21,9,9,0xc9423a);
        } else bottle(a,b,item.color);
      }
      for (const [index, hand] of laboratory.hands.entries()) {
        const point = hand.gesturePoint;
        if (!point) continue;
        const color = index === 0 ? 0x7dcced : 0xffcf77;
        const usingGesture = hand.gesture === 'pinch' || hand.gesture === 'fist';
        art.lineStyle(2,color).strokeCircle(point.x,point.y,usingGesture ? 8 : 12);
        if (usingGesture) art.fillStyle(color).fillCircle(point.x,point.y,4);
      }
    }
    for (let i=0;i<(playing ? 0 : 7);i++) {
      const lift = (t*25+i*11)%76;
      oval(104+Math.sin(i+t*2)*14,118-lift,5+i%3,5+i%3,soot ? 0xffb48a : 0xcbec9f);
    }

    if (blast || outBlast) {
      const p = blast ? (t-7)/.85 : outT/.75;
      const reach = Math.min(1,p*2.3);
      const cloudX = Phaser.Math.Linear(102,-49+head,reach);
      const cloudY = Phaser.Math.Linear(66,-44-lift,reach);
      for (let i=0;i<7;i++) {
        const angle = i*Math.PI*2/7;
        const radius = 17+p*(reducedMotion ? 12 : 36);
        const opacity = reducedMotion ? .6*Math.sin(p*Math.PI) : 1-p*.75;
        art.fillStyle(i%2 ? 0xffd175 : 0xe87338,opacity).fillEllipse(
          x+(cloudX+Math.cos(angle)*radius)*s,y+(cloudY+Math.sin(angle)*radius)*s,
          (42+p*56)*s,(36+p*46)*s
        );
      }
      for (let i=0;i<(reducedMotion ? 0 : 12);i++) {
        const angle = i*Math.PI/6;
        oval(99+Math.cos(angle)*(30+p*120),65+Math.sin(angle)*(30+p*78)-p*40,11,9,0xfcc466);
      }
    } else if (soot) {
      for (let i=0;i<5;i++) {
        const rise = ((t-7.85)*.68+i*.2)%1;
        art.fillStyle(0xa6ad8f,(1-rise)*.65).fillEllipse(
          x+(104+Math.sin(rise*6)*19)*s,y+(68-rise*124)*s,(15+rise*62)*s,(12+rise*47)*s
        );
      }
    }
  }
}

game = new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'game',
  backgroundColor: '#224741',
  scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
  scene: Lab,
});
syncGameScale();
