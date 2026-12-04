import { createMixtureModel, ingredientIds } from './mixture-model.js';
import { createMixtureView, iconSvg } from './mixture-view.js';

const ingredients = [
  { id: 'water', name: 'Agua', color: 0x7dcced, flow: 32, description: 'Aumenta el volumen y diluye el color.' },
  { id: 'dye', name: 'Colorante', color: 0xac83eb, flow: 10, description: 'Vuelve violeta la mezcla.' },
  { id: 'glycerin', name: 'Glicerina', color: 0xf1bd63, flow: 18, description: 'Espesa la mezcla y hace que la espuma dure más.' },
  { id: 'reagent', name: 'Reactivo ficticio', color: 0x9bd67a, flow: 16, description: 'Sube la temperatura, genera espuma y es inflamable si se derrama.' },
];

const stirrer = {
  id: 'stirrer', name: 'Varilla', color: 0xcdded6,
  description: 'Sujétala sobre el mezclador para agitar y reducir la espuma.',
};

const cloth = {
  id: 'cloth', name: 'Trapo', color: 0xead18f,
  description: 'Sujétalo sobre el charco de la mesa para limpiar líquido derramado.',
};

const letterItem = {
  id: 'letter', name: 'Carta de reto', color: 0xe6d2a2,
  description: 'Acércala a los ojos o haz doble clic para leer el reto. ¡No la acerques al mechero encendido!',
};

