import Phaser from 'phaser';
import './style.css';
import { createLaboratory } from './laboratory.js';
import { createCameraControls } from './camera.js';
import { capacity } from './mixture-model.js';
import { liquidColor } from './mixture-view.js';

const laboratory = createLaboratory(playSound);
createCameraControls((index, point, gesture) => laboratory.trackHand(index, point, gesture));
const shelves = { left: -415, width: 780, tops: [-174, -62] };
const counterTop = 141;

const defaults = { master: 75, music: 45, effects: 55, muted: false, assisted: false };
const settings = { ...defaults };
try { Object.assign(settings, JSON.parse(localStorage.getItem('chemical-settings'))); } catch {}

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
  button.addEventListener('click', () => document.getElementById(button.dataset.open).showModal());
}
for (const [key, fallback] of Object.entries(defaults)) {
  const input = document.getElementById(key);
  const readout = document.getElementById(`${key}-value`);
  const syncVolume = () => {
    if (!readout) return;
    const percentage = `${input.value}%`;
    readout.textContent = percentage;
    input.style.setProperty('--volume', percentage);
    input.setAttribute('aria-valuetext', percentage);
  };
  if (typeof fallback === 'boolean') input.checked = settings[key] === true;
  else {
    settings[key] = Number.isFinite(settings[key]) ? Phaser.Math.Clamp(settings[key], 0, 100) : fallback;
    input.value = settings[key];
    settings[key] = Number(input.value);
    syncVolume();
  }
  input.addEventListener('input', () => {
    settings[key] = input.type === 'checkbox' ? input.checked : Number(input.value);
    syncVolume();
    try { localStorage.setItem('chemical-settings', JSON.stringify(settings)); } catch {}
    updateAudio();
    if (key === 'assisted') laboratory.setAssisted(settings.assisted);
  });
}
laboratory.setAssisted(settings.assisted);
const fullscreen = document.getElementById('fullscreen');
fullscreen.addEventListener('click', async () => {
  const status = document.getElementById('status');
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    status.textContent = '';
  } catch { status.textContent = 'El navegador no permite activar la pantalla completa.'; }
});
document.addEventListener('fullscreenchange', () => {
  fullscreen.textContent = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa';
});

class Lab extends Phaser.Scene {
  create() {
    this.art = this.add.graphics();
    this.backdropArt = this.make.graphics({}, false);
    this.backdrop = this.add.image(0,0,'__WHITE').setOrigin(0).setDepth(-1);
    this.elapsed = 0;
    this.burst = -1;
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.armPositions = [{ x: -108, y: 131 }, { x: 62, y: 131 }];
  }

