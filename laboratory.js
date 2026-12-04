import { createMixtureModel, ingredientIds } from './mixture-model.js';
import { createMixtureView, iconSvg } from './mixture-view.js';

const ingredients = [
  { id: 'water', name: 'Agua', color: 0x7dcced, flow: 32, description: 'Aumenta el volumen y diluye el color.' },
  { id: 'dye', name: 'Colorante', color: 0xac83eb, flow: 10, description: 'Vuelve violeta la mezcla.' },
  { id: 'glycerin', name: 'Glicerina', color: 0xf1bd63, flow: 18, description: 'Espesa la mezcla y hace que la espuma dure más.' },
  { id: 'reagent', name: 'Reactivo ficticio', color: 0x9bd67a, flow: 16, description: 'Aumenta la temperatura, genera espuma y es inflamable si se derrama.' },
];

const stirrer = {
  id: 'stirrer', name: 'Varilla', color: 0xcdded6,
  description: 'Sujétala sobre el mezclador para agitar y reducir la espuma.',
};

const cloth = {
  id: 'cloth', name: 'Trapo', color: 0xead18f,
  description: 'Sujétalo sobre el charco de la mesa para limpiar líquido derramado.',
};

const format = new Intl.NumberFormat('es', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat('es', { maximumFractionDigits: 0 });
const ml = amount => `${format.format(amount)} mL`;

const challenges = [
  {
    id: 'violet-base',
    title: 'Reto 1 · Tinte Violeta Base',
    story: 'Prepara una muestra violeta controlada sin derramar. Pulsa el botón rojo de la mesa al terminar.',
    targets: { total: { min: 110, max: 180 }, dye: { min: 8, max: 16 }, noSpill: true },
  },
  {
    id: 'warm-infusion',
    title: 'Reto 2 · Infusión Tibia',
    story: 'Calienta la mezcla con el mechero hasta la banda térmica sin pasarte.',
    targets: { total: { min: 100, max: 160 }, temperature: { min: 28, max: 34 }, noSpill: true },
  },
  {
    id: 'controlled-foam',
    title: 'Reto 3 · Espuma Controlada',
    story: 'Genera espuma con reactivo y contrólala con glicerina o la varilla.',
    targets: { foam: { min: 20, max: 38 }, temperature: { min: 22, max: 36 }, noSpill: true },
  },
  {
    id: 'tempered-reaction',
    title: 'Reto 4 · Reacción Templada',
    story: 'Equilibra volumen, calor y espuma en la zona objetivo.',
    targets: { total: { min: 140, max: 210 }, temperature: { min: 32, max: 40 }, foam: { min: 12, max: 28 }, noSpill: true },
  },
  {
    id: 'violet-elixir',
    title: 'Reto 5 · Elixir Violeta Tibio',
    story: 'Logra tono violeta y temperatura estable manteniendo baja la espuma.',
    targets: { total: { min: 150, max: 220 }, dye: { min: 10, max: 16 }, temperature: { min: 29, max: 35 }, foam: { max: 10 }, noSpill: true },
  },
  {
    id: 'master-formula',
    title: 'Reto 6 · Fórmula Maestra',
    story: 'Domina todas las variables continuas en una mezcla perfecta.',
    targets: { total: { min: 180, max: 230 }, dye: { min: 8, max: 14 }, temperature: { min: 34, max: 42 }, foam: { min: 24, max: 42 }, noSpill: true },
  },
];

const criterionMeta = {
  total: { icon: 'total', label: 'Volumen', unit: 'mL' },
  dye: { icon: 'dye', label: 'Colorante', unit: '%' },
  temperature: { icon: 'temperature', label: 'Temp.', unit: '°C' },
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
  const details = get('lab-details');
  const rack = get('lab-rack');
  const feedback = get('lab-feedback');
  const goalTitle = get('lab-goal-title');
  const goalStory = get('lab-goal-story');
  const criteriaList = get('lab-criteria');
  const progressBadge = get('lab-progress');
  const rankBadge = get('lab-rank');
  const challengeButton = get('lab-challenge');
  const cancelChallenge = get('lab-cancel-challenge');
  const volumeLabel = get('lab-volume');
  const banner = get('lab-banner');
  const bannerTitle = get('lab-banner-title');
  const bannerSub = get('lab-banner-sub');

  const model = createMixtureModel();
  const view = createMixtureView(model, ingredients);

  const hands = ['left', 'right'].map(() => ({
    item: null, held: false, wiping: false, pressed: false, reaching: 0, reachPoint: null,
    gesturePoint: null, gestureTarget: null, gesture: 'neutral', grip: false, gestureUsed: false, openSince: null,
  }));

  const items = [...ingredients, stirrer, cloth].map(ingredient => {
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

  mixer.dataset.target = 'mixer';
  burner.dataset.target = 'burner';
  drain.dataset.target = 'drain';
  serve.dataset.target = 'serve';
  const targets = [...items.map(item => item.button), serve, mixer, burner, drain];
  const targetBounds = new WeakMap();
  const pointer = { x: 0, y: 0, visible: false };
  const completed = new Set();

  let score = 0;
  let aim = mixer;
  let active = false;
  let challenge = -1;
  let challengePassed = false;
  let burning = false;
  let draining = false;
  let servePress = 0;
  let scorch = 0;
  let outcome = null; // { kind: 'victory'|'explode'|'toxic'|'foam-blast'|'fail', elapsed, duration }
  let mixerBounds;
  let spillBounds;
  let skipTick = false;

  function currentChallenge() {
    return challenge >= 0 ? challenges[challenge] : null;
  }

  function showBanner(kind, title, sub) {
    if (!banner) return;
    banner.hidden = false;
    banner.dataset.kind = kind;
    bannerTitle.textContent = title;
    bannerSub.textContent = sub;
  }

  function hideBanner() {
    if (banner) banner.hidden = true;
  }

  function triggerOutcome(kind, duration, title, sub, sound) {
    outcome = { kind, elapsed: 0, duration };
    if (title) showBanner(kind, title, sub ?? '');
    if (sound) onSound(sound);
  }

  function syncHands() {
    for (const item of items) item.button.hidden = hands.some(hand => hand.item === item);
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
    if (burning && model.state.spillDangerous) {
      triggerSpillExplosion();
    }
  }

  function toggleDrain(value = !draining) {
    draining = value && model.state.total > .1;
    drain.setAttribute('aria-pressed', String(draining));
    drain.firstElementChild.textContent = draining ? 'Drenando...' : 'Drenar';
    onSound('drain');
  }

  function triggerSpillExplosion() {
    toggleBurner(false);
    releaseHands();
    model.clearSpill();
    scorch = 1;
    triggerOutcome(
      'explode', 4.2,
      '¡EXPLOSIÓN EN LA MESA!',
      'El reactivo derramado se encendió con el mechero. Usa el trapo antes de encenderlo.',
      'explode'
    );
    feedback.dataset.tone = 'warn';
    feedback.textContent = 'Reactivo derramado + mechero = explosión. Limpia siempre con el trapo.';
    renderCriteria();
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
        chip.innerHTML = `${iconSvg('reagent', 'chip-icon')}<span>Pulsa el botón rojo de la mesa para probar tu mezcla</span>`;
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
    challengePassed = false;
    const activeChallenge = currentChallenge();
    if (activeChallenge) {
      const doneMark = completed.has(activeChallenge.id) ? ' · Completado' : '';
      goalTitle.textContent = `${activeChallenge.title}${doneMark}`;
      goalStory.textContent = activeChallenge.story;
      cancelChallenge.hidden = false;
      challengeButton.textContent = 'Siguiente reto';
      challengeButton.classList.remove('primary');
      view.setTargets(activeChallenge.targets);
    } else {
      goalTitle.textContent = 'Estás en modo libre';
      goalStory.textContent = '¿Quieres hacer retos? Actívalos para ver metas en las gráficas y ganar rango de químico.';
      cancelChallenge.hidden = true;
      challengeButton.textContent = 'Activar retos';
      challengeButton.classList.add('primary');
      view.setTargets(null);
    }
    renderProgress();
    renderCriteria();
  }

  function empty() {
    releaseHands();
    toggleBurner(false);
    draining = false;
    drain.setAttribute('aria-pressed', 'false');
    drain.firstElementChild.textContent = 'Drenar';
    model.reset();
    outcome = null;
    scorch = 0;
    hideBanner();
    feedback.textContent = '';
    feedback.dataset.tone = '';
    volumeLabel.textContent = ml(model.state.total);
    view.render(true);
    renderCriteria();
  }

  function evaluateMix() {
    servePress = .28;
    onSound('button');
    releaseHands();
    const mix = model.state;
    if (mix.total < 1) {
      feedback.dataset.tone = 'warn';
      feedback.textContent = 'El matraz está vacío. Añade ingredientes antes de pulsar el botón rojo.';
      return;
    }

    // Hilarious Bartender-style lethal/accident checks first
    if (mix.temperature > 46 || (mix.reagentPct > 38 && mix.temperature > 38)) {
      triggerOutcome(
        'explode', 4.4,
        '¡BOOM! MEZCLA INESTABLE',
        'La reacción superó el límite térmico y le explotó en la cara.',
        'explode'
      );
      feedback.dataset.tone = 'warn';
      feedback.textContent = 'Demasiado calor o reactivo volátil. Enfría o diluye antes de servir.';
      return;
    }
    if (mix.reagentPct > 32 || mix.dye > 35) {
      triggerOutcome(
        'toxic', 4.4,
        '¡INTOXICACIÓN QUÍMICA!',
        'El químico probó un concentrado demasiado fuerte y se puso verde.',
        'toxic'
      );
      feedback.dataset.tone = 'warn';
      feedback.textContent = 'Concentración tóxica de reactivo o colorante. Diluye con agua.';
      return;
    }
    if (mix.foam > 48) {
      triggerOutcome(
        'foam-blast', 4.2,
        '¡ERUPCIÓN DE ESPUMA!',
        'La espuma cubrió por completo al químico. Usa la varilla para bajarla.',
        'foam'
      );
      feedback.dataset.tone = 'warn';
      feedback.textContent = 'Exceso de espuma. Agita con la varilla antes de evaluar.';
      return;
    }

    const activeChallenge = currentChallenge();
    if (!activeChallenge) {
      if (mix.spilled > .1) {
        triggerOutcome('fail', 2.8, 'MESA ENCHARCADA', 'La mezcla sirve, pero primero limpia el derrame con el trapo.', 'fail');
        feedback.dataset.tone = 'warn';
        feedback.textContent = `Hay ${ml(mix.spilled)} derramados en la mesa. Usa el trapo para limpiarlos.`;
      } else {
        triggerOutcome('victory', 3.6, '¡BUENA MEZCLA!', 'El químico brinda orgulloso por tu fórmula libre.', 'victory');
        feedback.dataset.tone = 'ok';
        feedback.textContent = mix.dye >= 8 ? '¡Excelente tono violeta y mezcla estable!' : 'Mezcla estable y bajo control.';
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
      challengePassed = true;
      renderProgress();
      goalTitle.textContent = `${activeChallenge.title} · Completado`;
      challengeButton.classList.add('primary');
      const allDone = completed.size === challenges.length;
      triggerOutcome(
        'victory', 4.5,
        '¡MISIÓN CUMPLIDA!',
        allDone
          ? `Rango Maestro Químico alcanzado (+${earned} pts).`
          : `${activeChallenge.title} superado (+${earned} pts).`,
        'victory'
      );
      feedback.dataset.tone = 'ok';
      feedback.textContent = allDone
        ? `Completaste todos los retos (+${earned} pts).`
        : `Reto superado (+${earned} pts). Pulsa "Siguiente reto" cuando quieras.`;
    } else {
      triggerOutcome('fail', 2.8, 'CASI LO LOGRAS', 'Ajusta los parámetros y vuelve a pulsar el botón rojo.', 'fail');
      feedback.dataset.tone = 'warn';
      feedback.textContent = `Falta ajustar: ${issues.join(' · ')}.`;
    }
  }

  function inspect() {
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
    if (!point || details.open) return null;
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

  function nearSpill(point) {
    if (!point || !spillBounds) return false;
    const { x, y, width, height } = spillBounds;
    return point.x >= x && point.x <= x + width && point.y >= y && point.y <= y + height;
  }

  function trackHand(index, point, gesture) {
    if (!active) return;
    const hand = hands[index];
    const previous = hand.gesturePoint;
    const previousGesture = hand.gesture;
    hand.gesturePoint = point;
    hand.gesture = gesture;
    const atServe = !details.open && nearButton(serve, point);
    const atBurner = !details.open && nearButton(burner, point);
    const atDrain = !details.open && nearButton(drain, point);
    const atMixer = nearMixer(point);
    const item = nearbyItem(point);
    setGestureTarget(hand, item ?? (atServe ? serve : atBurner ? burner : atDrain ? drain : atMixer && !details.open ? mixer : null));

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
    if (gesture === 'fist' && previousGesture !== 'fist' && !details.open) {
      pickUp(hand, item);
      hand.grip = Boolean(hand.item);
    }
    if (gesture !== 'pinch' || hand.gestureUsed) return;
    if (atServe) {
      hand.gestureUsed = true;
      evaluateMix();
    } else if (atBurner) {
      hand.gestureUsed = true;
      toggleBurner();
    } else if (atDrain) {
      hand.gestureUsed = true;
      toggleDrain();
    } else if (atMixer) {
      hand.gestureUsed = true;
      if (details.open) details.close();
      else inspect();
    }
  }

  function useHand(index, pressed = false) {
    const hand = hands[index];
    if (details.open) return;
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
        if (hand.item?.id !== cloth.id) hand.held = false;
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

  challengeButton.addEventListener('click', () => {
    const nextIndex = challenge < 0 ? 0 : (challenge + 1) % challenges.length;
    if (challengePassed) empty();
    applyChallenge(nextIndex);
    feedback.textContent = '';
    feedback.dataset.tone = '';
  });

  cancelChallenge.addEventListener('click', () => {
    applyChallenge(-1);
    feedback.textContent = '';
    feedback.dataset.tone = '';
    challengeButton.focus();
  });

  root.addEventListener('contextmenu', event => event.preventDefault());
  root.addEventListener('pointermove', aimFromPointer);
  function pressHand(event) {
    const index = event.button === 0 ? 0 : event.button === 2 ? 1 : -1;
    if (index < 0 || event.target.closest('.lab-console, #lab-challenge-dock')) return;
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
      if (event.detail !== 0) return;
      pointAt(target);
      if (target === serve) evaluateMix();
      else if (target === drain) toggleDrain();
      else if (target === burner) toggleBurner();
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
    if (!active || details.open || event.altKey || event.ctrlKey || event.metaKey) return;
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
      if (key === 'i') inspect();
      else useHand(key === 'q' ? 0 : 1, true);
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
    get servePress() { return servePress; },
    get scorch() { return scorch; },
    get outcome() { return outcome; },
    get stirring() { return model.state.stirring; },
    get mix() { return model.state; },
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
    placeSpillZone(x, y, width, height) {
      spillBounds = { x, y, width, height };
    },
    tick(seconds) {
      if (document.hidden) return;
      if (skipTick) {
        skipTick = false;
        return;
      }
      servePress = Math.max(0, servePress - seconds);
      if (outcome) {
        outcome.elapsed += seconds;
        if (outcome.elapsed >= outcome.duration) {
          outcome = null;
          hideBanner();
        }
      }
      for (const item of items) {
        if (item.position?.surface === null) item.position.fallTime += seconds;
      }
      let wiping = false;
      for (const hand of hands) {
        hand.reaching = Math.max(0, hand.reaching - seconds);
        const point = hand.gesturePoint ?? (hand.pressed ? hand.reachPoint : null);
        const activeControl = hand.pressed || (hand.grip && hand.gesture !== 'open');
        if (hand.item?.id === cloth.id) {
          hand.held = false;
          hand.wiping = Boolean(!details.open && activeControl && nearSpill(point) && (model.state.spilled > .05 || scorch > .05));
          if (hand.wiping) {
            wiping = true;
            scorch = Math.max(0, scorch - seconds * .85);
          }
        } else {
          hand.wiping = false;
          hand.held = Boolean(hand.item && !details.open && activeControl && nearMixer(point));
        }
      }
      const flows = ingredientIds.map(() => 0);
      let stirring = false;
      for (const hand of hands) {
        if (!hand.held) continue;
        if (hand.item.id === stirrer.id) stirring = true;
        else if (hand.item.ingredientIndex >= 0) flows[hand.item.ingredientIndex] += hand.item.flow;
      }
      const revision = model.revision;
      model.advance(seconds, { flows, burner: burning, stirring, draining, wiping });
      if (draining && model.state.total <= .05) {
        draining = false;
        drain.setAttribute('aria-pressed', 'false');
        drain.firstElementChild.textContent = 'Drenar';
      }
      if (burning && model.state.spillDangerous) {
        triggerSpillExplosion();
      }
      if (revision === model.revision) return;
      volumeLabel.textContent = ml(model.state.total);
      view.render();
      renderCriteria();
    },
  };
}
