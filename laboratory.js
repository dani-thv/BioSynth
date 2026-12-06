import { createMixtureModel, ingredientIds } from './mixture-model.js';
import { createMixtureView, iconSvg } from './mixture-view.js';

const ingredients = [
  { id: 'water', name: 'Agua', color: 0x7dcced, flow: 32, description: 'Aumenta el volumen, diluye y se evapora si supera 38 °C.' },
  { id: 'red', name: 'Rojo', color: 0xe85d56, flow: 10, description: 'Colorante primario rojo. Con azul da violeta; con amarillo da naranja.' },
  { id: 'blue', name: 'Azul', color: 0x4c8fe6, flow: 10, description: 'Colorante primario azul. Con amarillo da verde; con rojo da violeta.' },
  { id: 'yellow', name: 'Amarillo', color: 0xf2d352, flow: 10, description: 'Colorante primario amarillo. Con azul da verde; con rojo da naranja.' },
  { id: 'glycerin', name: 'Glicerina', color: 0xf1bd63, flow: 18, description: 'Espesa la mezcla y prolonga la espuma. En exceso deja todo pegado.' },
  { id: 'reagent', name: 'Reactivo ficticio', color: 0x9bd67a, flow: 16, description: 'Sube temperatura, genera espuma y es inflamable si se derrama.' },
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

const difficulties = {
  easy: { label: 'Fácil', factor: 1.45 },
  medium: { label: 'Medio', factor: 1.0 },
  hard: { label: 'Difícil', factor: .72 },
};

const challenges = [
  {
    id: 'violet-base',
    title: 'Encargo I · Poción Violeta',
    story: 'Combina rojo y azul en agua para lograr un tono violeta estable sin derramar nada.',
    baseTime: 75,
    targets: { total: { min: 110, max: 180 }, color: { key: 'violeta', label: 'Violeta (Rojo + Azul)' }, dye: { min: 8, max: 20 }, noSpill: true },
  },
  {
    id: 'orange-warm',
    title: 'Encargo II · Infusión Naranja Tibia',
    story: 'Prepara una mezcla naranja (rojo + amarillo) y caliéntala hasta la banda tibia sin hervirla.',
    baseTime: 95,
    targets: { total: { min: 100, max: 160 }, color: { key: 'naranja', label: 'Naranja (Rojo + Amarillo)' }, temperature: { min: 28, max: 34 }, noSpill: true },
  },
  {
    id: 'emerald-foam',
    title: 'Encargo III · Espuma Esmeralda',
    story: 'Crea color verde (azul + amarillo) con espuma controlada usando reactivo, glicerina y varilla.',
    baseTime: 90,
    targets: { color: { key: 'verde', label: 'Verde (Azul + Amarillo)' }, foam: { min: 20, max: 38 }, temperature: { min: 22, max: 36 }, noSpill: true },
  },
  {
    id: 'crimson-reaction',
    title: 'Encargo IV · Reacción Carmesí',
    story: 'Equilibra volumen, calor y espuma en un compuesto rojo intenso. Usa el drenaje o la ventana si te pasas.',
    baseTime: 115,
    targets: { total: { min: 130, max: 200 }, color: { key: 'rojo', label: 'Rojo' }, temperature: { min: 32, max: 39 }, foam: { min: 12, max: 28 }, noSpill: true },
  },
  {
    id: 'azure-elixir',
    title: 'Encargo V · Elixir Azul Caliente',
    story: 'Alcanza alta temperatura en tono azul puro manteniendo la espuma baja y controlando la evaporación.',
    baseTime: 125,
    targets: { total: { min: 140, max: 210 }, color: { key: 'azul', label: 'Azul' }, temperature: { min: 34, max: 41 }, foam: { max: 10 }, noSpill: true },
  },
  {
    id: 'master-violet',
    title: 'Encargo VI · Fórmula Maestra Violeta',
    story: 'Prueba final: domina color violeta, volumen, temperatura y espuma antes de que se agote el reloj.',
    baseTime: 145,
    targets: { total: { min: 170, max: 230 }, color: { key: 'violeta', label: 'Violeta (Rojo + Azul)' }, temperature: { min: 34, max: 42 }, foam: { min: 22, max: 40 }, noSpill: true },
  },
];

const victoryCatalog = [
  {
    kind: 'victory-shades', name: 'Victoria · Lentes oscuros y confeti',
    how: 'Supera un encargo: caen lentes oscuros estilo «Deal With It», explota confeti y suena música.',
    title: '¡FÓRMULA CON ESTILO!', sub: 'Lentes puestos, confeti al aire y química impecable.',
    sound: 'funk', suspenseDur: 1.3, actionDur: 3.0,
  },
  {
    kind: 'victory-einstein', name: 'Victoria · Einstein te felicita',
    how: 'Supera un encargo rápido (sobrando más del 45 % del tiempo).',
    title: '¡VELOCIDAD RELATIVISTA!', sub: 'Einstein abrió un portal solo para felicitarte por tu rapidez.',
    sound: 'victory', suspenseDur: 1.0, actionDur: 3.6,
  },
  {
    kind: 'victory-money', name: 'Victoria · Lluvia de dinero',
    how: 'Supera un encargo con fórmula patentable: llueven billetes y monedas de oro.',
    title: '¡PATENTE MILLONARIA!', sub: 'Tu fórmula vale oro: llueven billetes en todo el laboratorio.',
    sound: 'cash', suspenseDur: 1.3, actionDur: 3.0,
  },
  {
    kind: 'victory-nobel', name: 'Victoria · Premio Nobel de Química',
    how: 'Completa retos avanzados o todos los encargos: cae la medalla de oro bajo un reflector.',
    title: '¡PREMIO NOBEL DE QUÍMICA!', sub: 'Reflector dorado y medalla al cuello por dominio total del modelo.',
    sound: 'nobel', suspenseDur: 1.3, actionDur: 3.2,
  },
  {
    kind: 'victory', name: 'Victoria · Brindis clásico',
    how: 'Sirve una mezcla limpia y estable en modo libre.',
    title: '¡EXCELENTE FÓRMULA!', sub: 'El químico alza la copa orgulloso por tu mezcla.',
    sound: 'victory', suspenseDur: 1.3, actionDur: 2.5,
  },
];

const deathCatalog = [
  {
    kind: 'explode', name: 'Explosión térmica / ignición',
    how: 'Supera 46 °C o derrama reactivo con el mechero encendido.',
    title: '¡BOOM! MEZCLA INESTABLE', sub: 'La reacción superó el límite y le explotó en la cara.',
    sound: 'explode', suspenseDur: 1.3, actionDur: 2.3,
  },
  {
    kind: 'smoke', name: 'Asfixia por vapor y humo',
    how: 'Calienta agua sobre 38 °C hasta evaporar más de 26 mL de vapor.',
    title: '¡CAMARA DE HUMO!', sub: 'El agua evaporada llenó todo el laboratorio de vapor denso.',
    sound: 'fail', suspenseDur: 1.1, actionDur: 2.3,
  },
  {
    kind: 'radiation', name: 'Radiación verde mutante',
    how: 'Mezcla color Verde (azul + amarillo) con más de 22 % de reactivo.',
    title: '¡RADIACIÓN EXTREMA!', sub: 'La mezcla verde brilló tanto que se le vio el esqueleto en rayos X.',
    sound: 'toxic', suspenseDur: 1.4, actionDur: 2.5,
  },
  {
    kind: 'police', name: 'Redada policial',
    how: 'Crea una mezcla sospechosa: violeta u oscuro (>24 % colorante) + reactivo + glicerina.',
    title: '¡MANOS ARRIBA!', sub: 'Llegó la policía científica y clausuró el laboratorio clandestino.',
    sound: 'police', suspenseDur: 1.4, actionDur: 2.5,
  },
  {
    kind: 'frozen', name: 'Congelado por la ventana',
    how: 'Deja la ventana abierta más de 10 s y sirve agua fría (< 21,8 °C).',
    title: '¡HIPOTERMIA INSTANTÁNEA!', sub: 'La brisa helada de la ventana convirtió al químico en un cubo de hielo.',
    sound: 'frozen', suspenseDur: 1.3, actionDur: 2.4,
  },
  {
    kind: 'fire-breath', name: 'Aliento de dragón',
    how: 'Sirve una mezcla hirviendo justo entre 42 °C y 46 °C.',
    title: '¡ALIENTO DE DRAGÓN!', sub: 'Estaba tan caliente que escupió una llamarada por todo el laboratorio.',
    sound: 'explode', suspenseDur: 1.3, actionDur: 2.4,
  },
  {
    kind: 'glue-stuck', name: 'Pegado por glicerina',
    how: 'Usa más de 42 % de glicerina en la mezcla.',
    title: '¡PEGADO COMO ESTATUA!', sub: 'Demasiada glicerina: el matraz se quedó pegado a su cara.',
    sound: 'fail', suspenseDur: 1.3, actionDur: 2.3,
  },
  {
    kind: 'alien', name: 'Abducción alienígena',
    how: 'Combina >20 % reactivo + espuma media (18–46 mL) + colorante (>10 %).',
    title: '¡CONTACTO EXTRATERRESTRE!', sub: 'La fórmula atrajo un rayo OVNI y al químico le salieron antenas.',
    sound: 'alien', suspenseDur: 1.4, actionDur: 2.5,
  },
  {
    kind: 'flood', name: 'Inundación total',
    how: 'Derrama más de 85 mL en la mesa antes de pulsar Listo.',
    title: '¡LABORATORIO INUNDADO!', sub: 'El agua subió hasta el techo y el químico tuvo que sacar el snorkel.',
    sound: 'foam', suspenseDur: 1.2, actionDur: 2.4,
  },
  {
    kind: 'toxic', name: 'Intoxicación química',
    how: 'Supera 32 % de reactivo o 35 % de colorante sin diluir.',
    title: '¡INTOXICACIÓN QUÍMICA!', sub: 'El químico probó un concentrado demasiado fuerte y se puso verde.',
    sound: 'toxic', suspenseDur: 1.4, actionDur: 2.4,
  },
  {
    kind: 'foam-blast', name: 'Erupción de espuma',
    how: 'Supera 48 mL de espuma al evaluar.',
    title: '¡ERUPCIÓN DE ESPUMA!', sub: 'La espuma cubrió al químico por completo. Usa la varilla o la ventana.',
    sound: 'foam', suspenseDur: 1.2, actionDur: 2.3,
  },
  {
    kind: 'empty-bacteria', name: 'Bacteria en el ojo',
    how: 'Pulsa Listo con el matraz vacío.',
    title: '¡INFECCIÓN OCULAR!', sub: 'Se asomó al matraz vacío y una bacteria le saltó directo al ojo.',
    sound: 'toxic', suspenseDur: 1.2, actionDur: 2.3,
  },
  {
    kind: 'empty-meh', name: 'Cara de «meh»',
    how: 'Pulsa Listo con el matraz vacío (alterna con la bacteria).',
    title: '...¿Y LA MEZCLA?', sub: 'Miró dentro del matraz vacío, no vio nada y puso cara de «meh».',
    sound: 'fail', suspenseDur: 1.1, actionDur: 2.0,
  },
  {
    kind: 'timeout-einstein', name: 'Einstein rompe-tiempo',
    how: 'Deja que se acabe el tiempo en un encargo.',
    title: '¡ROMPISTE EL ESPACIO-TIEMPO!', sub: 'Einstein abrió un portal, te recordó la relatividad y te desintegró en polvito.',
    sound: 'alien', suspenseDur: .45, actionDur: 4.8,
  },
  {
    kind: 'timeout-watch', name: 'Reloj decepcionado',
    how: 'Deja que se acabe el tiempo en un encargo (alterna con Einstein).',
    title: 'TIEMPO AGOTADO', sub: 'El químico miró su reloj decepcionado... el cliente ya se fue.',
    sound: 'fail', suspenseDur: .8, actionDur: 2.2,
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

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const min = Math.floor(s / 60);
  const rem = s % 60;
  return `${min}:${String(rem).padStart(2, '0')}`;
}

export function createLaboratory(onSound = () => {}, achievements = null, codex = null) {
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
  const deathsDialog = get('deaths');
  const deathsList = get('deaths-list');
  const rack = get('lab-rack');
  const feedback = get('lab-feedback');
  const goalTitle = get('lab-goal-title');
  const goalStory = get('lab-goal-story');
  const criteriaList = get('lab-criteria');
  const progressBadge = get('lab-progress');
  const timerBadge = get('lab-timer');
  const rankBadge = get('lab-rank');
  const openLetterBtn = get('lab-open-letter');
  const cancelChallenge = get('lab-cancel-challenge');
  const volumeLabel = get('lab-volume');

  const letterModal = get('lab-letter-modal');
  const letterTitle = get('letter-title');
  const letterStory = get('letter-story');
  const letterTargets = get('letter-targets');
  const letterTimeNote = get('letter-time-note');
  const letterDiffButtons = [...document.querySelectorAll('[data-difficulty]')];
  const letterAccept = get('letter-accept');
  const letterNext = get('letter-next');
  const letterFree = get('letter-free');
  const letterClose = get('letter-close');
  const letterPeek = get('lab-letter-peek');
  const peekTitle = get('peek-title');
  const peekStory = get('peek-story');
  const peekTargets = get('peek-targets');

  const cinemaCard = get('lab-cinema-card');
  const speechBubble = get('lab-speech');
  const cinemaTitle = get('cinema-title');
  const cinemaSub = get('cinema-sub');
  const cinemaStats = get('cinema-stats');
  const cinemaFormulas = get('cinema-formulas');
  const cinemaContinue = get('cinema-continue');
  const cinemaRetry = get('cinema-retry');
  const cinemaCsv = get('cinema-csv');
  const cinemaToggleFormulas = get('cinema-toggle-formulas');

  const tutPanel = get('lab-tutorial');
  const tutBadge = get('tut-step-badge');
  const tutBar = get('tut-bar');
  const tutTitle = get('tut-title');
  const tutBody = get('tut-body');
  const tutControls = get('tut-controls');
  const tutNext = get('tut-next');
  const tutSkipStep = get('tut-skip-step');
  const tutExit = get('tut-exit');
  let tutorialStep = -1;
  let tutFlags = { dropped: false, letterChecked: false, stirTime: 0 };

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
  let difficulty = 'medium';
  let emptyGag = 0;
  let timeoutGag = 0;
  let victoryCycle = 0;
  let challenge = -1;
  let timeLeft = 0;
  let previewIndex = 0;
  let previewReturnToMenu = false;
  let burning = false;
  let draining = false;
  let windowOpen = false;
  let servePress = 0;
  let scorch = 0;
  let letterBurn = 0;
  let letterAshTime = 0;
  let letterEyeLatch = false;
  let cinematic = null;
  let mixerBounds;
  let spillBounds;
  let eyeBounds;
  let skipTick = false;

  function currentChallenge() {
    return challenge >= 0 ? challenges[challenge] : null;
  }

  function challengeTimeFor(ch, diff = difficulty) {
    return Math.round(ch.baseTime * (difficulties[diff]?.factor ?? 1));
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
    if (burning && model.state.spillDangerous && !cinematic && tutorialStep < 0) {
      triggerSpillExplosion();
    }
  }

  function toggleDrain(value = !draining) {
    draining = value && model.state.total > .1;
    drain.setAttribute('aria-pressed', String(draining));
    drain.firstElementChild.textContent = draining ? 'Drenando...' : 'Drenar';
    if (draining && tutorialStep < 0) {
      achievements?.unlock('use-drain');
      codex?.recordDrainUse();
    }
    onSound('drain');
  }

  function toggleWindow(value = !windowOpen) {
    windowOpen = value;
    winButton.setAttribute('aria-pressed', String(windowOpen));
    winButton.firstElementChild.textContent = windowOpen ? 'Ventana abierta' : 'Ventana';
    if (windowOpen) {
      onSound('wind');
      if (tutorialStep < 0) {
        achievements?.unlock('open-window');
        codex?.recordWindowOpen();
      }
    }
  }

  function renderLetterTargets(container, ch) {
    container.replaceChildren();
    if (ch.targets.color) {
      const li = document.createElement('li');
      li.innerHTML = `${iconSvg('dye', 'chip-icon')}<strong>Color:</strong> ${ch.targets.color.label}`;
      container.append(li);
    }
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

  function syncDifficultyButtons() {
    for (const btn of letterDiffButtons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.difficulty === difficulty));
    }
  }

  function populateLetterModal() {
    const ch = challenges[previewIndex];
    const isActiveThis = challenge === previewIndex;
    const isDone = completed.has(ch.id);
    const secs = challengeTimeFor(ch);
    letterTitle.textContent = `${ch.title}${isDone ? ' (Completado)' : ''}`;
    letterStory.textContent = ch.story;
    renderLetterTargets(letterTargets, ch);
    if (letterTimeNote) {
      letterTimeNote.innerHTML = `${iconSvg('clock', 'chip-icon')}<span>Tiempo límite (${difficulties[difficulty].label}): <strong>${formatClock(secs)}</strong></span>`;
    }
    syncDifficultyButtons();
    if (tutorialStep >= 0) {
      letterAccept.hidden = true;
      letterFree.hidden = true;
      letterClose.textContent = 'Entendido, cerrar';
      letterClose.classList.add('primary');
    } else {
      letterAccept.hidden = isActiveThis;
      letterAccept.textContent = challenge < 0 ? 'Aceptar este reto' : 'Cambiar a este reto';
      letterFree.hidden = challenge < 0;
      letterClose.textContent = 'Cerrar';
      letterClose.classList.remove('primary');
    }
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
    peekStory.textContent = ch.story;
    renderLetterTargets(peekTargets, ch);
    letterPeek.hidden = false;
  }

  function renderTimer() {
    if (!timerBadge) return;
    if (challenge < 0) {
      timerBadge.hidden = true;
      return;
    }
    timerBadge.hidden = false;
    timerBadge.innerHTML = `${iconSvg('clock', 'badge-icon')}<span>${formatClock(timeLeft)}</span>`;
    timerBadge.dataset.status = timeLeft <= 7 ? 'danger' : timeLeft <= 15 ? 'low' : 'ok';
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
    if (tutorialStep < 0) {
      achievements?.unlock('burn-letter');
      codex?.recordBurnLetter();
    }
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
      firedLaser: false,
    };
    root.classList.add('is-cinematic');
    cinemaCard.hidden = true;
    cinemaFormulas.hidden = true;
    if (speechBubble) speechBubble.hidden = true;
    onSound('suspense');
    if (!previewReturnToMenu && !config.isTutorialVictory) {
      if (config.passed) {
        achievements?.recordVictory(config.kind);
        codex?.recordVictory(config.kind);
      } else {
        if (config.kind !== 'fail') {
          achievements?.recordDeath(config.kind);
          codex?.recordDeath(config.kind);
        }
        if (challenge >= 0) achievements?.unlock('fail-challenge');
      }
    }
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
      ['Color resultante', `${state.colorLabel} (${format.format(state.dye)} %)`],
      ['Temperatura final / máx.', `${format.format(state.temperature)} °C / ${format.format(st.maxTemp)} °C`],
      ['Espuma final / máx.', `${ml(state.foam)} / ${ml(st.maxFoam)}`],
      ['Evaporado / Derramado', `${ml(st.totalEvaporated)} / ${ml(st.totalSpilled)}`],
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
    if (cinematic.isTutorialVictory) {
      cinemaContinue.textContent = 'Jugar';
      cinemaRetry.hidden = false;
      cinemaRetry.textContent = 'Ir al menú';
      cinemaCsv.hidden = true;
      cinemaToggleFormulas.hidden = true;
    } else {
      cinemaContinue.textContent = previewReturnToMenu
        ? (previewReturnDialog?.id === 'codex' ? 'Volver a bitácora' : 'Volver a galería')
        : cinematic.passed && challenge >= 0 ? 'Siguiente reto' : 'Continuar';
      cinemaRetry.hidden = previewReturnToMenu;
      cinemaRetry.textContent = 'Reintentar';
      cinemaCsv.hidden = false;
      cinemaToggleFormulas.hidden = false;
    }
    cinemaCard.hidden = false;
  }

  function clearTutorialHighlight() {
    for (const el of document.querySelectorAll('.is-tutorial-target')) {
      el.classList.remove('is-tutorial-target');
    }
  }

  function tutKey(action) {
    const k = keybinds[action] ?? '';
    return k === ' ' ? 'ESPACIO' : k.toUpperCase();
  }

  function tutIcon(name) {
    const paths = {
      'mouse-left': '<rect x="3.5" y="1.8" width="9" height="12.4" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.8v5M3.5 6.8h9" stroke="currentColor" stroke-width="1.3"/><path d="M4.2 6.2A3.8 3.8 0 0 1 7.4 2.5v3.7H4.2Z" fill="#ffd452"/>',
      'mouse-both': '<rect x="3.5" y="1.8" width="9" height="12.4" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.8v5M3.5 6.8h9" stroke="currentColor" stroke-width="1.3"/><path d="M4.2 6.2A3.8 3.8 0 0 1 7.4 2.5v3.7H4.2ZM11.8 6.2A3.8 3.8 0 0 0 8.6 2.5v3.7h3.2Z" fill="#ffd452"/>',
      'mouse-hold': '<rect x="3.5" y="1.8" width="9" height="12.4" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 1.8v5M3.5 6.8h9" stroke="currentColor" stroke-width="1.3"/><path d="M4.2 6.2A3.8 3.8 0 0 1 7.4 2.5v3.7H4.2Z" fill="#ffd452"/><circle cx="13.5" cy="3.2" r="1.5" fill="#9ef5bc"/>',
      fist: '<path d="M4.2 7.4V5.6a1.1 1.1 0 0 1 2.2 0v1.4M6.4 7V5a1.1 1.1 0 0 1 2.2 0v2M8.6 7V5.2a1.1 1.1 0 0 1 2.2 0V7M10.8 7.4V6a1.1 1.1 0 0 1 2.1 0v3.8a4.2 4.2 0 0 1-4.2 4.2H7.2a3.6 3.6 0 0 1-3.6-3.6V8.6a1.3 1.3 0 0 1 2.4-.7" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>',
      'open-hand': '<path d="M4.5 9V4.5a.9.9 0 1 1 1.8 0V8M6.3 7.8V3a.9.9 0 1 1 1.8 0v4.8M8.1 7.8V3.2a.9.9 0 1 1 1.8 0v4.8M9.9 8.2V4.5a.9.9 0 1 1 1.8 0v5.3a4 4 0 0 1-4 4H7a3.5 3.5 0 0 1-3.5-3.5V8.6a1 1 0 0 1 1.8-.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>',
      pinch: '<path d="M4.2 9.2c1.4-2.4 3.4-3.6 5.2-3.2M5.5 11.4c1.8-.3 3.2-1.2 4-2.6M9.8 5.2V2.6M11.8 6.4l1.2-2.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="9.6" cy="7.4" r="1.5" fill="#ffd452"/>',
    };
    return `<svg class="tut-ico" viewBox="0 0 16 16" aria-hidden="true">${paths[name] ?? paths['mouse-left']}</svg>`;
  }

  const tutKbd = text => `<kbd class="tut-kbd">${text}</kbd>`;
  const tutChip = (visual, label) => `<span class="tut-chip">${visual}<span>${label}</span></span>`;

  function tutorialSteps() {
    const byId = id => items.find(i => i.id === id)?.button;
    const pcRow = chips => `<div class="tut-mode-row"><span class="tut-mode-tag">PC</span>${chips.join('')}</div>`;
    const camRow = chips => `<div class="tut-mode-row"><span class="tut-mode-tag is-cam">Cámara</span>${chips.join('')}</div>`;
    return [
      {
        title: 'Bienvenido al Laboratorio',
        body: 'Te guiaremos paso a paso para probar cada herramienta. Aquí no puedes perder: tómate tu tiempo.',
        controls: pcRow([
          tutChip(tutIcon('mouse-both'), 'Clic izq./der. agarra y vierte'),
          tutChip(`${tutKbd(tutKey('dropLeft'))} ${tutKbd(tutKey('dropRight'))}`, 'Soltar manos'),
        ]) + camRow([
          tutChip(tutIcon('fist'), 'Puño agarra'),
          tutChip(tutIcon('open-hand'), 'Abrir suelta'),
          tutChip(tutIcon('pinch'), 'Pinza activa botones'),
        ]),
        manual: true,
        nextLabel: 'Empezar tutorial',
        targets: [],
      },
      {
        title: 'Vierte Agua en el matraz',
        body: 'Agarra la botella de Agua arriba a la izquierda y mantenla sobre el Mezclador hasta pasar de 45 mL.',
        controls: pcRow([
          tutChip(tutIcon('mouse-left'), 'Clic en Agua'),
          tutChip(tutIcon('mouse-hold'), 'Mantén clic sobre Mezclador'),
        ]) + camRow([
          tutChip(tutIcon('fist'), 'Puño en Agua y acerca al Mezclador'),
        ]),
        targets: [byId('water'), mixer],
        done: () => model.state.total >= 45,
      },
      {
        title: 'Suelta la botella',
        body: 'Para cambiar de sustancia o dejar una mano libre, suelta el objeto que sostienes.',
        controls: pcRow([
          tutChip(tutKbd(tutKey('dropLeft')), 'Soltar mano izq.'),
          tutChip(tutKbd(tutKey('dropRight')), 'Soltar mano der.'),
        ]) + camRow([
          tutChip(tutIcon('open-hand'), 'Abre la mano un instante'),
        ]),
        targets: [],
        done: () => tutFlags.dropped || (!hands[0].item && !hands[1].item),
      },
      {
        title: 'Mezcla colores primarios',
        body: 'Combina dos colorantes (ej. Rojo + Azul = Violeta, o Azul + Amarillo = Verde) dentro del matraz.',
        controls: pcRow([
          tutChip(tutIcon('mouse-both'), 'Toma Rojo y Azul (o Amarillo)'),
          tutChip(tutIcon('mouse-hold'), 'Mantén sobre Mezclador'),
          tutChip(`${tutKbd(tutKey('dropLeft'))}/${tutKbd(tutKey('dropRight'))}`, 'Soltar'),
        ]) + camRow([
          tutChip(tutIcon('fist'), 'Puño en cada frasco y vierte'),
          tutChip(tutIcon('open-hand'), 'Abre para soltar'),
        ]),
        targets: [byId('red'), byId('blue')],
        done: () => ['violeta', 'naranja', 'verde'].includes(model.state.colorKey),
      },
      {
        title: 'Limpia el derrame con el Trapo',
        body: 'Simulamos un charco en la mesa. Agarra el Trapo y frótalo sobre el derrame hasta dejar la barra limpia.',
        controls: pcRow([
          tutChip(tutIcon('mouse-left'), 'Clic en Trapo'),
          tutChip(tutIcon('mouse-hold'), 'Mantén clic sobre el charco'),
        ]) + camRow([
          tutChip(tutIcon('fist'), 'Puño en Trapo y muévelo sobre el charco'),
        ]),
        targets: [byId('cloth')],
        onEnter: () => model.addDemoSpill(38),
        done: () => model.state.spilled <= .5,
      },
      {
        title: 'Baja la espuma con la Varilla',
        body: 'Agregamos espuma de prueba. Agarra la Varilla blanca de la mesa y agítala dentro del Mezclador.',
        controls: pcRow([
          tutChip(tutIcon('mouse-left'), 'Clic en Varilla'),
          tutChip(tutIcon('mouse-hold'), 'Mantén clic en Mezclador'),
        ]) + camRow([
          tutChip(tutIcon('fist'), 'Puño en Varilla y acércala al Mezclador'),
        ]),
        targets: [byId('stirrer'), mixer],
        onEnter: () => model.addDemoFoam(28),
        done: () => tutFlags.stirTime >= .45,
      },
      {
        title: 'Enciende el Mechero',
        body: 'El mechero calienta la mezcla (+320 J/s). Enciéndelo y mira subir la gráfica de temperatura.',
        controls: pcRow([
          tutChip(tutIcon('mouse-left'), 'Clic en Mechero'),
          tutChip(tutKbd(tutKey('burner')), 'Atajo rápido'),
        ]) + camRow([
          tutChip(tutIcon('pinch'), 'Pinza sobre Mechero (mano vacía)'),
        ]),
        targets: [burner],
        done: () => burning,
      },
      {
        title: 'Enfría con la Ventana',
        body: 'La ventana deja entrar brisa fresca para bajar la temperatura y dispersar espuma más rápido.',
        controls: pcRow([
          tutChip(tutIcon('mouse-left'), 'Clic en Ventana'),
          tutChip(tutKbd(tutKey('window')), 'Atajo rápido'),
        ]) + camRow([
          tutChip(tutIcon('pinch'), 'Pinza sobre Ventana'),
        ]),
        targets: [winButton],
        done: () => windowOpen,
      },
      {
        title: 'Ajusta el volumen con Drenar',
        body: 'La válvula lateral vacía mezcla sin alterar las proporciones si necesitas bajar el volumen.',
        controls: pcRow([
          tutChip(tutIcon('mouse-left'), 'Clic en Drenar'),
          tutChip(tutKbd(tutKey('drain')), 'Atajo rápido'),
        ]) + camRow([
          tutChip(tutIcon('pinch'), 'Pinza sobre Drenar'),
        ]),
        targets: [drain],
        done: () => draining,
      },
      {
        title: 'Conoce la Carta de retos',
        body: 'La carta en la mesa trae encargos con tiempo límite. También puedes quemarla en el mechero para cancelar.',
        controls: pcRow([
          tutChip(tutIcon('mouse-left'), 'Doble clic o acércala a los ojos'),
          tutChip(tutKbd(tutKey('inspect')), 'Leer carta'),
        ]) + camRow([
          tutChip(tutIcon('fist'), 'Llévala a los ojos'),
          tutChip(tutIcon('pinch'), 'Pinza en la carta'),
        ]),
        targets: [letterObj.button],
        manual: true,
        nextLabel: 'Continuar',
        done: () => tutFlags.letterChecked,
      },
      {
        title: '¡Evalúa tu primera mezcla!',
        body: 'Cuando termines una fórmula, pulsa el botón rojo «Listo» para que el químico la pruebe.',
        controls: pcRow([
          tutChip(tutIcon('mouse-left'), 'Clic en el botón rojo Listo'),
        ]) + camRow([
          tutChip(tutIcon('pinch'), 'Pinza sobre Listo (mano vacía)'),
        ]),
        targets: [serve],
        done: () => false,
      },
    ];
  }

  function renderTutorialStep() {
    clearTutorialHighlight();
    if (tutorialStep < 0 || !tutPanel) {
      root.classList.remove('is-tutorial');
      if (tutPanel) tutPanel.hidden = true;
      return;
    }
    const steps = tutorialSteps();
    const step = steps[tutorialStep];
    if (!step) {
      stopTutorial();
      return;
    }
    root.classList.add('is-tutorial');
    tutPanel.hidden = false;
    tutBadge.textContent = `Paso ${tutorialStep + 1} / ${steps.length}`;
    tutBar.style.width = `${Math.round(((tutorialStep + 1) / steps.length) * 100)}%`;
    tutTitle.textContent = step.title;
    tutBody.textContent = step.body;
    tutControls.innerHTML = step.controls;
    tutNext.hidden = !step.manual;
    if (step.manual) tutNext.textContent = step.nextLabel ?? 'Siguiente';
    tutSkipStep.hidden = Boolean(step.manual) || tutorialStep === steps.length - 1;
    for (const el of step.targets) el?.classList.add('is-tutorial-target');
  }

  function advanceTutorial() {
    const steps = tutorialSteps();
    if (tutorialStep < 0) return;
    if (tutorialStep + 1 < steps.length) {
      tutorialStep++;
      tutFlags = { dropped: false, letterChecked: false, stirTime: 0 };
      const nextStep = tutorialSteps()[tutorialStep];
      nextStep?.onEnter?.();
      onSound('drain');
      renderTutorialStep();
      view.render(true);
    }
  }

  function stopTutorial() {
    tutorialStep = -1;
    clearTutorialHighlight();
    root.classList.remove('is-tutorial');
    if (tutPanel) tutPanel.hidden = true;
  }

  function startTutorial() {
    previewReturnToMenu = false;
    setActive(true);
    tutorialStep = 0;
    tutFlags = { dropped: false, letterChecked: false, stirTime: 0 };
    renderTutorialStep();
  }

  function endCinematic(mode) {
    const wasPassed = cinematic?.passed;
    const wasTutorial = Boolean(cinematic?.isTutorialVictory);
    cinematic = null;
    root.classList.remove('is-cinematic');
    cinemaCard.hidden = true;
    if (speechBubble) speechBubble.hidden = true;
    if (wasTutorial) {
      stopTutorial();
      if (mode === 'retry') {
        setActive(false);
      } else {
        empty();
        applyChallenge(-1);
      }
      return;
    }
    if (previewReturnToMenu) {
      const targetDialog = previewReturnDialog ?? deathsDialog;
      previewReturnToMenu = false;
      previewReturnDialog = null;
      setActive(false);
      targetDialog?.showModal();
      return;
    }
    if (mode === 'retry') {
      empty();
      if (challenge >= 0) timeLeft = challengeTimeFor(challenges[challenge]);
      renderTimer();
    } else if (mode === 'continue') {
      if (wasPassed && challenge >= 0) {
        const nextIdx = nextUncompletedIndex(challenge + 1);
        applyChallenge(nextIdx);
        empty();
      } else {
        empty();
        if (challenge >= 0) timeLeft = challengeTimeFor(challenges[challenge]);
        renderTimer();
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
    achievements?.unlock('secret-ignited-spill');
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

  function triggerDeath(kind) {
    const def = deathCatalog.find(d => d.kind === kind);
    if (!def) return;
    startCinematic({ ...def, passed: false });
  }

  let previewReturnDialog = null;

  function previewCinematic(def, passed = false, returnDialog = deathsDialog) {
    if (!def) return;
    if (returnDialog?.open) returnDialog.close();
    previewReturnToMenu = true;
    previewReturnDialog = returnDialog;
    setActive(true);
    startCinematic({ ...def, passed });
  }

  function replayCinematic(kind, dialogId = 'codex') {
    const vDef = victoryCatalog.find(v => v.kind === kind);
    const dDef = deathCatalog.find(d => d.kind === kind);
    const def = vDef ?? dDef;
    if (!def) return;
    previewCinematic(def, Boolean(vDef), document.getElementById(dialogId));
  }

  function dropItem(hand, point) {
    if (!hand?.item || !point) return;
    if (tutorialStep >= 0) tutFlags.dropped = true;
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
      letterEyeLatch = false;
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

    if (activeChallenge.targets.color) {
      const ok = state.colorKey === activeChallenge.targets.color.key;
      const chip = document.createElement('span');
      chip.className = 'criterion-chip';
      chip.dataset.status = ok ? 'ok' : 'low';
      chip.innerHTML = `${iconSvg('dye', 'chip-icon')}<strong>Color</strong> <span>${state.colorLabel} / ${activeChallenge.targets.color.key}</span> ${iconSvg(ok ? 'check' : 'up', 'chip-arrow')}`;
      criteriaList.append(chip);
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
      timeLeft = challengeTimeFor(activeChallenge);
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
      timeLeft = 0;
      goalTitle.textContent = 'Estás en modo libre';
      goalStory.textContent = '¿Quieres hacer retos? Lee la carta de la mesa (o acércala a los ojos) para aceptar un encargo.';
      cancelChallenge.hidden = true;
      openLetterBtn.textContent = 'Leer carta de retos';
      openLetterBtn.classList.add('primary');
      view.setTargets(null);
    }
    renderProgress();
    renderTimer();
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
    if (tutorialStep >= 0) {
      clearTutorialHighlight();
      if (tutPanel) tutPanel.hidden = true;
      const vDef = victoryCatalog[0];
      startCinematic({
        ...vDef,
        title: '¡TUTORIAL TERMINADO!',
        sub: 'Ya dominas las sustancias, el trapo, la varilla y todos los controles. ¿Quieres jugar ahora o volver al menú?',
        passed: true,
        isTutorialVictory: true,
      });
      return;
    }
    codex?.recordEvaluation();
    const mix = model.state;

    if (mix.total < 1) {
      const kind = emptyGag % 2 === 0 ? 'empty-bacteria' : 'empty-meh';
      emptyGag++;
      triggerDeath(kind);
      return;
    }
    if (mix.spilled > 85) { triggerDeath('flood'); return; }
    if (mix.temperature > 46 || (mix.reagentPct > 38 && mix.temperature > 38)) { triggerDeath('explode'); return; }
    if (mix.evaporated > 22) { triggerDeath('smoke'); return; }
    if (mix.colorKey === 'verde' && mix.reagentPct > 22) { triggerDeath('radiation'); return; }
    if ((mix.colorKey === 'violeta' || mix.colorKey === 'oscuro') && mix.dye > 24 && mix.reagentPct > 15 && mix.glycerinPct > 12) { triggerDeath('police'); return; }
    if (mix.temperature >= 42 && mix.temperature <= 46) { triggerDeath('fire-breath'); return; }
    if (mix.glycerinPct > 42) { triggerDeath('glue-stuck'); return; }
    if (model.stats.windowTime >= 10 && mix.temperature <= 21.8 && mix.dye < 6) { triggerDeath('frozen'); return; }
    if (mix.reagentPct > 20 && mix.foam >= 18 && mix.foam <= 46 && mix.dye >= 10) { triggerDeath('alien'); return; }
    if (mix.reagentPct > 32 || mix.dye > 35) { triggerDeath('toxic'); return; }
    if (mix.foam > 48) { triggerDeath('foam-blast'); return; }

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
          sub: `Mezcla color ${mix.colorLabel.toLowerCase()} estable y bajo control.`,
          sound: 'victory', passed: true,
        });
      }
      return;
    }

    const issues = [];
    if (activeChallenge.targets.color && mix.colorKey !== activeChallenge.targets.color.key) {
      issues.push(`color debe ser ${activeChallenge.targets.color.key} (actual: ${mix.colorLabel.toLowerCase()})`);
    }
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
      achievements?.recordChallengeWin(activeChallenge.id, difficulty);
      const diffBonus = difficulty === 'hard' ? 50 : difficulty === 'medium' ? 20 : 0;
      const earned = (firstClear ? 150 : 50) + diffBonus;
      score += earned;
      codex?.recordChallengeWin(score);
      renderProgress();
      goalTitle.textContent = `${activeChallenge.title} · Completado`;
      const allDone = completed.size === challenges.length;
      const fastClear = timeLeft / challengeTimeFor(activeChallenge) >= .45;
      const chosenKind = allDone
        ? 'victory-nobel'
        : fastClear
          ? 'victory-einstein'
          : ['victory-shades', 'victory-money', 'victory-nobel'][victoryCycle++ % 3];
      const vDef = victoryCatalog.find(v => v.kind === chosenKind) ?? victoryCatalog[0];
      startCinematic({
        ...vDef,
        title: allDone ? '¡MAESTRO QUÍMICO · NOBEL!' : vDef.title,
        sub: allDone
          ? `Completaste todos los encargos (+${earned} pts).`
          : `${activeChallenge.title} superado (+${earned} pts). ${vDef.sub}`,
        passed: true,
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
    let distance = 22;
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
    const hand = hands[index];
    const previous = hand.gesturePoint;
    const previousGesture = hand.gesture;
    if (!point) {
      hand.gesturePoint = null;
      hand.gesture = 'neutral';
      hand.openSince = null;
      hand.gestureUsed = false;
      hand.recentItem = null;
      hand.recentItemAt = 0;
      hand.held = hand.wiping = hand.pressed = false;
      setGestureTarget(hand, null);
      if (active && !cinematic && hand.grip && previous) {
        dropItem(hand, previous);
        hand.reachPoint = null;
        hand.reaching = 0;
      } else {
        hand.grip = false;
        hand.reachPoint = null;
        hand.reaching = 0;
      }
      return;
    }
    if (!active || cinematic) return;
    const now = performance.now();
    hand.gesturePoint = point;
    hand.gesture = gesture;
    const modalOpen = details.open || letterModal.open;
    const atServe = !modalOpen && nearButton(serve, point);
    const atBurner = !modalOpen && nearButton(burner, point);
    const atDrain = !modalOpen && nearButton(drain, point);
    const atWin = !modalOpen && nearButton(winButton, point);
    const atMixer = nearMixer(point);
    const item = nearbyItem(point);
    if (item && !hand.item) {
      hand.recentItem = item;
      hand.recentItemAt = now;
    }
    setGestureTarget(hand, item ?? (atServe ? serve : atBurner ? burner : atDrain ? drain : atWin ? winButton : atMixer && !modalOpen ? mixer : null));

    if (gesture !== 'open') hand.openSince = null;
    if (gesture !== 'pinch') hand.gestureUsed = false;
    if (hand.grip && gesture === 'open') {
      hand.openSince ??= now;
      if (now - hand.openSince >= 120) dropItem(hand, point);
      return;
    }
    if (gesture === 'fist' && previousGesture !== 'fist' && !modalOpen) {
      const targetItem = item ?? (now - (hand.recentItemAt ?? 0) <= 260 ? hand.recentItem : null);
      pickUp(hand, targetItem);
      hand.grip = Boolean(hand.item);
    }
    if (gesture !== 'pinch' || hand.gestureUsed || hand.item) return;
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
    if (cameraOnly) return;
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
    stopTutorial();
    cinematic = null;
    cinemaCard.hidden = true;
    updateLetterPeek(false);
    releaseHands();
    for (const hand of hands) setGestureTarget(hand, null);
    toggleBurner(false);
    onActiveChange(active);
    pointer.visible = false;
    if (value) {
      empty();
      applyChallenge(-1);
      pointAt(targets[0]);
      syncHands();
      targets[0].focus({ preventScroll: true });
    } else play.focus();
  }

  // Populate temporary gallery (victories + deaths) in main menu
  if (deathsList) {
    const appendEntries = (entries, passed) => {
      for (const entry of entries) {
        const li = document.createElement('li');
        li.className = passed ? 'death-item is-victory-item' : 'death-item';
        const info = document.createElement('div');
        const title = document.createElement('strong');
        title.textContent = entry.name;
        const desc = document.createElement('p');
        desc.textContent = entry.how;
        info.append(title, desc);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = 'Ver';
        btn.addEventListener('click', () => previewCinematic(entry, passed));
        li.append(info, btn);
        deathsList.append(li);
      }
    };
    appendEntries(victoryCatalog, true);
    appendEntries(deathCatalog, false);
  }

  play.addEventListener('click', () => { previewReturnToMenu = false; setActive(true); });
  tutNext?.addEventListener('click', advanceTutorial);
  tutSkipStep?.addEventListener('click', advanceTutorial);
  tutExit?.addEventListener('click', () => {
    stopTutorial();
    setActive(false);
  });
  get('lab-exit').addEventListener('click', () => { previewReturnToMenu = false; setActive(false); });
  get('lab-empty').addEventListener('click', () => {
    empty();
    if (challenge >= 0) {
      timeLeft = challengeTimeFor(challenges[challenge]);
      renderTimer();
    }
  });
  openLetterBtn.addEventListener('click', openLetterModal);
  cancelChallenge.addEventListener('click', () => {
    resetToFreeMode('Volviste a modo libre. El laboratorio se reinició.');
  });

  for (const btn of letterDiffButtons) {
    btn.addEventListener('click', () => {
      difficulty = btn.dataset.difficulty;
      populateLetterModal();
      if (challenge >= 0) {
        timeLeft = challengeTimeFor(challenges[challenge]);
        renderTimer();
      }
    });
  }
  letterAccept.addEventListener('click', () => {
    if (tutorialStep >= 0) {
      letterModal.close();
      return;
    }
    const changing = challenge !== previewIndex;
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
    if (tutorialStep < 0) resetToFreeMode('Dejaste el reto. El laboratorio se reinició en modo libre.');
  });
  letterClose.addEventListener('click', () => letterModal.close());
  letterModal.addEventListener('close', () => {
    if (tutorialStep >= 0) tutFlags.letterChecked = true;
  });

  letterObj.button.addEventListener('dblclick', event => {
    event.stopPropagation();
    openLetterModal();
  });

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
    if (cameraOnly) return;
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
      if (cameraOnly) return;
      pointer.visible = false;
      if (target !== aim) stopPouring();
      pointAt(target);
    });
    target.addEventListener('click', event => {
      if (cameraOnly || event.detail !== 0 || cinematic) return;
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
  let cameraOnly = false;
  let onActiveChange = () => {};
  let keybinds = {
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
  document.addEventListener('keydown', event => {
    if (cameraOnly || !active || details.open || letterModal.open || cinematic || document.querySelector('dialog[open]') || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (key === keybinds.dropLeft || key === keybinds.dropRight) {
      event.preventDefault();
      if (!event.repeat) dropItem(hands[key === keybinds.dropLeft ? 0 : 1], aimPoint());
      return;
    }
    if (key === keybinds.burner) {
      event.preventDefault();
      if (!event.repeat) toggleBurner();
      return;
    }
    if (key === keybinds.drain) {
      event.preventDefault();
      if (!event.repeat) toggleDrain();
      return;
    }
    if (key === keybinds.window) {
      event.preventDefault();
      if (!event.repeat) toggleWindow();
      return;
    }
    if (key === keybinds.reset) {
      event.preventDefault();
      if (!event.repeat) {
        empty();
        if (challenge >= 0) {
          timeLeft = challengeTimeFor(challenges[challenge]);
          renderTimer();
        }
      }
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
    } else if (key === keybinds.useLeft || key === keybinds.useRight || key === keybinds.inspect) {
      event.preventDefault();
      if (event.repeat) return;
      if (key === keybinds.inspect) {
        if (aim === letterObj.button) openLetterModal();
        else inspect();
      } else useHand(key === keybinds.useLeft ? 0 : 1, true);
    }
  });
  document.addEventListener('keyup', event => {
    const key = event.key.toLowerCase();
    if (key === keybinds.useLeft) releaseHand({ button: 0 });
    if (key === keybinds.useRight) releaseHand({ button: 2 });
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
    setKeybinds(binds) {
      if (binds && typeof binds === 'object') keybinds = { ...keybinds, ...binds };
      if (tutorialStep >= 0) renderTutorialStep();
    },
    setCameraOnly(value) {
      cameraOnly = Boolean(value);
      if (cameraOnly) {
        pointer.visible = false;
        releaseHands();
      }
    },
    onActive(listener) {
      onActiveChange = typeof listener === 'function' ? listener : () => {};
    },
    exit() {
      previewReturnToMenu = false;
      setActive(false);
    },
    startTutorial,
    replayCinematic,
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

      if (cinematic) {
        cinematic.elapsed += seconds;
        if (cinematic.phase === 'suspense' && cinematic.elapsed >= cinematic.suspenseDur) {
          cinematic.phase = 'action';
          cinematic.elapsed = 0;
          if (cinematic.sound) onSound(cinematic.sound);
        } else if (cinematic.phase === 'action') {
          if (cinematic.kind === 'timeout-einstein') {
            if (speechBubble) {
              const showLine = cinematic.elapsed >= .85 && cinematic.elapsed < 2.85;
              speechBubble.hidden = !showLine;
              if (showLine) speechBubble.textContent = '«El tiempo es relativo... ¡pero el tuyo se acabó! E = mc²»';
            }
            if (cinematic.elapsed >= 2.75 && !cinematic.firedLaser) {
              cinematic.firedLaser = true;
              onSound('laser');
            }
          } else if (cinematic.kind === 'victory-einstein' && speechBubble) {
            const showLine = cinematic.elapsed >= .75 && cinematic.elapsed < 3.4;
            speechBubble.hidden = !showLine;
            if (showLine) speechBubble.textContent = '«¡Velocidad relativista! Hasta mi E = mc² se queda corto. ¡Bravo!»';
          }
          if (cinematic.elapsed >= cinematic.actionDur) {
            cinematic.phase = 'result';
            cinematic.elapsed = 0;
            if (speechBubble) speechBubble.hidden = true;
            populateCinematicCard();
          }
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

      // Challenge countdown timer (pauses while reading modals)
      if (challenge >= 0 && !letterModal.open && !details.open) {
        const prevSec = Math.ceil(timeLeft);
        timeLeft = Math.max(0, timeLeft - seconds);
        if (Math.ceil(timeLeft) !== prevSec) renderTimer();
        if (timeLeft <= 0) {
          const kind = timeoutGag % 2 === 0 ? 'timeout-einstein' : 'timeout-watch';
          timeoutGag++;
          triggerDeath(kind);
          return;
        }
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

      if (peekingLetter) {
        if (tutorialStep < 0) achievements?.unlock('peek-letter');
        else tutFlags.letterChecked = true;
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
      const prevSpilled = model.state.spilled;
      const prevEvap = model.state.evaporated;
      if (tutorialStep !== 0) {
        model.advance(seconds, { flows, burner: burning, stirring, draining, wiping, windowOpen });
      }
      if (tutorialStep >= 0) {
        model.clampSafeLimits({ maxVolume: 210, maxTemp: 37, maxFoam: 36 });
        if (stirring) tutFlags.stirTime += seconds;
      }
      if (tutorialStep < 0) {
        codex?.addPlayTime(seconds);
        const pouredStep = flows.reduce((sum, f) => sum + f, 0) * seconds;
        const evapStep = Math.max(0, model.state.evaporated - prevEvap);
        const spillStep = Math.max(0, model.state.spilled - prevSpilled);
        if (pouredStep > 0 || evapStep > 0 || spillStep > 0 || model.state.total > 0) {
          codex?.addFlowSample(pouredStep, evapStep, spillStep, model.state.temperature, model.state.foam);
        }
        if (model.state.spilled > .5) achievements?.unlock('first-spill');
        if (wiping && prevSpilled > .05 && model.state.spilled <= .05) {
          achievements?.unlock('clean-spill');
          codex?.recordSpillClean();
        }
        if (model.state.evaporating) achievements?.unlock('evaporate');
        if (model.state.colorKey === 'naranja' || model.state.colorKey === 'verde' || model.state.colorKey === 'violeta') {
          achievements?.unlock('mix-secondary');
        }
      }
      if (draining && model.state.total <= .05) {
        draining = false;
        drain.setAttribute('aria-pressed', 'false');
        drain.firstElementChild.textContent = 'Drenar';
      }
      if (tutorialStep >= 0) {
        const currentStep = tutorialSteps()[tutorialStep];
        if (currentStep?.done?.()) advanceTutorial();
      } else {
        if (burning && model.state.spillDangerous) {
          triggerSpillExplosion();
          return;
        }
        if (model.state.evaporated >= 28) {
          triggerDeath('smoke');
          return;
        }
      }
      if (revision === model.revision) return;
      volumeLabel.textContent = ml(model.state.total);
      view.render();
      renderCriteria();
    },
  };
}