  update(_now, delta) {
    const { width, height } = this.scale;
    const playing = laboratory.active;
    if (playing) laboratory.tick(delta / 1000);
    this.elapsed += delta / 1000;
    const elapsed = this.elapsed + 3;
    const reducedMotion = this.motion.matches;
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
    const s = Math.min(width / (width < 860 ? 540 : 960), height / (playing && width < 860 ? 800 : 570));
    const baseX = width * (width < 860 ? .53 : .71);
    const x = cinema ? Phaser.Math.Linear(baseX, width * .52, .85) : baseX;
    const y = width < 860 ? height * .52 - 141 * s : height * (playing ? .47 : .51);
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
      if (this.textures.exists('lab-backdrop')) this.textures.remove('lab-backdrop');
      art.generateTexture('lab-backdrop',width,height);
      this.backdrop.setTexture('lab-backdrop');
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
    const outVictory = outKind === 'victory';
    const outFail = outKind === 'fail';

    const lean = Math.max(0,1-Math.abs(t-6.25)/1.7);
    const recoil = blast ? Math.sin(Math.PI*(t-7)/.85)**.45 :
      outBlast ? Math.sin(Math.PI*(outT/.75))**.5 : 0;
    const shake = !playing && t >= 7.85 && t < 8.55
      ? Math.sin((t-7.85)*(reducedMotion ? 9 : 34))*(reducedMotion ? 4 : 13)*(8.55-t)/.7
      : outToxic && !reducedMotion ? Math.sin(this.elapsed * 24) * 3.5
      : outBacteria && cinPhase === 'action' && outT > .4 && outT < 1.3 && !reducedMotion ? Math.sin(outT * 30) * 6
      : outSoot && cinPhase === 'action' && outT < 1.5 && !reducedMotion ? Math.sin(outT * 32) * 8 * (1.5 - outT) : 0;
    const wiping = !playing && t >= 8.55 && t < 10;
    const wipe = Phaser.Math.Clamp((t-8.55)/1.4,0,1);
    const aim = playing && !cinema ? laboratory.aimPoint() : null;
    const proud = playing ? outVictory : t > 10;
    const startled = blast || outBlast || outSoot || outFoam || (outBacteria && (cinPhase === 'result' || outT >= .42)) || (playing && !cinema && laboratory.mix.spilling);
    const head = playing ? (cinEmptyPeek ? 36 : outBlast ? -18 : outBacteria && (cinPhase === 'result' || outT >= .42) ? -14 + shake : outVictory ? 4 : shake) :
      reducedMotion ? shake-recoil*5 : lean*18-recoil*34+shake+Math.sin(t*2)*3;
    const lift = cinEmptyPeek ? -10 : recoil*(reducedMotion ? 2 : 16)+Math.abs(shake)*.35 + (outVictory && !reducedMotion ? Math.abs(Math.sin(this.elapsed * 5)) * 5 : 0);
    shape([[-113,143],[-118,63],[-87,19],[-42,15],[16,23],[51,75],[56,143]],0xe2e7ce);
    shape([[-114,66],[-92,39],[-97,120],[-79,143],[-113,143]],0xa3bbaf);
    shape([[-77,24],[-55,19],[-28,63],[-60,99]],0xb2c8af);
    shape([[-44,18],[-17,19],[4,35],[-23,71]],0xf6f2d6);
    shape([[-43,28],[-29,42],[-7,30],[-8,53],[-25,59],[-42,50]],0xca583e);
    oval(-29,47,12,13,0xf28455);
    line(-28,71,-24,142,0x98b5a5,2);
    for (const buttonY of [89,111,133]) oval(-20,buttonY,5,5,0x65847b);
    rect(17,84,4,23,0xcf6348);
    rect(24,80,4,25,0x497363);
    shape([[9,94],[36,94],[34,117],[21,122],[10,115]],0x98b5a5);

    const skinMain = outToxic ? 0x86c96c : 0xe6a679;
    const skinShade = outToxic ? 0x5c9e4c : 0xb86b51;
    const noseColor = outToxic ? 0x99d97e : 0xf5bf87;
    const face = (a,b,w,h,color) => oval(a+head,b-lift,w,h,color);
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
    const blink = (t%3.6 > 3.46 || (t>10.4 && t<10.8));
    const look = cinEmptyPeek ? 9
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
    } else if (outMeh) {
      // Unimpressed half-lidded "meh" eyes
      face(-62,-48,10,9,ink);
      face(-15,-51,10,9,ink);
      rect(-82+head,-67-lift,37,14,0x507c6e);
      rect(-35+head,-70-lift,37,14,0x507c6e);
      line(-82+head,-53-lift,-45+head,-53-lift,ink,3);
      line(-35+head,-56-lift,2+head,-56-lift,ink,3);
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
    if (playing) {
      for (const [index, hand] of laboratory.hands.entries()) {
        const left = index === 0;
        const shoulder = left ? -96 : 17;
        const reach = hand.gesturePoint ?? ((hand.pressed || hand.reaching > 0) ? hand.reachPoint : null);
        const scrub = hand.wiping && !reducedMotion ? Math.sin(this.elapsed * 22) * 26 : 0;
        const victoryRaise = outVictory && !left;
        const suspenseTaste = cinSuspense && !cinEmptyPeek && !left;
        const mehShrug = outMeh;
        const targetX = victoryRaise ? 76
          : suspenseTaste ? 18
          : mehShrug ? (left ? -136 : 82)
          : hand.wiping ? 103 + scrub
          : hand.held ? (left ? 78 : 131)
          : reach ? (reach.x-x)/s : (left ? -116 : 58);
        const targetY = victoryRaise ? -66 - (reducedMotion ? 0 : Math.sin(this.elapsed * 5) * 8)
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
          const cupColor = Phaser.Display.Color.GetColor(...liquidColor(laboratory.mix.dye));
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
        oval(arm.x,arm.y,24,20,ink);
        oval(arm.x,arm.y,17,14,0xf5bf87);
      }
    } else {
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
      const { dye, spilled, draining } = laboratory.mix;
      const liquid = Phaser.Display.Color.GetColor(...liquidColor(dye));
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
      const { total, dye, foam, spilling } = laboratory.mix;
      const surface = 136-total/capacity*31;
      const edge = 9+(surface-99)*.83;
      const liquid = Phaser.Display.Color.GetColor(...liquidColor(dye));
      if (total > 0) flaskShape([[103-edge,surface],[103+edge,surface],[134,135],[72,135]],liquid);
      if (foam > .5) oval(103,surface-flaskRise,edge*1.9,Math.min(18,foam*.32),0xeef5d9);
      if (total > 0 && laboratory.stirring) {
        oval(103+Math.sin(this.elapsed*18)*edge*.35,surface-flaskRise,edge*.9,3,0xeef5d9);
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
      const firstBottle = width < 700 ? -222 : width < 1450 ? -234 : -350;
      for (const [index, item] of laboratory.items.entries()) {
        if (laboratory.hands.some(hand => hand.item === item)) continue;
        if (item.id === 'letter' && laboratory.letterAshTime > 0) continue;
        const rod = item.id === 'stirrer';
        const rag = item.id === 'cloth';
        const doc = item.id === 'letter';
        let a = rod ? -214 : rag ? -266 : doc ? -10 : firstBottle+index*65;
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

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'game',
  backgroundColor: '#224741',
  scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
  scene: Lab,
});
