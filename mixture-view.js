import { ambientTemperature, capacity } from './mixture-model.js';

const iconPaths = {
  total: '<path d="M8 2C8 2 3.5 7.2 3.5 10.3a4.5 4.5 0 0 0 9 0C12.5 7.2 8 2 8 2Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M6.2 10.6a2 2 0 0 0 2 1.8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
  temperature: '<path d="M9.5 9.2V3.5a1.5 1.5 0 0 0-3 0v5.7a3 3 0 1 0 3 0Z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="11.8" r="1.4" fill="currentColor"/><path d="M8 6.5v5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
  foam: '<circle cx="5.5" cy="10.2" r="2.7" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="10.6" cy="9.5" r="2.2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8.2" cy="5.4" r="1.8" fill="none" stroke="currentColor" stroke-width="1.4"/>',
  dye: '<path d="M8 2.2 3.8 8.4a4.2 4.2 0 1 0 8.4 0L8 2.2Z" fill="currentColor" opacity=".32"/><path d="M8 2.2 3.8 8.4a4.2 4.2 0 1 0 8.4 0L8 2.2Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
  water: '<path d="M8 2.2 4 8.5a4 4 0 1 0 8 0L8 2.2Z" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  red: '<path d="M8 2.2 3.8 8.4a4.2 4.2 0 1 0 8.4 0L8 2.2Z" fill="#e85d56" opacity=".55"/><path d="M8 2.2 3.8 8.4a4.2 4.2 0 1 0 8.4 0L8 2.2Z" fill="none" stroke="#e85d56" stroke-width="1.5"/>',
  blue: '<path d="M8 2.2 3.8 8.4a4.2 4.2 0 1 0 8.4 0L8 2.2Z" fill="#4c8fe6" opacity=".55"/><path d="M8 2.2 3.8 8.4a4.2 4.2 0 1 0 8.4 0L8 2.2Z" fill="none" stroke="#4c8fe6" stroke-width="1.5"/>',
  yellow: '<path d="M8 2.2 3.8 8.4a4.2 4.2 0 1 0 8.4 0L8 2.2Z" fill="#f2d352" opacity=".55"/><path d="M8 2.2 3.8 8.4a4.2 4.2 0 1 0 8.4 0L8 2.2Z" fill="none" stroke="#f2d352" stroke-width="1.5"/>',
  evap: '<path d="M5 13c0-2 1.6-2 1.6-4S5 7 5 5M8.5 13c0-2 1.6-2 1.6-4s-1.6-2-1.6-4M12 13c0-2 1.6-2 1.6-4S12 7 12 5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
  clock: '<circle cx="8" cy="8.5" r="5.3" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 5.5v3.2l2.1 1.4M6 2h4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
  glycerin: '<polygon points="8,2 13,5 13,11 8,14 3,11 3,5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
  reagent: '<path d="M6.2 2.5h3.6M6.8 2.5v3.4L3.5 12a1.4 1.4 0 0 0 1.2 2h6.6a1.4 1.4 0 0 0 1.2-2L9.2 5.9V2.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
  flame: '<path d="M8.5 2.2c.2 2.2-2.2 3.2-2.2 5.4a2.7 2.7 0 0 0 5.4 0c0-1.6-1-2.8-1.6-3.4.1 1-.5 1.7-1.1 1.7-.7 0-.9-1.5-.5-3.7Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M5 13.5h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  cool: '<path d="M8 2v12M2.8 5l10.4 6M13.2 5 2.8 11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
  stir: '<path d="M11.5 3.5 6.8 12.5M4 11.5c1.5 1.4 6.5 1.4 8 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  drain: '<path d="M3 5h6a2 2 0 0 1 2 2v5m0 0-2.5-2.5M11 12l2.5-2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  spill: '<path d="M8 2.5 2.4 13h11.2L8 2.5Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 6.5v3.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="11.3" r=".8" fill="currentColor"/>',
  energy: '<path d="M9 2 4 9h4l-1 5 5-7H8l1-5Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
  capacity: '<rect x="2.5" y="4" width="11" height="8.5" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.5 8.5h5M8 6.2v4.6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
  decay: '<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 5v3.2l2.2 1.3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
  inflow: '<path d="M8 2.5v8.5m0 0-3-3m3 3 3-3M3.5 13.2h9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  up: '<path d="M8 12.5V3.5m0 0-3.2 3.2M8 3.5l3.2 3.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  down: '<path d="M8 3.5v9m0 0-3.2-3.2M8 12.5l3.2-3.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  check: '<path d="M3.2 8.5 6.5 11.8 12.8 4.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
  shield: '<path d="M8 2.2 3.2 4.3v3.5c0 3 2 5 4.8 6 2.8-1 4.8-3 4.8-6V4.3L8 2.2Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
  trophy: '<path d="M5 3h6v3.5a3 3 0 0 1-6 0V3ZM5 4.2H3a1.5 1.5 0 0 0 1.5 2.5H5m6-2.5h2a1.5 1.5 0 0 1-1.5 2.5H11M8 9.5V13m-2.5 0h5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
  wind: '<path d="M2 6h7.5a2 2 0 1 0-2-2M2 9.5h10a2 2 0 1 1-2 2M2 13h5.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  letter: '<rect x="2.5" y="3.5" width="11" height="9" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M3 4.5 8 8.5l5-4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
  download: '<path d="M8 2.5v8m0 0-3-3m3 3 3-3M3 13h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
};