const format = new Intl.NumberFormat('es', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat('es', { maximumFractionDigits: 0 });
const ml = amount => `${format.format(amount)} mL`;

const challenges = [
  {
    id: 'violet-base',
    title: 'Encargo I · Tinte Violeta Base',
    story: 'El laboratorio solicita una muestra violeta estable sin derramar ni una gota sobre la mesa.',
    targets: { total: { min: 110, max: 180 }, dye: { min: 8, max: 16 }, noSpill: true },
  },
  {
    id: 'warm-infusion',
    title: 'Encargo II · Infusión Tibia',
    story: 'Calienta la mezcla con el mechero hasta la banda térmica. Si te pasas, abre la ventana para enfriar con viento.',
    targets: { total: { min: 100, max: 160 }, temperature: { min: 28, max: 34 }, noSpill: true },
  },
  {
    id: 'controlled-foam',
    title: 'Encargo III · Espuma Controlada',
    story: 'Genera espuma con reactivo y mantenla en rango usando glicerina, varilla o la brisa de la ventana.',
    targets: { foam: { min: 20, max: 38 }, temperature: { min: 22, max: 36 }, noSpill: true },
  },
  {
    id: 'tempered-reaction',
    title: 'Encargo IV · Reacción Templada',
    story: 'Equilibra volumen, temperatura y espuma simultáneamente. Usa la válvula de drenaje si excedes el volumen.',
    targets: { total: { min: 140, max: 210 }, temperature: { min: 32, max: 40 }, foam: { min: 12, max: 28 }, noSpill: true },
  },
  {
    id: 'violet-elixir',
    title: 'Encargo V · Elixir Violeta Tibio',
    story: 'Logra el tono violeta y calor ideal manteniendo la espuma baja y la mesa impecable.',
    targets: { total: { min: 150, max: 220 }, dye: { min: 10, max: 16 }, temperature: { min: 29, max: 35 }, foam: { max: 10 }, noSpill: true },
  },
  {
    id: 'master-formula',
    title: 'Encargo VI · Fórmula Maestra',
    story: 'Prueba final de sistemas continuos: domina las cuatro variables al mismo tiempo sin accidentes.',
    targets: { total: { min: 180, max: 230 }, dye: { min: 8, max: 14 }, temperature: { min: 34, max: 42 }, foam: { min: 24, max: 42 }, noSpill: true },
  },
];

const criterionMeta = {
  total: { icon: 'total', label: 'Volumen', unit: 'mL' },
  dye: { icon: 'dye', label: 'Colorante', unit: '%' },
  temperature: { icon: 'temperature', label: 'Temperatura', unit: '°C' },
  foam: { icon: 'foam', label: 'Espuma', unit: 'mL' },
};

function getRank(doneCount) {
  if (doneCount >= challenges.length) return 'Maestro Químico';
  if (doneCount >= 5) return 'Químico Senior';
  if (doneCount >= 3) return 'Formulador';
  if (doneCount >= 1) return 'Técnico';
  return 'Aprendiz';
}

function rangeText(target, unit) {
  if (target.min != null && target.max != null) return `${whole.format(target.min)}–${whole.format(target.max)} ${unit}`;
  if (target.max != null) return `≤ ${whole.format(target.max)} ${unit}`;
  return `≥ ${whole.format(target.min)} ${unit}`;
}

function checkCriterion(value, target) {
  if (target.min != null && value < target.min) return 'low';
  if (target.max != null && value > target.max) return 'high';
  return 'ok';
}

export function createLaboratory(onSound = () => {}) {
  const get = id => document.getElementById(id);
  const root = get('laboratory');
  const menu = document.querySelector('main');
  const play = get('play');
  const mixer = get('lab-mixer');
  const burner = get('lab-burner');
  const drain = get('lab-drain');
  const serve = get('lab-serve');
  const winButton = get('lab-window');
  const details = get('lab-details');
  const rack = get('lab-rack');
  const feedback = get('lab-feedback');
  const goalTitle = get('lab-goal-title');
  const goalStory = get('lab-goal-story');
  const criteriaList = get('lab-criteria');
  const progressBadge = get('lab-progress');
  const rankBadge = get('lab-rank');
  const openLetterBtn = get('lab-open-letter');
  const cancelChallenge = get('lab-cancel-challenge');
  const volumeLabel = get('lab-volume');

  // Torn parchment letter modal & eye-peek card
  const letterModal = get('lab-letter-modal');
  const letterTitle = get('letter-title');
  const letterStory = get('letter-story');
  const letterTargets = get('letter-targets');
  const letterAccept = get('letter-accept');
  const letterNext = get('letter-next');
  const letterFree = get('letter-free');
  const letterClose = get('letter-close');
  const letterPeek = get('lab-letter-peek');
  const peekTitle = get('peek-title');
  const peekStory = get('peek-story');
  const peekTargets = get('peek-targets');

  // Cinematic result overlay
  const cinemaCard = get('lab-cinema-card');
  const cinemaTitle = get('cinema-title');
  const cinemaSub = get('cinema-sub');
  const cinemaStats = get('cinema-stats');
  const cinemaFormulas = get('cinema-formulas');
  const cinemaContinue = get('cinema-continue');
  const cinemaRetry = get('cinema-retry');
  const cinemaCsv = get('cinema-csv');
  const cinemaToggleFormulas = get('cinema-toggle-formulas');

  const model = createMixtureModel();
  const view = createMixtureView(model, ingredients);

  const hands = ['left', 'right'].map(() => ({
    item: null, held: false, wiping: false, pressed: false, reaching: 0, reachPoint: null,
    gesturePoint: null, gestureTarget: null, gesture: 'neutral', grip: false, gestureUsed: false, openSince: null,
  }));

  const items = [...ingredients, stirrer, cloth, letterItem].map(ingredient => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.target = ingredient.id;
    button.setAttribute('aria-label', ingredient.name);
    const tip = document.createElement('span');
    tip.className = 'lab-bottle-tip';
    tip.id = `lab-tip-${ingredient.id}`;
    tip.setAttribute('role', 'tooltip');
    const name = document.createElement('strong');
    name.textContent = ingredient.name;
    tip.append(name, ingredient.description);
    button.setAttribute('aria-describedby', tip.id);
    button.append(tip);
    rack.append(button);
    return { ...ingredient, button, position: null, ingredientIndex: ingredientIds.indexOf(ingredient.id) };
  });

  const letterObj = items.find(item => item.id === 'letter');
  mixer.dataset.target = 'mixer';
  burner.dataset.target = 'burner';
  drain.dataset.target = 'drain';
  serve.dataset.target = 'serve';
  winButton.dataset.target = 'window';
  const targets = [...items.map(item => item.button), serve, mixer, burner, drain, winButton];
  const targetBounds = new WeakMap();
  const pointer = { x: 0, y: 0, visible: false };
  const completed = new Set();

  let score = 0;
  let aim = mixer;
  let active = false;
  let assisted = false;
  let emptyGag = 0;
  let challenge = -1;
  let previewIndex = 0;
  let burning = false;
  let draining = false;
  let windowOpen = false;
  let servePress = 0;
  let scorch = 0;
  let letterBurn = 0;
  let letterAshTime = 0;
  let letterEyeLatch = false;
  let cinematic = null; // { kind, phase: 'suspense'|'action'|'result', elapsed, suspenseDur, actionDur, title, sub, sound, passed }
  let mixerBounds;
  let spillBounds;
  let eyeBounds;
  let skipTick = false;

  function currentChallenge() {
    return challenge >= 0 ? challenges[challenge] : null;
  }

  function nextUncompletedIndex(from = 0) {
    for (let i = 0; i < challenges.length; i++) {
      const idx = (from + i) % challenges.length;
      if (!completed.has(challenges[idx].id)) return idx;
    }
    return from % challenges.length;
  }

  function syncHands() {
    for (const item of items) {
      const heldByHand = hands.some(hand => hand.item === item);
      const hiddenAsh = item === letterObj && letterAshTime > 0;
      item.button.hidden = heldByHand || hiddenAsh;
    }
  }

  function stopPouring() {
    for (const hand of hands) hand.held = hand.wiping = false;
  }

  function releaseHands() {
    stopPouring();
    for (const hand of hands) hand.pressed = false;
  }

  function toggleBurner(value = !burning) {
    burning = value;
    burner.setAttribute('aria-pressed', String(burning));
    burner.firstElementChild.textContent = burning ? 'Mechero encendido' : 'Mechero';
    if (burning && model.state.spillDangerous && !cinematic) {
      triggerSpillExplosion();
    }
  }

  function toggleDrain(value = !draining) {
    draining = value && model.state.total > .1;
    drain.setAttribute('aria-pressed', String(draining));
    drain.firstElementChild.textContent = draining ? 'Drenando...' : 'Drenar';
    onSound('drain');
  }

  function toggleWindow(value = !windowOpen) {
    windowOpen = value;
    winButton.setAttribute('aria-pressed', String(windowOpen));
    winButton.firstElementChild.textContent = windowOpen ? 'Ventana abierta' : 'Ventana';
    if (windowOpen) onSound('wind');
  }

  function renderLetterTargets(container, ch) {
    container.replaceChildren();
    for (const key of ['total', 'dye', 'temperature', 'foam']) {
      const target = ch.targets[key];
      if (!target) continue;
      const meta = criterionMeta[key];
      const li = document.createElement('li');
      li.innerHTML = `${iconSvg(meta.icon, 'chip-icon')}<strong>${meta.label}:</strong> ${rangeText(target, meta.unit)}`;
      container.append(li);
    }
    if (ch.targets.noSpill) {
      const li = document.createElement('li');
      li.innerHTML = `${iconSvg('shield', 'chip-icon')}<strong>Seguridad:</strong> Sin líquido derramado sobre la mesa`;
      container.append(li);
    }
  }

  function populateLetterModal() {
    const ch = challenges[previewIndex];
    const isActiveThis = challenge === previewIndex;
    const isDone = completed.has(ch.id);
    letterTitle.textContent = `${ch.title}${isDone ? ' (Completado)' : ''}`;
    letterStory.textContent = ch.story;
    renderLetterTargets(letterTargets, ch);
    letterAccept.hidden = isActiveThis;
    letterAccept.textContent = challenge < 0 ? 'Aceptar este reto' : 'Cambiar a este reto';
    letterFree.hidden = challenge < 0;
  }

  function openLetterModal() {
    if (cinematic || letterAshTime > 0) return;
    releaseHands();
    previewIndex = challenge >= 0 ? challenge : nextUncompletedIndex(previewIndex);
    populateLetterModal();
    if (!letterModal.open) letterModal.showModal();
  }

  function updateLetterPeek(visible) {
    if (!letterPeek) return;
    if (!visible || letterModal.open || cinematic) {
      letterPeek.hidden = true;
      return;
    }
    const idx = challenge >= 0 ? challenge : previewIndex;
    const ch = challenges[idx];
    peekTitle.textContent = ch.title;
    peekStory.textContent = challenge < 0
      ? `${ch.story} (Haz clic en "Leer carta" o doble clic en la carta para aceptarlo)`
      : ch.story;
    renderLetterTargets(peekTargets, ch);
    letterPeek.hidden = false;
  }

  function resetToFreeMode(message = '') {
    applyChallenge(-1);
    empty();
    if (message) {
      feedback.dataset.tone = 'warn';
      feedback.textContent = message;
    }
  }

  function burnLetterToAsh() {
    for (const hand of hands) {
      if (hand.item === letterObj) {
        hand.item = null;
        hand.grip = false;
        hand.held = hand.pressed = false;
      }
    }
    letterObj.position = null;
    letterBurn = 0;
    letterAshTime = 2.6;
    updateLetterPeek(false);
    onSound('burn');
    if (challenge >= 0) {
      resetToFreeMode('¡Quemaste la carta del reto! El laboratorio se vació y volvió a modo libre.');
    } else {
      feedback.dataset.tone = 'warn';
      feedback.textContent = '¡Adiós papeleo! La carta se redujo a cenizas. Pronto llegará otra.';
    }
    syncHands();
  }

  function startCinematic(config) {
    releaseHands();
    toggleBurner(false);
    draining = false;
    drain.setAttribute('aria-pressed', 'false');
    drain.firstElementChild.textContent = 'Drenar';
    updateLetterPeek(false);
    if (letterModal.open) letterModal.close();
    if (details.open) details.close();
    cinematic = {
      ...config,
      phase: 'suspense',
      elapsed: 0,
    };
    root.classList.add('is-cinematic');
    cinemaCard.hidden = true;
    cinemaFormulas.hidden = true;
    onSound('suspense');
  }

  function populateCinematicCard() {
    const state = model.state;
    const st = model.stats;
    cinemaCard.dataset.kind = cinematic.kind;
    cinemaTitle.textContent = cinematic.title;
    cinemaSub.textContent = cinematic.sub;
    const rows = [
      ['Tiempo simulado', `${format.format(state.time)} s`],
      ['Volumen final / máx.', `${ml(state.total)} / ${ml(st.maxVolume)}`],
      ['Temperatura final / máx.', `${format.format(state.temperature)} °C / ${format.format(st.maxTemp)} °C`],
      ['Espuma final / máx.', `${ml(state.foam)} / ${ml(st.maxFoam)}`],
      ['Colorante final', `${format.format(state.dye)} %`],
      ['Derramado total', ml(st.totalSpilled)],
      ['Ventana abierta', `${format.format(st.windowTime)} s`],
    ];
    cinemaStats.replaceChildren();
    for (const [k, v] of rows) {
      const dt = document.createElement('dt');
      dt.textContent = k;
      const dd = document.createElement('dd');
      dd.textContent = v;
      cinemaStats.append(dt, dd);
    }
    cinemaContinue.textContent = cinematic.passed && challenge >= 0 ? 'Siguiente reto' : 'Continuar';
    cinemaCard.hidden = false;
  }

  function endCinematic(mode) {
    const wasPassed = cinematic?.passed;
    cinematic = null;
    root.classList.remove('is-cinematic');
    cinemaCard.hidden = true;
    if (mode === 'retry') {
      empty();
    } else if (mode === 'continue') {
      if (wasPassed && challenge >= 0) {
        const nextIdx = nextUncompletedIndex(challenge + 1);
        applyChallenge(nextIdx);
        empty();
      } else {
        empty();
      }
    }
  }

  function downloadCsv() {
    const csv = model.exportCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `simulacion-chemical-${Math.round(model.state.time)}s.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function triggerSpillExplosion() {
    model.clearSpill();
    scorch = 1;
    startCinematic({
      kind: 'explode',
      suspenseDur: .28,
      actionDur: 2.3,
      title: '¡EXPLOSIÓN EN LA MESA!',
      sub: 'El reactivo derramado se encendió con el mechero. Limpia con el trapo antes de encenderlo.',
      sound: 'explode',
      passed: false,
    });
  }

  function dropItem(hand, point) {
    if (!hand?.item || !point) return;
    const { item } = hand;
    item.position = { x: point.x / window.innerWidth, y: point.y / window.innerHeight, fallTime: 0, surface: null };
    rack.append(item.button);
    hand.item = null;
    hand.grip = false;
    hand.openSince = null;
    hand.held = hand.wiping = hand.pressed = false;
    hand.reachPoint = point;
    hand.reaching = .42;
    if (item === letterObj) {
      letterBurn = 0;
      updateLetterPeek(false);
    }
    syncHands();
  }

  function pointAt(target) {
    aim?.classList.remove('is-aimed');
    aim = target;
    aim?.classList.add('is-aimed');
  }

  function renderProgress() {
    if (progressBadge) {
      progressBadge.innerHTML = `${iconSvg('trophy', 'badge-icon')}<span>${completed.size}/${challenges.length} · ${score} pts</span>`;
    }
    if (rankBadge) rankBadge.textContent = getRank(completed.size);
  }

  function renderCriteria(state = model.state) {
    if (!criteriaList) return;
    const activeChallenge = currentChallenge();
    criteriaList.replaceChildren();
    if (!activeChallenge) {
      const chip = document.createElement('span');
      chip.className = 'criterion-chip';
      if (state.spillDangerous) {
        chip.dataset.status = 'danger';
        chip.innerHTML = `${iconSvg('spill', 'chip-icon')}<strong>Derrame inflamable</strong> <span>${ml(state.spilled)} · Usa el trapo</span>`;
      } else if (state.spilled > .1) {
        chip.dataset.status = 'low';
        chip.innerHTML = `${iconSvg('spill', 'chip-icon')}<strong>Líquido en mesa</strong> <span>${ml(state.spilled)} · Usa el trapo</span>`;
      } else {
        chip.dataset.status = 'idle';
        chip.innerHTML = `${iconSvg('letter', 'chip-icon')}<span>Toma la carta de la mesa o pulsa "Leer carta" para aceptar un reto</span>`;
      }
      criteriaList.append(chip);
      return;
    }

    if (!assisted) {
      const chip = document.createElement('span');
      chip.className = 'criterion-chip';
      if (state.spillDangerous) {
        chip.dataset.status = 'danger';
        chip.innerHTML = `${iconSvg('spill', 'chip-icon')}<strong>Derrame inflamable</strong> <span>${ml(state.spilled)} · Usa el trapo</span>`;
      } else if (state.spilled > .1) {
        chip.dataset.status = 'low';
        chip.innerHTML = `${iconSvg('spill', 'chip-icon')}<strong>Líquido en mesa</strong> <span>${ml(state.spilled)} · Usa el trapo</span>`;
      } else {
        chip.dataset.status = 'idle';
        chip.innerHTML = `${iconSvg('letter', 'chip-icon')}<span>Lee la carta de la mesa para recordar los requisitos del reto</span>`;
      }
      criteriaList.append(chip);
      return;
    }

    for (const key of ['total', 'dye', 'temperature', 'foam']) {
      const target = activeChallenge.targets[key];
      if (!target) continue;
      const meta = criterionMeta[key];
      const value = state[key];
      const status = checkCriterion(value, target);
      const statusIcon = status === 'ok' ? 'check' : status === 'low' ? 'up' : 'down';
      const chip = document.createElement('span');
      chip.className = 'criterion-chip';
      chip.dataset.status = status;
      chip.innerHTML = `${iconSvg(meta.icon, 'chip-icon')}<strong>${meta.label}</strong> <span>${format.format(value)} / ${rangeText(target, meta.unit)}</span> ${iconSvg(statusIcon, 'chip-arrow')}`;
      criteriaList.append(chip);
    }

    if (activeChallenge.targets.noSpill) {
      const spilled = state.spilled > .1;
      const chip = document.createElement('span');
      chip.className = 'criterion-chip';
      chip.dataset.status = spilled ? 'danger' : 'ok';
      chip.innerHTML = spilled
        ? `${iconSvg('spill', 'chip-icon')}<strong>${state.spillDangerous ? 'Inflamable' : 'Derrame'}</strong> <span>${ml(state.spilled)} · Limpia con trapo</span>`
        : `${iconSvg('shield', 'chip-icon')}<strong>Mesa limpia</strong> ${iconSvg('check', 'chip-arrow')}`;
      criteriaList.append(chip);
    }
  }

  function applyChallenge(index) {
    challenge = index;
    const activeChallenge = currentChallenge();
    if (activeChallenge) {
      const doneMark = completed.has(activeChallenge.id) ? ' · Completado' : '';
      goalTitle.textContent = `${activeChallenge.title}${doneMark}`;
      goalStory.textContent = assisted
        ? activeChallenge.story
        : 'Encargo activo. Acerca la carta a los ojos o haz clic en "Leer carta" si necesitas revisarlo.';
      cancelChallenge.hidden = false;
      openLetterBtn.textContent = 'Leer carta';
      openLetterBtn.classList.remove('primary');
      view.setTargets(assisted ? activeChallenge.targets : null);
    } else {
      goalTitle.textContent = 'Estás en modo libre';
      goalStory.textContent = '¿Quieres hacer retos? Lee la carta de la mesa (o acércala a los ojos) para aceptar un encargo.';
      cancelChallenge.hidden = true;
      openLetterBtn.textContent = 'Leer carta de retos';
      openLetterBtn.classList.add('primary');
      view.setTargets(null);
    }
    renderProgress();
    renderCriteria();
  }

  function empty() {
    releaseHands();
    for (const hand of hands) {
      hand.item = null;
      hand.grip = false;
      hand.reaching = 0;
      hand.openSince = null;
    }
    for (const item of items) item.position = null;
    toggleBurner(false);
    draining = false;
    drain.setAttribute('aria-pressed', 'false');
    drain.firstElementChild.textContent = 'Drenar';
    toggleWindow(false);
    model.reset();
    scorch = 0;
    letterBurn = 0;
    letterAshTime = 0;
    letterEyeLatch = false;
    updateLetterPeek(false);
    syncHands();
    feedback.textContent = '';
    feedback.dataset.tone = '';
    volumeLabel.textContent = ml(model.state.total);
    view.render(true);
    renderCriteria();
  }

  function evaluateMix() {
    if (cinematic) return;
    servePress = .28;
    onSound('button');
    const mix = model.state;
    if (mix.total < 1) {
      const bacteria = emptyGag % 2 === 0;
      emptyGag++;
      startCinematic(bacteria
        ? {
            kind: 'empty-bacteria', suspenseDur: 1.4, actionDur: 2.3,
            title: '¡INFECCIÓN OCULAR!',
            sub: 'Se asomó al matraz vacío y una bacteria oportunista le saltó directo al ojo.',
            sound: 'toxic', passed: false,
          }
        : {
            kind: 'empty-meh', suspenseDur: 1.3, actionDur: 2.0,
            title: '...¿Y LA MEZCLA?',
            sub: 'Miró dentro del matraz vacío, no encontró absolutamente nada y puso cara de «meh».',
            sound: 'fail', passed: false,
          });
      return;
    }

    if (mix.temperature > 46 || (mix.reagentPct > 38 && mix.temperature > 38)) {
      startCinematic({
        kind: 'explode', suspenseDur: 1.5, actionDur: 2.3,
        title: '¡BOOM! MEZCLA INESTABLE',
        sub: 'La reacción superó el límite térmico y le explotó en la cara.',
        sound: 'explode', passed: false,
      });
      return;
    }
    if (mix.reagentPct > 32 || mix.dye > 35) {
      startCinematic({
        kind: 'toxic', suspenseDur: 1.5, actionDur: 2.4,
        title: '¡INTOXICACIÓN QUÍMICA!',
        sub: 'El químico probó un concentrado demasiado fuerte y se puso verde.',
        sound: 'toxic', passed: false,
      });
      return;
    }
    if (mix.foam > 48) {
      startCinematic({
        kind: 'foam-blast', suspenseDur: 1.3, actionDur: 2.3,
        title: '¡ERUPCIÓN DE ESPUMA!',
        sub: 'La espuma cubrió al químico. Usa la varilla o la ventana para bajarla.',
        sound: 'foam', passed: false,
      });
      return;
    }

    const activeChallenge = currentChallenge();
    if (!activeChallenge) {
      if (mix.spilled > .1) {
        startCinematic({
          kind: 'fail', suspenseDur: 1.3, actionDur: 1.9,
          title: 'MESA ENCHARCADA',
          sub: `La mezcla es estable, pero quedaron ${ml(mix.spilled)} derramados en la mesa.`,
          sound: 'fail', passed: false,
        });
      } else {
        startCinematic({
          kind: 'victory', suspenseDur: 1.5, actionDur: 2.4,
          title: '¡EXCELENTE FÓRMULA!',
          sub: mix.dye >= 8 ? 'El químico brinda orgulloso por ese toque violeta.' : 'El químico celebra una mezcla bajo control.',
          sound: 'victory', passed: true,
        });
      }
      return;
    }

    const issues = [];
    for (const key of ['total', 'dye', 'temperature', 'foam']) {
      const target = activeChallenge.targets[key];
      if (!target) continue;
      const status = checkCriterion(mix[key], target);
      if (status === 'low') issues.push(`sube ${criterionMeta[key].label} (${rangeText(target, criterionMeta[key].unit)})`);
      if (status === 'high') issues.push(`baja ${criterionMeta[key].label} (${rangeText(target, criterionMeta[key].unit)})`);
    }
    if (activeChallenge.targets.noSpill && mix.spilled > .1) {
      issues.push(`limpia ${ml(mix.spilled)} derramados con el trapo`);
    }

    if (issues.length === 0) {
      const firstClear = !completed.has(activeChallenge.id);
      completed.add(activeChallenge.id);
      const earned = firstClear ? 150 : 50;
      score += earned;
      renderProgress();
      goalTitle.textContent = `${activeChallenge.title} · Completado`;
      const allDone = completed.size === challenges.length;
      startCinematic({
        kind: 'victory', suspenseDur: 1.6, actionDur: 2.5,
        title: '¡MISIÓN CUMPLIDA!',
        sub: allDone
          ? `Rango Maestro Químico alcanzado (+${earned} pts).`
          : `${activeChallenge.title} superado (+${earned} pts).`,
        sound: 'victory', passed: true,
      });
    } else {
      startCinematic({
        kind: 'fail', suspenseDur: 1.4, actionDur: 2.0,
        title: 'ENCARGO FALLIDO',
        sub: `Faltó ajustar: ${issues.join(' · ')}.`,
        sound: 'fail', passed: false,
      });
    }
  }

  function inspect() {
    if (cinematic) return;
    releaseHands();
    details.showModal();
    view.updateDetails();
  }

  function aimPoint() {
    if (pointer.visible) return pointer;
    const bounds = aim?.getBoundingClientRect();
    return bounds ? { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 } : null;
  }

  function pickUp(hand, target) {
    if (hand.item) return;
    const item = items.find(candidate => candidate.button === target);
    if (!item || hands.some(other => other.item === item)) return;
    if (item === letterObj && letterAshTime > 0) return;
    hand.item = item;
    syncHands();
  }

  function setGestureTarget(hand, target) {
    if (hand.gestureTarget === target) return;
    const previous = hand.gestureTarget;
    hand.gestureTarget = target;
    previous?.classList.toggle('is-gesture-aimed', hands.some(other => other.gestureTarget === previous));
    target?.classList.add('is-gesture-aimed');
  }

  function nearbyItem(point) {
    if (!point || details.open || letterModal.open || cinematic) return null;
    let nearest = null;
    let distance = 12;
    for (const { button } of items) {
      const bounds = targetBounds.get(button);
      if (button.hidden || !bounds) continue;
      const { left, right, top, bottom } = bounds;
      const gap = Math.hypot(Math.max(left - point.x, 0, point.x - right), Math.max(top - point.y, 0, point.y - bottom));
      if (gap < distance) {
        nearest = button;
        distance = gap;
      }
    }
    if (!nearest) return null;
    const direct = document.elementFromPoint(point.x, point.y)?.closest('[data-target]');
    return direct ? (items.some(item => item.button === direct) ? direct : null) : nearest;
  }

  function nearButton(button, point, pad = 8) {
    const bounds = targetBounds.get(button);
    return Boolean(point && bounds && point.x >= bounds.left - pad && point.x <= bounds.right + pad &&
      point.y >= bounds.top - pad && point.y <= bounds.bottom + pad);
  }

  function nearBox(box, point) {
    return Boolean(point && box && point.x >= box.x && point.x <= box.x + box.width &&
      point.y >= box.y && point.y <= box.y + box.height);
  }

  function trackHand(index, point, gesture) {
    if (!active || cinematic) return;
    const hand = hands[index];
    const previous = hand.gesturePoint;
    const previousGesture = hand.gesture;
    hand.gesturePoint = point;
    hand.gesture = gesture;
    const modalOpen = details.open || letterModal.open;
    const atServe = !modalOpen && nearButton(serve, point);
    const atBurner = !modalOpen && nearButton(burner, point);
    const atDrain = !modalOpen && nearButton(drain, point);
    const atWin = !modalOpen && nearButton(winButton, point);
    const atMixer = nearMixer(point);
    const item = nearbyItem(point);
    setGestureTarget(hand, item ?? (atServe ? serve : atBurner ? burner : atDrain ? drain : atWin ? winButton : atMixer && !modalOpen ? mixer : null));

    if (gesture !== 'open') hand.openSince = null;
    if (gesture !== 'pinch') hand.gestureUsed = false;
    if (!point) {
      if (hand.grip) dropItem(hand, previous);
      return;
    }
    if (hand.grip && gesture === 'open') {
      const now = performance.now();
      hand.openSince ??= now;
      if (now - hand.openSince >= 120) dropItem(hand, point);
      return;
    }
    if (gesture === 'fist' && previousGesture !== 'fist' && !modalOpen) {
      pickUp(hand, item);
      hand.grip = Boolean(hand.item);
    }
    if (gesture !== 'pinch' || hand.gestureUsed) return;
    if (item === letterObj.button) {
      hand.gestureUsed = true;
      openLetterModal();
    } else if (atServe) {
      hand.gestureUsed = true;
      evaluateMix();
    } else if (atBurner) {
      hand.gestureUsed = true;
      toggleBurner();
    } else if (atDrain) {
      hand.gestureUsed = true;
      toggleDrain();
    } else if (atWin) {
      hand.gestureUsed = true;
      toggleWindow();
    } else if (atMixer) {
      hand.gestureUsed = true;
      if (details.open) details.close();
      else inspect();
    }
  }

  function useHand(index, pressed = false) {
    const hand = hands[index];
    if (details.open || letterModal.open || cinematic) return;
    const point = aimPoint();
    hand.reachPoint = point ? { x: point.x, y: point.y } : null;
    hand.reaching = .42;
    hand.pressed = pressed;
    if (!aim) return;
    if (aim === serve) {
      hand.pressed = false;
      evaluateMix();
      return;
    }
    if (aim === drain) {
      hand.pressed = false;
      toggleDrain();
      return;
    }
    if (aim === winButton) {
      hand.pressed = false;
      toggleWindow();
      return;
    }
    if (aim === burner) {
      hand.pressed = false;
      toggleBurner();
      return;
    }
    if (aim === mixer) {
      if (!hand.item && index === 0) inspect();
      return;
    }
    pickUp(hand, aim);
  }

  function aimFromPointer(event) {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.visible = true;
    const hovered = event.target.closest('[data-target]');
    if (hovered !== mixer && aim === mixer) {
      for (const hand of hands) {
        if (hand.item?.id !== cloth.id && hand.item?.id !== letterItem.id) hand.held = false;
      }
    }
    pointAt(hovered);
    for (const hand of hands) {
      if (hand.pressed) hand.reachPoint = { x: pointer.x, y: pointer.y };
    }
  }

  function setActive(value) {
    active = value;
    root.hidden = !value;
    menu.hidden = value;
    document.body.classList.toggle('laboratory-open', value);
    root.classList.remove('is-cinematic');
    cinematic = null;
    cinemaCard.hidden = true;
    updateLetterPeek(false);
    releaseHands();
    for (const hand of hands) setGestureTarget(hand, null);
    toggleBurner(false);
    pointer.visible = false;
    if (value) {
      for (const hand of hands) {
        hand.item = null;
        hand.reaching = 0;
        hand.gesturePoint = null;
        hand.gesture = 'neutral';
        hand.grip = false;
        hand.gestureUsed = false;
        hand.openSince = null;
      }
      for (const item of items) item.position = null;
      letterAshTime = 0;
      empty();
      applyChallenge(-1);
      pointAt(targets[0]);
      syncHands();
      targets[0].focus({ preventScroll: true });
    } else play.focus();
  }

  play.addEventListener('click', () => setActive(true));
  get('lab-exit').addEventListener('click', () => setActive(false));
  get('lab-empty').addEventListener('click', empty);
  openLetterBtn.addEventListener('click', openLetterModal);
  cancelChallenge.addEventListener('click', () => {
    resetToFreeMode('Volviste a modo libre. El mezclador y la mesa se reiniciaron.');
  });

  // Letter modal controls
  letterAccept.addEventListener('click', () => {
    const changing = challenge >= 0 && challenge !== previewIndex;
    applyChallenge(previewIndex);
    if (changing) empty();
    letterModal.close();
  });
  letterNext.addEventListener('click', () => {
    previewIndex = (previewIndex + 1) % challenges.length;
    populateLetterModal();
  });
  letterFree.addEventListener('click', () => {
    letterModal.close();
    resetToFreeMode('Dejaste el reto. El laboratorio se vació y volvió a modo libre.');
  });
  letterClose.addEventListener('click', () => letterModal.close());

  // Double-click the physical letter on the table to open it directly
  letterObj.button.addEventListener('dblclick', event => {
    event.stopPropagation();
    openLetterModal();
  });

  // Cinematic result controls
  cinemaContinue.addEventListener('click', () => endCinematic('continue'));
  cinemaRetry.addEventListener('click', () => endCinematic('retry'));
  cinemaCsv.addEventListener('click', downloadCsv);
  cinemaToggleFormulas.addEventListener('click', () => {
    cinemaFormulas.hidden = !cinemaFormulas.hidden;
    cinemaToggleFormulas.textContent = cinemaFormulas.hidden ? 'Ver fórmulas' : 'Ocultar fórmulas';
  });

  root.addEventListener('contextmenu', event => event.preventDefault());
  root.addEventListener('pointermove', aimFromPointer);
  function pressHand(event) {
    const index = event.button === 0 ? 0 : event.button === 2 ? 1 : -1;
    if (index < 0 || cinematic || event.target.closest('.lab-console, #lab-challenge-dock, #lab-cinema-card')) return;
    aimFromPointer(event);
    event.preventDefault();
    useHand(index, true);
  }
  root.addEventListener('mousedown', pressHand);
  root.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse') pressHand(event);
  });
  for (const target of targets) {
    target.addEventListener('focus', () => {
      pointer.visible = false;
      if (target !== aim) stopPouring();
      pointAt(target);
    });
    target.addEventListener('click', event => {
      if (event.detail !== 0 || cinematic) return;
      pointAt(target);
      if (target === serve) evaluateMix();
      else if (target === drain) toggleDrain();
      else if (target === winButton) toggleWindow();
      else if (target === burner) toggleBurner();
      else if (target === letterObj.button) openLetterModal();
      else if (target === mixer) inspect();
      else useHand(0);
    });
  }
  function releaseHand(event) {
    const hand = event.button === 0 ? hands[0] : event.button === 2 ? hands[1] : null;
    if (!hand) return;
    hand.held = hand.wiping = hand.pressed = false;
  }
  window.addEventListener('mouseup', releaseHand);
  window.addEventListener('pointerup', event => {
    if (event.pointerType !== 'mouse') releaseHand(event);
  });
  root.addEventListener('pointerleave', releaseHands);
  window.addEventListener('pointercancel', releaseHands);
  window.addEventListener('blur', releaseHands);
  document.addEventListener('visibilitychange', () => {
    releaseHands();
    skipTick = true;
  });
  document.addEventListener('keydown', event => {
    if (!active || details.open || letterModal.open || cinematic || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (key === 'z' || key === 'x') {
      event.preventDefault();
      if (!event.repeat) dropItem(hands[key === 'z' ? 0 : 1], aimPoint());
      return;
    }
    const direction = { arrowleft: -1, arrowup: -1, arrowright: 1, arrowdown: 1 }[key];
    if (direction) {
      event.preventDefault();
      releaseHands();
      pointer.visible = false;
      const available = targets.filter(target => !target.hidden);
      const current = aim && available.includes(aim) ? available.indexOf(aim) : direction > 0 ? -1 : 0;
      const next = available[(current + direction + available.length) % available.length];
      pointAt(next);
      next.focus({ preventScroll: true });
    } else if (key === 'q' || key === 'e' || key === 'i') {
      event.preventDefault();
      if (event.repeat) return;
      if (key === 'i') {
        if (aim === letterObj.button) openLetterModal();
        else inspect();
      } else useHand(key === 'q' ? 0 : 1, true);
    }
  });
  document.addEventListener('keyup', event => {
    const key = event.key.toLowerCase();
    if (key === 'q') releaseHand({ button: 0 });
    if (key === 'e') releaseHand({ button: 2 });
  });

  function positionTarget(button, x, y, width, height) {
    const bounds = targetBounds.get(button);
    if (bounds?.left === x && bounds.top === y && bounds.width === width && bounds.height === height) return;
    targetBounds.set(button, { left: x, right: x + width, top: y, bottom: y + height, width, height });
    button.style.left = `${x}px`;
    button.style.top = `${y}px`;
    button.style.width = `${width}px`;
    button.style.height = `${height}px`;
  }

  function nearMixer(point) {
    if (!point || !mixerBounds) return false;
    const { x, y, width, height } = mixerBounds;
    const margin = width * .28;
    return point.x >= x - margin && point.x <= x + width + margin &&
      point.y >= y - margin && point.y <= y + height;
  }

  return {
    get active() { return active; },
    get hands() { return hands; },
    get items() { return items; },
    get burning() { return burning; },
    get draining() { return draining; },
    get windowOpen() { return windowOpen; },
    get servePress() { return servePress; },
    get scorch() { return scorch; },
    get letterBurn() { return letterBurn; },
    get letterAshTime() { return letterAshTime; },
    get cinematic() { return cinematic; },
    get stirring() { return model.state.stirring; },
    get mix() { return model.state; },
    setAssisted(value) {
      assisted = Boolean(value);
      applyChallenge(challenge);
    },
    aimPoint,
    trackHand,
    placeBottle(bottle, x, y, width, height) {
      positionTarget(bottle.button, x, y, width, height);
    },
    placeMixer(x, y, width, height) {
      mixerBounds = { x, y, width, height };
      positionTarget(mixer, x, y, width, height);
    },
    placeBurner(x, y, width, height) {
      positionTarget(burner, x, y, width, height);
    },
    placeDrain(x, y, width, height) {
      positionTarget(drain, x, y, width, height);
    },
    placeServe(x, y, width, height) {
      positionTarget(serve, x, y, width, height);
    },
    placeWindow(x, y, width, height) {
      positionTarget(winButton, x, y, width, height);
    },
    placeSpillZone(x, y, width, height) {
      spillBounds = { x, y, width, height };
    },
    placeEyeZone(x, y, width, height) {
      eyeBounds = { x, y, width, height };
    },
    tick(seconds) {
      if (document.hidden) return;
      if (skipTick) {
        skipTick = false;
        return;
      }
      servePress = Math.max(0, servePress - seconds);

      // Cinematic state machine pauses simulation so final stats/CSV are exact
      if (cinematic) {
        cinematic.elapsed += seconds;
        if (cinematic.phase === 'suspense' && cinematic.elapsed >= cinematic.suspenseDur) {
          cinematic.phase = 'action';
          cinematic.elapsed = 0;
          if (cinematic.sound) onSound(cinematic.sound);
        } else if (cinematic.phase === 'action' && cinematic.elapsed >= cinematic.actionDur) {
          cinematic.phase = 'result';
          cinematic.elapsed = 0;
          populateCinematicCard();
        }
        return;
      }

      if (letterAshTime > 0) {
        letterAshTime = Math.max(0, letterAshTime - seconds);
        if (letterAshTime === 0) syncHands();
      }
      for (const item of items) {
        if (item.position?.surface === null) item.position.fallTime += seconds;
      }

      let wiping = false;
      let peekingLetter = false;
      let burningLetterNow = false;
      for (const hand of hands) {
        hand.reaching = Math.max(0, hand.reaching - seconds);
        const point = hand.gesturePoint ?? (hand.pressed ? hand.reachPoint : pointer.visible ? pointer : null);
        const activeControl = hand.pressed || (hand.grip && hand.gesture !== 'open');
        if (hand.item?.id === cloth.id) {
          hand.held = false;
          hand.wiping = Boolean(!details.open && !letterModal.open && activeControl && nearBox(spillBounds, point) && (model.state.spilled > .05 || scorch > .05));
          if (hand.wiping) {
            wiping = true;
            scorch = Math.max(0, scorch - seconds * .85);
          }
        } else if (hand.item?.id === letterItem.id) {
          hand.held = hand.wiping = false;
          if (nearBox(eyeBounds, point)) peekingLetter = true;
          if (burning && nearButton(burner, point, 22)) burningLetterNow = true;
        } else {
          hand.wiping = false;
          hand.held = Boolean(hand.item && !details.open && !letterModal.open && activeControl && nearMixer(point));
        }
      }
      if (peekingLetter && challenge < 0) {
        updateLetterPeek(false);
        if (!letterEyeLatch && !letterModal.open) {
          letterEyeLatch = true;
          openLetterModal();
        }
      } else {
        if (!peekingLetter) letterEyeLatch = false;
        updateLetterPeek(peekingLetter);
      }

      if (burningLetterNow) {
        letterBurn = Math.min(1, letterBurn + seconds * .85);
        if (letterBurn >= 1) burnLetterToAsh();
      } else {
        letterBurn = Math.max(0, letterBurn - seconds * .4);
      }

      const flows = ingredientIds.map(() => 0);
      let stirring = false;
      for (const hand of hands) {
        if (!hand.held) continue;
        if (hand.item.id === stirrer.id) stirring = true;
        else if (hand.item.ingredientIndex >= 0) flows[hand.item.ingredientIndex] += hand.item.flow;
      }
      const revision = model.revision;
      model.advance(seconds, { flows, burner: burning, stirring, draining, wiping, windowOpen });
      if (draining && model.state.total <= .05) {
        draining = false;
        drain.setAttribute('aria-pressed', 'false');
        drain.firstElementChild.textContent = 'Drenar';
      }
      if (burning && model.state.spillDangerous) {
        triggerSpillExplosion();
        return;
      }
      if (revision === model.revision) return;
      volumeLabel.textContent = ml(model.state.total);
      view.render();
      renderCriteria();
    },
  };
}
