const STORAGE_KEY = 'chemical-achievements-v1';

const ICONS = {
  trophy: '<path d="M5 2.5h6v3.2a3 3 0 0 1-6 0V2.5Z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5 3.6H2.8a1.4 1.4 0 0 0 0 2.8H5M11 3.6h2.2a1.4 1.4 0 0 1 0 2.8H11M8 8.7v3.1M5.4 13.5h5.2M6.2 11.8h3.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  skull: '<path d="M8 2.2c-3 0-5 2-5 4.7 0 1.6.8 2.8 2 3.5V12a1.2 1.2 0 0 0 1.2 1.2h3.6A1.2 1.2 0 0 0 11 12v-1.6c1.2-.7 2-1.9 2-3.5 0-2.7-2-4.7-5-4.7Z" fill="none" stroke="currentColor" stroke-width="1.45"/><circle cx="6.2" cy="7.2" r="1.1" fill="currentColor"/><circle cx="9.8" cy="7.2" r="1.1" fill="currentColor"/><path d="M7.1 10.6v2.2M8.9 10.6v2.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
  crown: '<path d="M2.2 11.8 3.2 5l3 2.8L8 3.8l1.8 4 3-2.8 1 6.8H2.2Z" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/><path d="M2.6 13.6h10.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  drop: '<path d="M8 2.2C5.7 5.5 3.8 7.7 3.8 10.1a4.2 4.2 0 0 0 8.4 0C12.2 7.7 10.3 5.5 8 2.2Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M6.2 10.5a1.8 1.8 0 0 0 1.8 1.7" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
  broom: '<path d="M12.8 2.6 7.4 8M5.2 7.4l3.4 3.4-3.8 2.8-2.4-2.4 2.8-3.8Z" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>',
  flame: '<path d="M8.4 2c.2 2.4-1.8 3.6-1.8 5.6 0 1 .7 1.7 1.5 1.7.9 0 1.5-.8 1.6-1.8 1.5 1.1 2.4 2.5 2.4 4.1A4.1 4.1 0 0 1 8 15.2a4.1 4.1 0 0 1-4.1-4.1C3.9 7.8 6.4 5.2 8.4 2Z" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/>',
  eye: '<path d="M1.8 8s2.4-4 6.2-4 6.2 4 6.2 4-2.4 4-6.2 4-6.2-4-6.2-4Z" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/><circle cx="8" cy="8" r="1.9" fill="currentColor"/>',
  wind: '<path d="M2 6h7.4a1.6 1.6 0 1 0-1.4-2.3M2 9h10.2a1.7 1.7 0 1 1-1.5 2.5M2 12h5.2" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>',
  drain: '<path d="M3 5h6.5a2.5 2.5 0 0 1 2.5 2.5V14M6 10.2h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="10.2" r="1.6" fill="currentColor"/>',
  palette: '<path d="M8 2.3a5.7 5.7 0 1 0 0 11.4h1.3a1.6 1.6 0 0 0 1.2-2.7 1.5 1.5 0 0 1 1.1-2.5h.7A2.4 2.4 0 0 0 13.7 8 5.7 5.7 0 0 0 8 2.3Z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="5.6" cy="6.6" r=".9" fill="currentColor"/><circle cx="8.3" cy="5.3" r=".9" fill="currentColor"/><circle cx="10.7" cy="6.8" r=".9" fill="currentColor"/>',
  cloud: '<path d="M4.6 12.2h7.1a2.6 2.6 0 0 0 .4-5.1 3.7 3.7 0 0 0-7.1-.7A2.6 2.6 0 0 0 4.6 12.2Z" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/><path d="M5.5 14.3v-1M8 14.3v-1M10.5 14.3v-1" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
  sad: '<circle cx="8" cy="8" r="5.8" fill="none" stroke="currentColor" stroke-width="1.45"/><circle cx="6" cy="6.8" r=".9" fill="currentColor"/><circle cx="10" cy="6.8" r=".9" fill="currentColor"/><path d="M5.6 11.2c.7-.9 1.5-1.3 2.4-1.3s1.7.4 2.4 1.3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
  flask: '<path d="M6.2 2.2h3.6M7 2.2v3.3L3.6 11.8a1.4 1.4 0 0 0 1.2 2.1h6.4a1.4 1.4 0 0 0 1.2-2.1L9 5.5V2.2" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 10.6h6" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>',
  star: '<path d="m8 2.2 1.7 3.5 3.9.6-2.8 2.7.7 3.9L8 11l-3.5 1.9.7-3.9L2.4 6.3l3.9-.6L8 2.2Z" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/>',
  bolt: '<path d="M9.1 1.8 3.6 8.8h4L6.9 14.2l5.5-7h-4l.7-5.4Z" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/>',
  police: '<path d="M3 7.4h10l-.8 5.2H3.8L3 7.4Z" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/><path d="M5.2 7.4a2.8 2.8 0 0 1 5.6 0M8 2.2v1.6M3.4 3.8l1.1 1.1M12.6 3.8l-1.1 1.1" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
  radioactive: '<circle cx="8" cy="8" r="1.4" fill="currentColor"/><path d="M8 6.4 5.4 2.7a5.8 5.8 0 0 1 5.2 0L8 6.4ZM6.6 8.8l-4.4.4a5.8 5.8 0 0 0 2.6 4.5l1.8-4.9ZM9.4 8.8l4.4.4a5.8 5.8 0 0 1-2.6 4.5l-1.8-4.9Z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>',
  portal: '<ellipse cx="8" cy="8" rx="4.2" ry="6" fill="none" stroke="currentColor" stroke-width="1.5"/><ellipse cx="8" cy="8" rx="2" ry="3.4" fill="none" stroke="currentColor" stroke-width="1.25"/><circle cx="8" cy="8" r=".9" fill="currentColor"/>',
  ufo: '<path d="M5.2 7.6a2.8 2.8 0 0 1 5.6 0" fill="none" stroke="currentColor" stroke-width="1.4"/><ellipse cx="8" cy="8.4" rx="5.8" ry="2.1" fill="none" stroke="currentColor" stroke-width="1.45"/><path d="M5.5 11.2 4.4 14M8 11.4V14M10.5 11.2l1.1 2.8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
  snow: '<path d="M8 2v12M2.8 5l10.4 6M13.2 5 2.8 11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="8" cy="8" r="1.6" fill="currentColor"/>',
  medal: '<path d="M5 2.2h6l-1.6 4H6.6L5 2.2Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="8" cy="10.4" r="3.4" fill="none" stroke="currentColor" stroke-width="1.45"/><circle cx="8" cy="10.4" r="1.1" fill="currentColor"/>',
  question: '<path d="M5.7 5.7a2.4 2.4 0 1 1 3.7 2c-.9.6-1.4 1.1-1.4 2.1v.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="8" cy="12.6" r="1" fill="currentColor"/>',
};