export function iconSvg(name, cls = 'ui-icon') {
  const body = iconPaths[name] ?? '';
  return `<svg class="${cls}" viewBox="0 0 16 16" aria-hidden="true">${body}</svg>`;
}

const series = [
  { key: 'total', label: 'Volumen', icon: 'total', unit: 'mL', color: '#80d8eb' },
  { key: 'temperature', label: 'Temperatura', icon: 'temperature', unit: '°C', color: '#ffb969' },
  { key: 'foam', label: 'Espuma', icon: 'foam', unit: 'mL', color: '#c9e89b' },
];
const eventColors = { flow: '#80d8eb', burner: '#ffb969', stir: '#c9e89b', drain: '#6fb5ff', window: '#8be8e5', evap: '#d5e6e0', spill: '#ff6e6e' };
const number = new Intl.NumberFormat('es', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat('es', { maximumFractionDigits: 0 });
const rate = new Intl.NumberFormat('es', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const signed = (value, unit) => `${value > 0 ? '+' : ''}${rate.format(value || 0)} ${unit}`;
const cssColor = value => `#${value.toString(16).padStart(6, '0')}`;

const equations = {
  total: 'dV<sub>i</sub>/dt = q<sub>i</sub> − x<sub>i</sub>(q<sub>v</sub> + q<sub>d</sub>) − δ<sub>i,a</sub>q<sub>e</sub><br>dV/dt = Σ q<sub>i</sub> − q<sub>v</sub> − q<sub>d</sub> − q<sub>e</sub>',
  temperature: 'C(V) = 20 + 4V &nbsp;·&nbsp; T = T<sub>a</sub> + E/C(V)<br>dE/dt = 320u<sub>f</sub> + 80q<sub>r</sub> − (5 + 9u<sub>w</sub>)(T − T<sub>a</sub>) − 12q<sub>e</sub> − 4(T − T<sub>a</sub>)(q<sub>v</sub> + q<sub>d</sub> + q<sub>e</sub>)<br>dT/dt = [dE/dt − 4(T − T<sub>a</sub>)·dV/dt] / C(V)',
  foam: 'dF/dt = 1,25q<sub>r</sub> − F/(8 + 16x<sub>g</sub>) − u<sub>a</sub>F/4 − u<sub>w</sub>F/12',
};

const hints = {
  total: `${iconSvg('inflow')} Frascos suben V · ${iconSvg('drain')} Drenaje y ${iconSvg('evap')} vapor (>38 °C) bajan V`,
  temperature: `${iconSvg('flame')} Mechero y ${iconSvg('reagent')} Reactivo suben T · ${iconSvg('wind')} Ventana y ${iconSvg('evap')} evaporación enfrían`,
  foam: `${iconSvg('reagent')} Reactivo sube F · ${iconSvg('glycerin')} Glicerina la sostiene · ${iconSvg('stir')} Varilla y ${iconSvg('wind')} ventana la bajan`,
};

export function liquidColor(stateOrDye) {
  if (stateOrDye && typeof stateOrDye === 'object' && Array.isArray(stateOrDye.colorRgb)) {
    return stateOrDye.colorRgb;
  }
  const fraction = Math.min(1, (Number(stateOrDye) || 0) / 16);
  return [100 + fraction * 64, 195 - fraction * 86, 210 + fraction * 21].map(Math.round);
}

function createRow(list, label, color, iconName = null) {
  const term = document.createElement('dt');
  if (color) {
    const dot = document.createElement('span');
    dot.className = 'mix-dot';
    dot.style.background = color;
    dot.setAttribute('aria-hidden', 'true');
    term.append(dot);
  } else if (iconName) {
    term.innerHTML = `${iconSvg(iconName, 'term-icon')}<span></span>`;
    term.lastChild.textContent = label;
    const value = document.createElement('dd');
    list.append(term, value);
    return value;
  }
  term.append(label);
  const value = document.createElement('dd');
  list.append(term, value);
  return value;
}

function evaluateTarget(value, target, unit) {
  if (!target) return null;
  const min = target.min ?? -Infinity;
  const max = target.max ?? Infinity;
  if (value < min) {
    return {
      status: 'low',
      icon: 'up',
      short: `${whole.format(min)}${Number.isFinite(max) ? `–${whole.format(max)}` : '+'} ${unit}`,
      detail: `Sube +${number.format(min - value)} ${unit}`,
    };
  }
  if (value > max) {
    return {
      status: 'high',
      icon: 'down',
      short: `${Number.isFinite(min) ? `${whole.format(min)}–` : '≤'}${whole.format(max)} ${unit}`,
      detail: `Baja −${number.format(value - max)} ${unit}`,
    };
  }
  return {
    status: 'ok',
    icon: 'check',
    short: 'En meta',
    detail: 'En rango objetivo',
  };
}

function drawPlot(canvas, definition, samples, events, from, to, target, state) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (width < 70 || height < 45) return;
  const scale = Math.min(2, window.devicePixelRatio || 1);
  const pixelsWide = Math.round(width * scale);
  const pixelsHigh = Math.round(height * scale);
  if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
    canvas.width = pixelsWide;
    canvas.height = pixelsHigh;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const { key, color } = definition;
  const minimum = key === 'temperature' ? ambientTemperature : 0;
  let maximum = key === 'total' ? capacity : key === 'temperature' ? 45 : 25;
  if (key !== 'total') {
    for (const sample of samples) maximum = Math.max(maximum, Math.ceil(sample[key] / 10) * 10);
    if (target) {
      const bound = target.max ?? target.min ?? 0;
      maximum = Math.max(maximum, Math.ceil((bound * 1.25) / 10) * 10);
    }
  }
  const left = 34;
  const right = width - 8;
  const top = 12;
  const bottom = height - 18;
  const x = time => left + (time - from) / (to - from) * (right - left);
  const y = value => bottom - (value - minimum) / (maximum - minimum) * (bottom - top);

  ctx.font = '10px system-ui';
  ctx.fillStyle = '#9bb8ac';
  ctx.strokeStyle = '#2d4e46';
  ctx.lineWidth = 1;
  const mid = Math.round((minimum + maximum) / 2);
  for (const [value, pos, dashed] of [[maximum, top, false], [mid, y(mid), true], [minimum, bottom, false]]) {
    ctx.fillText(String(value), 2, pos + 3);
    ctx.save();
    if (dashed) {
      ctx.strokeStyle = '#233f39';
      ctx.setLineDash([2, 4]);
    }
    ctx.beginPath();
    ctx.moveTo(left, pos);
    ctx.lineTo(right, pos);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillText(`${Math.ceil(from)} s`, left, height - 3);
  const end = `${Math.floor(to)} s`;
  ctx.fillText(end, right - ctx.measureText(end).width, height - 3);

  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top - 2, right - left, bottom - top + 4);
  ctx.clip();

  // Target zone band & crisp dashed lines
  if (target) {
    const currentValue = state[key];
    const inRange = currentValue >= (target.min ?? -Infinity) && currentValue <= (target.max ?? Infinity);
    const yMin = y(Math.max(minimum, target.min ?? minimum));
    const yMax = y(Math.min(maximum, target.max ?? maximum));
    const bandTop = Math.min(yMin, yMax);
    const bandHeight = Math.max(2, Math.abs(yMin - yMax));
    ctx.fillStyle = inRange ? 'rgba(98, 214, 142, 0.14)' : 'rgba(255, 206, 110, 0.13)';
    ctx.fillRect(left, bandTop, right - left, bandHeight);

    const lineColor = inRange ? '#68dc93' : '#f7c96b';
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([5, 3]);
    for (const bound of [target.min, target.max]) {
      if (bound == null || bound <= minimum || bound >= maximum) continue;
      const py = y(bound);
      ctx.beginPath();
      ctx.moveTo(left, py);
      ctx.lineTo(right, py);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Non-overlapping pill tag positioned outside the dashed lines
    const tag = target.min != null && target.max != null
      ? `META ${whole.format(target.min)}–${whole.format(target.max)}`
      : target.max != null ? `META ≤${whole.format(target.max)}` : `META ≥${whole.format(target.min)}`;
    ctx.font = '700 9px system-ui';
    const tagW = ctx.measureText(tag).width + 10;
    const tagH = 13;
    const tagX = right - tagW - 3;
    let tagY = bandTop - tagH - 3;
    if (tagY < top) tagY = bandTop + bandHeight + 3;
    if (tagY + tagH > bottom) tagY = Math.max(top + 1, bandTop + (bandHeight - tagH) / 2);
    ctx.fillStyle = '#0b1f1de8';
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(tagX, tagY, tagW, tagH, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = lineColor;
    ctx.fillText(tag, tagX + 5, tagY + 9.5);
  }

  // Overflow rim warning line
  if (key === 'total' && (state.spilling || state.spilled > 0.1 || state.total >= capacity * 0.9)) {
    ctx.strokeStyle = state.spilling ? '#ff6e6e' : 'rgba(255, 110, 110, 0.55)';
    ctx.lineWidth = state.spilling ? 1.8 : 1;
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    ctx.moveTo(left, top + 0.5);
    ctx.lineTo(right, top + 0.5);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Input event vertical markers
  ctx.setLineDash([2, 3]);
  const occupied = new Set();
  for (const event of events) {
    if (event.time < from) continue;
    const column = Math.round(x(event.time) / 3);
    const mark = `${column}-${event.kind}`;
    if (occupied.has(mark)) continue;
    occupied.add(mark);
    ctx.strokeStyle = eventColors[event.kind] ?? '#80d8eb';
    ctx.globalAlpha = event.active ? .65 : .34;
    ctx.beginPath();
    ctx.moveTo(x(event.time), top);
    ctx.lineTo(x(event.time), bottom);
    ctx.stroke();
  }

  // Main series line
  ctx.globalAlpha = 1;
  ctx.setLineDash([]);
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [index, sample] of samples.entries()) {
    if (index === 0) ctx.moveTo(x(sample.time), y(sample[key]));
    else ctx.lineTo(x(sample.time), y(sample[key]));
  }
  ctx.stroke();
  const current = samples.at(-1);
  ctx.beginPath();
  ctx.arc(x(current.time), y(current[key]), 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createMixtureView(model, ingredients) {
  const get = id => document.getElementById(id);
  const plots = get('simulation-plots');
  const variable = get('simulation-variable');
  const variableTarget = get('simulation-variable-target');
  const formula = get('simulation-formula');
  const hint = get('simulation-hint');
  const terms = get('simulation-terms');
  const time = get('simulation-time');
  const eventLog = get('simulation-events');
  const details = get('lab-details');
  const flask = get('mix-flask');
  const heating = get('mix-heating');
  const stirring = get('mix-stirring');

  const mixtureRows = ingredients.map(ingredient => {
    const color = cssColor(ingredient.color);
    const value = createRow(get('lab-amounts'), ingredient.name, color);
    const segment = document.createElement('span');
    segment.style.background = color;
    get('mix-composition').append(segment);
    return { value, segment };
  });
  const volume = createRow(get('mix-outputs'), 'Volumen total', null, 'total');
  const colorRow = createRow(get('mix-outputs'), 'Color actual', null, 'dye');
  const evapRow = createRow(get('mix-outputs'), 'Evaporado', null, 'evap');
  const spilledRow = createRow(get('mix-outputs'), 'Derramado', null, 'spill');
  const temperature = createRow(get('mix-outputs'), 'Temperatura', null, 'temperature');
  const foam = createRow(get('mix-outputs'), 'Espuma', null, 'foam');

  let selected = 'temperature';
  let drawnRevision = -1;
  let lastEvent = null;
  let termValues = [];
  let activeTargets = null;

  const charts = series.map(definition => {
    const card = document.createElement('div');
    card.className = 'simulation-plot';
    card.style.setProperty('--series-color', definition.color);
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-controls', 'simulation-equation');
    const title = document.createElement('span');
    title.className = 'plot-title';
    title.innerHTML = `${iconSvg(definition.icon, 'series-icon')}<span>${definition.label}</span>`;
    const meta = document.createElement('span');
    meta.className = 'plot-meta';
    const badge = document.createElement('span');
    badge.className = 'plot-badge';
    badge.hidden = true;
    const value = document.createElement('strong');
    meta.append(badge, value);
    button.append(title, meta);
    const canvas = document.createElement('canvas');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `${definition.label} en ${definition.unit} frente al tiempo en segundos`);
    card.append(button, canvas);
    plots.append(card);
    button.addEventListener('click', () => select(definition.key));
    return { definition, card, button, badge, value, canvas };
  });

  function updateEquationBadge(state) {
    if (!variableTarget) return;
    const def = series.find(item => item.key === selected);
    const info = evaluateTarget(state[selected], activeTargets?.[selected], def.unit);
    if (!info) {
      variableTarget.hidden = true;
      return;
    }
    variableTarget.hidden = false;
    variableTarget.innerHTML = `${iconSvg(info.icon, 'badge-icon')}<span>${info.detail}</span>`;
    variableTarget.dataset.status = info.status;
  }

  function select(key) {
    selected = key;
    const def = series.find(definition => definition.key === key);
    for (const { definition, button } of charts) button.setAttribute('aria-pressed', String(definition.key === key));
    variable.innerHTML = `${iconSvg(def.icon, 'series-icon')}<span>${def.label}</span>`;
    formula.innerHTML = equations[key];
    if (hint) hint.innerHTML = hints[key];
    terms.replaceChildren();
    const spec = key === 'total'
      ? [
          ...ingredients.map(item => [item.name, item.id]),
          ['Caudal entrada (Σ qᵢ)', 'inflow'],
          ['Válvula drenaje (qᵥ)', 'drain'],
          ['Evaporación (qₑ)', 'evap'],
          ['Derrame (q_d)', 'spill'],
          ['Derramado en mesa (V_d)', 'spill'],
        ]
      : key === 'temperature'
        ? [
            ['Capacidad térmica', 'capacity'],
            ['Energía sensible', 'energy'],
            ['Fogón', 'flame'],
            ['Reactivo', 'reagent'],
            ['Pérdida al ambiente', 'cool'],
            ['Viento ventana (u_w)', 'wind'],
            ['Calor latente vapor (qₑ)', 'evap'],
            ['Dilución', 'water'],
            ['Cambio de temperatura', 'temperature'],
          ]
        : [
            ['Glicerina en mezcla', 'glycerin'],
            ['Generación por reactivo', 'reagent'],
            ['Decaimiento natural', 'decay'],
            ['Pérdida por agitación', 'stir'],
            ['Viento ventana (u_w)', 'wind'],
            ['Cambio de espuma', 'foam'],
          ];
    termValues = spec.map(([label, icon]) => createRow(terms, label, null, icon));
    updateTerms(model.state);
    updateEquationBadge(model.state);
  }

  function updateTerms(state) {
    let entries;
    if (selected === 'total') {
      entries = [
        ...state.flows.map(value => signed(value, 'mL/s')),
        signed(state.totalFlow, 'mL/s'),
        signed(-state.drainFlow, 'mL/s'),
        signed(-state.evapFlow, 'mL/s'),
        signed(-state.overflowFlow, 'mL/s'),
        `${number.format(state.spilled)} mL`,
      ];
    } else if (selected === 'temperature') {
      const { heater, reagent, cooling, windCooling, evapHeat, dilution } = state.heatTerms;
      entries = [
        `${number.format(state.thermalCapacity)} J/K`,
        `${number.format(state.energy)} J`,
        ...[heater, reagent, cooling, windCooling, evapHeat, dilution].map(value => signed(value / state.thermalCapacity, '°C/s')),
        signed(state.temperatureRate, '°C/s'),
      ];
    } else {
      const { production, naturalDecay, stirDecay, windFoamDecay } = state.foamTerms;
      entries = [
        state.total ? `${number.format(state.composition[4] * 100)} %` : '—',
        ...[production, naturalDecay, stirDecay, windFoamDecay, state.foamRate].map(value => signed(value, 'mL/s')),
      ];
    }
    for (const [index, value] of entries.entries()) termValues[index].textContent = value;
  }

  function updateEvents() {
    const recent = model.events.slice(-3);
    if ((recent.at(-1) ?? null) === lastEvent && eventLog.childNodes.length) return;
    lastEvent = recent.at(-1) ?? null;
    eventLog.replaceChildren();
    if (!recent.length) {
      eventLog.textContent = 'Los cambios de entrada aparecerán en la gráfica.';
      return;
    }
    for (const event of recent) {
      const label = document.createElement('span');
      label.style.setProperty('--event-color', eventColors[event.kind] ?? '#80d8eb');
      const action = event.kind === 'flow'
        ? `${ingredients[event.index].name} ${event.active ? 'entra' : 'se detiene'}`
        : event.kind === 'burner'
          ? `Fogón ${event.active ? 'encendido' : 'apagado'}`
          : event.kind === 'drain'
            ? `Drenaje ${event.active ? 'abierto' : 'cerrado'}`
            : event.kind === 'window'
              ? `Ventana ${event.active ? 'abierta' : 'cerrada'}`
              : event.kind === 'evap'
                ? `Vapor ${event.active ? 'iniciado' : 'detenido'}`
                : event.kind === 'spill'
                  ? `Derrame ${event.active ? 'activo' : 'detenido'}`
                  : `Agitación ${event.active ? 'iniciada' : 'detenida'}`;
      label.textContent = `${number.format(event.time)} s · ${action}`;
      eventLog.append(label);
    }
  }

  function updateDetails(state) {
    if (!details.open) return;
    for (const [index, { value, segment }] of mixtureRows.entries()) {
      const percentage = state.composition[index] * 100;
      value.textContent = `${number.format(state.volumes[index])} mL · ${state.total ? `${number.format(percentage)} %` : '—'}`;
      segment.style.flexBasis = `${percentage}%`;
    }
    volume.textContent = `${number.format(state.total)} mL / ${capacity} mL`;
    colorRow.textContent = `${state.colorLabel} (${number.format(state.dye)} %)`;
    evapRow.textContent = `${number.format(state.evaporated)} mL`;
    spilledRow.textContent = `${number.format(state.spilled)} mL`;
    temperature.textContent = `${number.format(state.temperature)} °C`;
    foam.textContent = `${number.format(state.foam)} mL`;
    const fill = state.total / capacity * 86;
    flask.style.setProperty('--fill', `${fill}%`);
    flask.style.setProperty('--liquid', `rgb(${liquidColor(state).join(',')})`);
    flask.style.setProperty('--foam', `${Math.min(100 - fill, state.foam * .55, 18)}%`);
    flask.classList.toggle('is-foamy', state.foam > .25);
    flask.classList.toggle('is-stirring', state.stirring && state.total > 0);
    heating.hidden = state.heatTerms.heater === 0;
    stirring.hidden = !state.stirring || state.total === 0;
  }

  function render(force = false) {
    if (!force && drawnRevision === model.revision) return;
    drawnRevision = model.revision;
    const state = model.state;
    const to = Math.max(10, state.time);
    const from = Math.max(0, to - 60);
    const samples = model.samples;
    const newest = samples.at(-1);
    const points = newest.time === state.time ? samples : [...samples, state];
    time.textContent = `${number.format(state.time)} s`;
    for (const { definition, badge, value, canvas } of charts) {
      value.textContent = `${number.format(state[definition.key])} ${definition.unit}`;
      const target = activeTargets?.[definition.key] ?? null;
      if (definition.key === 'total' && state.spilled > 0.1) {
        badge.hidden = false;
        badge.innerHTML = `${iconSvg('spill', 'badge-icon')}<span>−${number.format(state.spilled)} mL</span>`;
        badge.dataset.status = 'danger';
      } else {
        const info = evaluateTarget(state[definition.key], target, definition.unit);
        if (info) {
          badge.hidden = false;
          badge.innerHTML = `${iconSvg(info.icon, 'badge-icon')}<span>${info.short}</span>`;
          badge.dataset.status = info.status;
        } else {
          badge.hidden = true;
        }
      }
      drawPlot(canvas, definition, points, model.events, from, to, target, state);
    }
    updateEvents();
    updateTerms(state);
    updateEquationBadge(state);
    updateDetails(state);
  }

  select(selected);
  new ResizeObserver(() => render(true)).observe(plots);
  return {
    render,
    setTargets(targets) {
      activeTargets = targets;
      render(true);
    },
    updateDetails: () => updateDetails(model.state),
  };
}