export function achievementIconSvg(name) {
  const body = ICONS[name] ?? ICONS.trophy;
  return `<svg class="ach-svg" viewBox="0 0 16 16" aria-hidden="true">${body}</svg>`;
}

export const achievementCatalog = [
  // Accidentes y muertes
  { id: 'first-death', group: 'Accidentes', icon: 'skull', title: '¡Bautismo de fuego!', desc: 'Provoca tu primer accidente en el laboratorio.' },
  { id: 'death-police', group: 'Accidentes', icon: 'police', title: '¡Era para la tarea, oficial!', desc: 'Logra que la policía científica allane tu laboratorio.' },
  { id: 'death-radiation', group: 'Accidentes', icon: 'radioactive', title: 'Brillo en la oscuridad', desc: 'Provoca el accidente de radiación verde mutante.' },
  { id: 'death-smoke', group: 'Accidentes', icon: 'cloud', title: '¿Alguien dejó la olla puesta?', desc: 'Llena el laboratorio de vapor hasta activar la cámara de humo.' },
  { id: 'death-einstein', group: 'Accidentes', icon: 'portal', title: '¡Rompiste la física!', desc: 'Haz que Einstein abra un portal y te desintegre en polvito.' },
  { id: 'death-alien', group: 'Accidentes', icon: 'ufo', title: 'No estamos solos', desc: 'Atrae un rayo OVNI con una fórmula sospechosa.' },
  { id: 'death-frozen', group: 'Accidentes', icon: 'snow', title: 'Paleta de químico', desc: 'Congela al químico con la brisa helada de la ventana.' },
  { id: 'all-deaths', group: 'Accidentes', icon: 'crown', title: 'Coleccionista de tragedias', desc: 'Descubre las 15 muertes y accidentes distintos del laboratorio.' },

  // Victorias y encargos
  { id: 'first-victory', group: 'Victorias y encargos', icon: 'trophy', title: '¡A la primera! (o casi)', desc: 'Consigue tu primera victoria en el laboratorio.' },
  { id: 'fail-challenge', group: 'Victorias y encargos', icon: 'sad', title: 'Bueno... al menos lo intentaste', desc: 'Falla un encargo al evaluar la mezcla o quedarte sin tiempo.' },
  { id: 'ch-violet-base', group: 'Victorias y encargos', icon: 'flask', title: 'Alquimista del Violeta', desc: 'Completa el Encargo I: Poción Violeta.' },
  { id: 'ch-orange-warm', group: 'Victorias y encargos', icon: 'flask', title: 'Té de laboratorio', desc: 'Completa el Encargo II: Infusión Naranja Tibia.' },
  { id: 'ch-emerald-foam', group: 'Victorias y encargos', icon: 'flask', title: 'Barista nuclear', desc: 'Completa el Encargo III: Espuma Esmeralda.' },
  { id: 'ch-crimson-reaction', group: 'Victorias y encargos', icon: 'flask', title: 'Pulso de cirujano', desc: 'Completa el Encargo IV: Reacción Carmesí.' },
  { id: 'ch-azure-elixir', group: 'Victorias y encargos', icon: 'flask', title: 'Domador del vapor', desc: 'Completa el Encargo V: Elixir Azul Caliente.' },
  { id: 'ch-master-violet', group: 'Victorias y encargos', icon: 'medal', title: 'Tesis laureada', desc: 'Completa el Encargo VI: Fórmula Maestra Violeta.' },
  { id: 'hard-mode', group: 'Victorias y encargos', icon: 'bolt', title: 'Bajo presión extrema', desc: 'Supera cualquier encargo en dificultad Difícil.' },
  { id: 'all-challenges', group: 'Victorias y encargos', icon: 'star', title: 'Maestro de la Mezcla', desc: 'Completa los 6 encargos del laboratorio.' },
  { id: 'all-victories', group: 'Victorias y encargos', icon: 'crown', title: 'Leyenda de la probeta', desc: 'Desbloquea las 5 animaciones distintas de victoria.' },

  // Vida de laboratorio
  { id: 'first-spill', group: 'Laboratorio', icon: 'drop', title: 'La última gota que derramó el vaso', desc: 'Derrama líquido fuera del matraz por primera vez.' },
  { id: 'clean-spill', group: 'Laboratorio', icon: 'broom', title: 'Aquí no pasó nada', desc: 'Limpia por completo un derrame usando el trapo.' },
  { id: 'burn-letter', group: 'Laboratorio', icon: 'flame', title: '¡Yo no firmé nada!', desc: 'Quema la carta de retos sobre el mechero encendido.' },
  { id: 'peek-letter', group: 'Laboratorio', icon: 'eye', title: 'Ojo clínico', desc: 'Acerca la carta a los ojos del químico para leerla.' },
  { id: 'open-window', group: 'Laboratorio', icon: 'wind', title: '¡Aire fresco!', desc: 'Abre la ventana para ventilar el laboratorio.' },
  { id: 'use-drain', group: 'Laboratorio', icon: 'drain', title: 'Directo al desagüe', desc: 'Usa la válvula de drenaje para evacuar mezcla.' },
  { id: 'mix-secondary', group: 'Laboratorio', icon: 'palette', title: 'Pequeño Picasso', desc: 'Combina colores primarios para crear naranja, verde o violeta.' },
  { id: 'evaporate', group: 'Laboratorio', icon: 'cloud', title: 'Directo a las nubes', desc: 'Supera 38 °C con agua en el matraz para iniciar la evaporación.' },

  // Secretos (??? hasta desbloquear)
  { id: 'secret-empty', group: 'Secretos', icon: 'question', title: 'Aire gourmet', desc: 'Pulsa «Listo» con el matraz completamente vacío.', secret: true },
  { id: 'secret-einstein-both', group: 'Secretos', icon: 'portal', title: 'Amor y odio con Einstein', desc: 'Haz que Einstein te desintegre y también que te felicite por rapidez.', secret: true },
  { id: 'secret-ignited-spill', group: 'Secretos', icon: 'flame', title: 'Manual de seguridad: 0/10', desc: 'Derrama reactivo inflamable con el mechero encendido.', secret: true },
];

const DEATH_TOTAL = 15;
const VICTORY_TOTAL = 5;
const CHALLENGE_TOTAL = 6;

const DEATH_SPECIFIC = {
  police: 'death-police',
  radiation: 'death-radiation',
  smoke: 'death-smoke',
  'timeout-einstein': 'death-einstein',
  alien: 'death-alien',
  frozen: 'death-frozen',
};

export function createAchievements(onSound = () => {}) {
  const byId = new Map(achievementCatalog.map(item => [item.id, item]));
  const state = {
    unlocked: {},
    deaths: [],
    victories: [],
    challenges: [],
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === 'object') {
      if (saved.unlocked && typeof saved.unlocked === 'object') state.unlocked = saved.unlocked;
      if (Array.isArray(saved.deaths)) state.deaths = saved.deaths;
      if (Array.isArray(saved.victories)) state.victories = saved.victories;
      if (Array.isArray(saved.challenges)) state.challenges = saved.challenges;
    }
  } catch {}

  const dialog = document.getElementById('achievements');
  const listEl = document.getElementById('achievements-list');
  const countEl = document.getElementById('achievements-count');
  const barEl = document.getElementById('achievements-bar');
  const resetBtn = document.getElementById('achievements-reset');
  const toastEl = document.getElementById('achievement-toast');
  const toastIcon = document.getElementById('toast-icon');
  const toastTitle = document.getElementById('toast-title');
  const toastDesc = document.getElementById('toast-desc');

  const queue = [];
  let showing = false;
  let hideTimer = null;

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  function nextToast() {
    if (showing || !queue.length || !toastEl) return;
    const item = queue.shift();
    showing = true;
    if (toastIcon) toastIcon.innerHTML = achievementIconSvg(item.icon);
    if (toastTitle) toastTitle.textContent = item.title;
    if (toastDesc) toastDesc.textContent = item.desc;
    toastEl.hidden = false;
    toastEl.classList.remove('is-visible');
    void toastEl.offsetWidth;
    toastEl.classList.add('is-visible');
    onSound('achievement');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
      setTimeout(() => {
        toastEl.hidden = true;
        showing = false;
        nextToast();
      }, 320);
    }, 3900);
  }

  function unlock(id) {
    const item = byId.get(id);
    if (!item || state.unlocked[id]) return false;
    state.unlocked[id] = Date.now();
    save();
    queue.push(item);
    nextToast();
    if (dialog?.open) render();
    return true;
  }

  function recordDeath(kind) {
    if (!kind) return;
    if (!state.deaths.includes(kind)) {
      state.deaths.push(kind);
      save();
    }
    unlock('first-death');
    if (DEATH_SPECIFIC[kind]) unlock(DEATH_SPECIFIC[kind]);
    if (kind === 'empty-bacteria' || kind === 'empty-meh') unlock('secret-empty');
    if (state.deaths.includes('timeout-einstein') && state.victories.includes('victory-einstein')) {
      unlock('secret-einstein-both');
    }
    if (state.deaths.length >= DEATH_TOTAL) unlock('all-deaths');
  }

  function recordVictory(kind) {
    if (!kind) return;
    if (!state.victories.includes(kind)) {
      state.victories.push(kind);
      save();
    }
    unlock('first-victory');
    if (state.deaths.includes('timeout-einstein') && state.victories.includes('victory-einstein')) {
      unlock('secret-einstein-both');
    }
    if (state.victories.length >= VICTORY_TOTAL) unlock('all-victories');
  }

  function recordChallengeWin(challengeId, difficulty) {
    if (challengeId && !state.challenges.includes(challengeId)) {
      state.challenges.push(challengeId);
      save();
    }
    unlock(`ch-${challengeId}`);
    if (difficulty === 'hard') unlock('hard-mode');
    if (state.challenges.length >= CHALLENGE_TOTAL) unlock('all-challenges');
  }

  function render() {
    if (!listEl) return;
    const total = achievementCatalog.length;
    const done = achievementCatalog.filter(item => Boolean(state.unlocked[item.id])).length;
    if (countEl) countEl.textContent = `${done} / ${total} desbloqueados`;
    if (barEl) barEl.style.width = `${Math.round((done / total) * 100)}%`;

    const groups = [...new Set(achievementCatalog.map(item => item.group))];
    listEl.innerHTML = groups.map(group => {
      const items = achievementCatalog.filter(item => item.group === group);
      const cards = items.map(item => {
        const isDone = Boolean(state.unlocked[item.id]);
        const hiddenInfo = item.secret && !isDone;
        const iconName = hiddenInfo ? 'question' : item.icon;
        const title = hiddenInfo ? '???' : item.title;
        const desc = hiddenInfo ? 'Logro secreto. Descúbrelo experimentando en el laboratorio.' : item.desc;
        let progress = '';
        if (!isDone) {
          if (item.id === 'all-deaths') progress = `<span class="ach-prog">${state.deaths.length}/${DEATH_TOTAL}</span>`;
          else if (item.id === 'all-victories') progress = `<span class="ach-prog">${state.victories.length}/${VICTORY_TOTAL}</span>`;
          else if (item.id === 'all-challenges') progress = `<span class="ach-prog">${state.challenges.length}/${CHALLENGE_TOTAL}</span>`;
        }
        return `<li class="ach-card${isDone ? ' is-unlocked' : ''}${hiddenInfo ? ' is-secret' : ''}">
          <span class="ach-icon">${achievementIconSvg(iconName)}</span>
          <div class="ach-body">
            <div class="ach-head"><strong>${title}</strong>${progress}${isDone ? '<span class="ach-check">Desbloqueado</span>' : ''}</div>
            <p>${desc}</p>
          </div>
        </li>`;
      }).join('');
      return `<section class="ach-group"><h3>${group}</h3><ul>${cards}</ul></section>`;
    }).join('');
  }

  resetBtn?.addEventListener('click', () => {
    state.unlocked = {};
    state.deaths = [];
    state.victories = [];
    state.challenges = [];
    save();
    render();
  });

  dialog?.addEventListener('toggle', render);
  render();

  return {
    unlock,
    recordDeath,
    recordVictory,
    recordChallengeWin,
    render,
  };
}
