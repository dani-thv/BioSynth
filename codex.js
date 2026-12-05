const STORAGE_KEY = 'chemical-stats-v1';

const SUBSTANCES = [
  {
    id: 'water',
    name: 'Agua',
    color: '#6bb8c9',
    tag: 'Base · 26 mL/s',
    desc: 'Aumenta el volumen total y diluye la concentración de colorantes y reactivo. Si la temperatura supera 38 °C comienza a evaporarse absorbiendo calor latente (12 J/mL).',
    tip: 'Ideal para enfriar por dilución o bajar la concentración si te pasaste de reactivo.',
  },
  {
    id: 'red',
    name: 'Colorante Rojo',
    color: '#d9534f',
    tag: 'Primario RYB · 14 mL/s',
    desc: 'Pigmento primario cálido. Mezclado con Azul produce Violeta; con Amarillo produce Naranja.',
    tip: 'Más de 35 % de colorante total sin diluir intoxica al químico.',
  },
  {
    id: 'blue',
    name: 'Colorante Azul',
    color: '#4a83d4',
    tag: 'Primario RYB · 14 mL/s',
    desc: 'Pigmento primario frío. Mezclado con Rojo produce Violeta; con Amarillo produce Verde.',
    tip: 'Cuidado al mezclarlo con Amarillo y mucho reactivo: puede volverse radiactivo.',
  },
  {
    id: 'yellow',
    name: 'Colorante Amarillo',
    color: '#ecc44d',
    tag: 'Primario RYB · 14 mL/s',
    desc: 'Pigmento primario luminoso. Mezclado con Rojo forma Naranja; con Azul forma Verde.',
    tip: 'Un equilibrio de los tres primarios tiende a tonos oscuros.',
  },
  {
    id: 'glycerin',
    name: 'Glicerina',
    color: '#e5a44d',
    tag: 'Estabilizante · 12 mL/s',
    desc: 'Aumenta la viscosidad y hace que la espuma dure mucho más tiempo (τ = 8 + 16·x_g).',
    tip: 'Si supera el 42 % de la mezcla, el matraz se queda pegado a la cara del químico.',
  },
  {
    id: 'reagent',
    name: 'Reactivo ficticio',
    color: '#a9df74',
    tag: 'Exotérmico · 16 mL/s',
    desc: 'Libera calor al entrar (+80·q_r J/s) y genera espuma rápida (+1,25·q_r mL/s).',
    tip: '¡Inflamable! Si se derrama sobre la mesa con el mechero encendido, explota al instante.',
  },
];

const INSTRUMENTS = [
  {
    id: 'mixer',
    name: 'Matraz mezclador',
    varTag: 'V(t) ≤ 250 mL',
    desc: 'Recipiente principal de 250 mL. Si viertes por encima de su capacidad, el exceso se derrama sobre la mesa (q_d).',
    controls: 'Clic / pinza para ver composición exacta. Acerca frascos o varilla para actuar.',
  },
  {
    id: 'burner',
    name: 'Mechero',
    varTag: 'u_f ∈ {0, 1}',
    desc: 'Aporta +320 J/s de calor constante al matraz. Indispensable para encargos calientes o evaporar agua.',
    controls: 'Clic o pinza sobre el mechero para encender/apagar.',
  },
  {
    id: 'stirrer',
    name: 'Varilla agitadora',
    varTag: 'u_a ∈ {0, 1}',
    desc: 'Disipa espuma rápidamente (−u_a·F/4) al sumergirla y agitar dentro del matraz.',
    controls: 'Agárrala con clic o puño y mantenla sobre el mezclador.',
  },
  {
    id: 'cloth',
    name: 'Trapo de limpieza',
    varTag: 'q_limp = 55 mL/s',
    desc: 'Seca derrames en la mesa y borra marcas de quemadura. Evita explosiones si cayó reactivo.',
    controls: 'Agárralo y pásalo sobre el charco de la mesa.',
  },
  {
    id: 'drain',
    name: 'Válvula de drenaje',
    varTag: 'q_v = 42 mL/s',
    desc: 'Vacía mezcla por la tubería lateral manteniendo las proporciones actuales para ajustar el volumen.',
    controls: 'Clic o pinza en el botón Drenar para abrir/cerrar.',
  },
  {
    id: 'window',
    name: 'Ventana',
    varTag: 'u_w ∈ {0, 1}',
    desc: 'Deja entrar brisa fresca que acelera el enfriamiento (−9·u_w·(T−T_a)) y dispersa espuma (−u_w·F/12).',
    controls: 'Clic o pinza en Ventana. ¡No la dejes abierta demasiado con agua fría!',
  },
  {
    id: 'letter',
    name: 'Carta de retos',
    varTag: 'Encargos y tiempo',
    desc: 'Contiene los encargos del laboratorio y la dificultad (Fácil, Medio, Difícil).',
    controls: 'Acércala a los ojos para leerla, haz clic en «Leer carta» o quémala en el mechero para cancelar.',
  },
  {
    id: 'serve',
    name: 'Botón rojo (Listo)',
    varTag: 'Evaluación',
    desc: 'Detiene la simulación y hace que el químico pruebe la mezcla para evaluar el resultado.',
    controls: 'Clic o pinza sobre el botón rojo en la mesa.',
  },
];

function bottleSvg(color) {
  return `<svg class="codex-art" viewBox="0 0 48 48" aria-hidden="true">
    <rect x="19" y="5" width="10" height="5" rx="1.5" fill="#7a4c32" stroke="#182124" stroke-width="2.2"/>
    <path d="M20 10h8v7l8 8.5V41a2.5 2.5 0 0 1-2.5 2.5h-19A2.5 2.5 0 0 1 12 41V25.5L20 17v-7Z" fill="#c3ded4" stroke="#182124" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M14.2 27.5h19.6V40.5a1 1 0 0 1-1 1H15.2a1 1 0 0 1-1-1V27.5Z" fill="${color}"/>
    <rect x="17" y="31" width="14" height="6.5" rx="1.2" fill="#f3ebd3" stroke="#182124" stroke-width="1.4"/>
    <path d="M16.5 23.5 21 18.5" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".65"/>
  </svg>`;
}

function instrumentSvg(id) {
  const map = {
    mixer: `<path d="M19 7h10M21 7v10L10.5 36.5A3 3 0 0 0 13.1 41h21.8a3 3 0 0 0 2.6-4.5L27 17V7" fill="#c3ded4" stroke="#182124" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M14.2 31h19.6l3 6.2a1.4 1.4 0 0 1-1.2 2H12.4a1.4 1.4 0 0 1-1.2-2L14.2 31Z" fill="#5ec2d1"/>
      <ellipse cx="24" cy="31" rx="9.5" ry="2.4" fill="#eef5d9"/>
      <path d="M17 26.5 21.5 19" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>`,
    burner: `<path d="M11 41h26M15 41l4-10h10l4 10" fill="none" stroke="#182124" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="19" y="29" width="10" height="4.5" rx="1.5" fill="#466863" stroke="#182124" stroke-width="2"/>
      <path d="M24 8c5.5 6.5 8 11 8 15.2a8 8 0 0 1-16 0C16 19 18.5 14.5 24 8Z" fill="#ff8a3d" stroke="#182124" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M24 15.5c2.8 3.6 4 6 4 8.2a4 4 0 0 1-8 0c0-2.2 1.2-4.6 4-8.2Z" fill="#ffe478"/>`,
    stirrer: `<path d="M11 38 36 10" stroke="#182124" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M11 38 36 10" stroke="#d5ebe4" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M13 24c3-2 7-2 10 0M25 32c3-2 7-2 10 0" fill="none" stroke="#9ef5bc" stroke-width="2.2" stroke-linecap="round"/>`,
    cloth: `<path d="M10 17 34 14l5 18-24 4-5-19Z" fill="#ecd59a" stroke="#182124" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M14 25.5 34 23" stroke="#c99f54" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="37" cy="11" r="2.2" fill="#fff5d4"/><circle cx="11" cy="12" r="1.7" fill="#fff5d4"/>`,
    drain: `<path d="M8 18h18a8 8 0 0 1 8 8v15" fill="none" stroke="#182124" stroke-width="9" stroke-linecap="round"/>
      <path d="M8 18h18a8 8 0 0 1 8 8v15" fill="none" stroke="#5c827b" stroke-width="4.6" stroke-linecap="round"/>
      <circle cx="34" cy="25" r="7.5" fill="#ffb949" stroke="#182124" stroke-width="2.3"/>
      <path d="M28.5 25h11" stroke="#182124" stroke-width="2.4" stroke-linecap="round"/>`,
    window: `<rect x="9" y="8" width="30" height="32" rx="2.5" fill="#234559" stroke="#182124" stroke-width="2.4"/>
      <path d="M24 8v32M9 24h30" stroke="#7d5336" stroke-width="2.8"/>
      <path d="M31 13a4.5 4.5 0 1 0 3.5 6.4 3.6 3.6 0 1 1-3.5-6.4Z" fill="#ffe694"/>
      <path d="M12 31c5-2.5 9-2.5 14 0M14 36c4-2 8-2 12 0" fill="none" stroke="#b9f3ff" stroke-width="2" stroke-linecap="round"/>`,
    letter: `<path d="M12 9h22l3 29-24 2-1-31Z" fill="#ebd6a7" stroke="#182124" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M17 17h14M17 23h11M17 29h8" stroke="#6e5539" stroke-width="2.1" stroke-linecap="round"/>
      <circle cx="30" cy="32" r="4.6" fill="#c9423a" stroke="#182124" stroke-width="1.8"/>`,
    serve: `<path d="M8 38h32l-3-8H11l-3 8Z" fill="#3c5250" stroke="#182124" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M13 30h22l-2.2-10H15.2L13 30Z" fill="#d9443a" stroke="#182124" stroke-width="2.3" stroke-linejoin="round"/>
      <ellipse cx="24" cy="21" rx="7.5" ry="2.4" fill="#ff8a7d"/>`,
  };
  return `<svg class="codex-art" viewBox="0 0 48 48" aria-hidden="true">${map[id] ?? map.mixer}</svg>`;
}

function outcomeSvg(kind, known) {
  if (!known) {
    return `<svg class="codex-art" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="17" fill="#18312e" stroke="#456b61" stroke-width="2.2" stroke-dasharray="4 3"/>
      <path d="M19.5 18.5a4.8 4.8 0 1 1 7.2 4.1c-1.8 1-2.7 1.9-2.7 3.8v1" fill="none" stroke="#8fb5a7" stroke-width="3" stroke-linecap="round"/>
      <circle cx="24" cy="33.5" r="2" fill="#8fb5a7"/>
    </svg>`;
  }
  const map = {
    explode: `<path d="M24 5 29 16l12-3-6 10 9 7-12 2 2 11-10-7-10 7 2-11-12-2 9-7-6-10 12 3 5-11Z" fill="#ff8438" stroke="#182124" stroke-width="2.2" stroke-linejoin="round"/><circle cx="24" cy="24" r="6.5" fill="#ffe678"/>`,
    smoke: `<path d="M14 35h21a7.5 7.5 0 0 0 1.2-14.9A10.5 10.5 0 0 0 16 17.5 7.5 7.5 0 0 0 14 35Z" fill="#c7d6d2" stroke="#182124" stroke-width="2.3" stroke-linejoin="round"/><circle cx="19" cy="25" r="2" fill="#182124"/><circle cx="28" cy="25" r="2" fill="#182124"/>`,
    radiation: `<circle cx="24" cy="24" r="17" fill="#7cf266" stroke="#182124" stroke-width="2.3"/><circle cx="24" cy="24" r="3.4" fill="#182124"/><path d="M24 19 17.5 9.5a14 14 0 0 1 13 0L24 19ZM20 26.5 9.5 27.5a14 14 0 0 0 6.5 11L20 26.5ZM28 26.5l10.5 1a14 14 0 0 1-6.5 11L28 26.5Z" fill="#182124"/>`,
    police: `<path d="M12 35h24l-2-11H14l-2 11Z" fill="#324f6e" stroke="#182124" stroke-width="2.3" stroke-linejoin="round"/><path d="M15 24a9 9 0 0 1 9-9v9h-9Z" fill="#e84a43" stroke="#182124" stroke-width="2"/><path d="M24 15a9 9 0 0 1 9 9h-9v-9Z" fill="#4aa3ff" stroke="#182124" stroke-width="2"/><path d="M24 7v4M11 11l3 3M37 11l-3 3" stroke="#ffe478" stroke-width="2.4" stroke-linecap="round"/>`,
    frozen: `<rect x="10" y="10" width="28" height="28" rx="4" fill="#9ee5ff" stroke="#182124" stroke-width="2.3"/><path d="M24 14v20M15 19l18 10M33 19 15 29" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>`,
    'fire-breath': `<path d="M10 28c6-12 16-16 28-14-6 5-7 8-2 12-7 8-17 11-26 2Z" fill="#ff7333" stroke="#182124" stroke-width="2.3" stroke-linejoin="round"/><path d="M15 27c4-6 10-8 17-7-4 4-4 6-1 8-5 4-11 5-16-1Z" fill="#ffe478"/>`,
    'glue-stuck': `<path d="M17 10h14l2 14-9 15-9-15 2-14Z" fill="#f0b654" stroke="#182124" stroke-width="2.3" stroke-linejoin="round"/><circle cx="24" cy="39" r="3.5" fill="#f0b654" stroke="#182124" stroke-width="2"/>`,
    alien: `<path d="M16 22a8 8 0 0 1 16 0" fill="#9ef5bc" stroke="#182124" stroke-width="2.2"/><ellipse cx="24" cy="24" rx="16" ry="5.5" fill="#6f9c96" stroke="#182124" stroke-width="2.3"/><path d="M17 29 12 41h24l-5-12Z" fill="#9ef5bc" opacity=".55"/>`,
    flood: `<rect x="8" y="20" width="32" height="20" rx="4" fill="#4fa8d6" stroke="#182124" stroke-width="2.3"/><path d="M8 22c4-4 8-4 12 0s8 4 12 0 6-3 8 0" fill="none" stroke="#e4f9ff" stroke-width="2.5" stroke-linecap="round"/><path d="M31 11v12a3 3 0 0 1-3 3h-3" fill="none" stroke="#ffcf56" stroke-width="3" stroke-linecap="round"/>`,
    toxic: `<circle cx="24" cy="22" r="13" fill="#96e060" stroke="#182124" stroke-width="2.3"/><circle cx="19.5" cy="21" r="2.6" fill="#182124"/><circle cx="28.5" cy="21" r="2.6" fill="#182124"/><path d="M19 30v7h10v-7" fill="#96e060" stroke="#182124" stroke-width="2.2"/>`,
    'foam-blast': `<circle cx="16" cy="28" r="8" fill="#eef5d9" stroke="#182124" stroke-width="2.2"/><circle cx="31" cy="28" r="8" fill="#eef5d9" stroke="#182124" stroke-width="2.2"/><circle cx="24" cy="19" r="10" fill="#eef5d9" stroke="#182124" stroke-width="2.2"/><circle cx="24" cy="30" r="8" fill="#eef5d9"/>`,
    'empty-bacteria': `<circle cx="24" cy="24" r="12" fill="#82db5c" stroke="#182124" stroke-width="2.3"/><circle cx="20" cy="22" r="3" fill="#fff"/><circle cx="28" cy="22" r="3" fill="#fff"/><circle cx="20.5" cy="22" r="1.4" fill="#182124"/><circle cx="28.5" cy="22" r="1.4" fill="#182124"/><path d="M24 8v4M24 36v4M8 24h4M36 24h4" stroke="#82db5c" stroke-width="3" stroke-linecap="round"/>`,
    'empty-meh': `<circle cx="24" cy="24" r="15" fill="#f5bf87" stroke="#182124" stroke-width="2.3"/><path d="M16 20h6M26 20h6M18 30h12" stroke="#182124" stroke-width="2.5" stroke-linecap="round"/>`,
    'timeout-einstein': `<ellipse cx="24" cy="24" rx="13" ry="17" fill="#3ec8ff" stroke="#182124" stroke-width="2.3"/><ellipse cx="24" cy="24" rx="7" ry="11" fill="#15476e" stroke="#b6f3ff" stroke-width="1.8"/><circle cx="24" cy="24" r="5" fill="#f5d2b3"/><path d="M17 20c1-5 13-5 14 0" fill="#f3f5f8" stroke="#182124" stroke-width="1.6"/>`,
    'timeout-watch': `<circle cx="24" cy="26" r="13" fill="#fff3cf" stroke="#182124" stroke-width="2.4"/><rect x="20" y="8" width="8" height="5" rx="1.5" fill="#d8ac4d" stroke="#182124" stroke-width="2"/><path d="M24 26v-7M24 26l6 2" stroke="#d9443a" stroke-width="2.4" stroke-linecap="round"/>`,
    'victory-shades': `<rect x="8" y="19" width="32" height="10" rx="2" fill="#182124"/><rect x="12" y="21" width="9" height="6" fill="#2c3e45"/><rect x="27" y="21" width="9" height="6" fill="#2c3e45"/><path d="M13 22h3v2h-3ZM28 22h3v2h-3Z" fill="#fff"/><circle cx="13" cy="11" r="2.2" fill="#ff7096"/><circle cx="35" cy="12" r="2.2" fill="#ffe478"/><circle cx="24" cy="37" r="2.2" fill="#63e6be"/>`,
    'victory-einstein': `<ellipse cx="24" cy="24" rx="14" ry="17" fill="#ffe066" stroke="#182124" stroke-width="2.3"/><path d="m24 12 3.2 6.8 7.4 1-5.4 5.2 1.3 7.3L24 28.8l-6.5 3.5 1.3-7.3-5.4-5.2 7.4-1L24 12Z" fill="#fff7d6" stroke="#182124" stroke-width="1.8" stroke-linejoin="round"/>`,
    'victory-money': `<rect x="8" y="14" width="32" height="20" rx="3" fill="#59b86b" stroke="#182124" stroke-width="2.3"/><circle cx="24" cy="24" r="6" fill="#b7f0b8" stroke="#182124" stroke-width="1.8"/><circle cx="37" cy="35" r="5" fill="#ffd452" stroke="#182124" stroke-width="2"/>`,
    'victory-nobel': `<path d="M15 8h18l-4.5 11h-9L15 8Z" fill="#3a7bd5" stroke="#182124" stroke-width="2.2" stroke-linejoin="round"/><circle cx="24" cy="30" r="10.5" fill="#ffd452" stroke="#182124" stroke-width="2.3"/><circle cx="24" cy="30" r="5.5" fill="#ffeaa0"/>`,
    victory: `<path d="M14 11h20l-4 15H18l-4-15Z" fill="#c8e8dc" stroke="#182124" stroke-width="2.3" stroke-linejoin="round"/><path d="M16.5 18h15l-2 7h-11l-2-7Z" fill="#63d1c2"/><path d="M24 26v11M17 37h14" stroke="#182124" stroke-width="2.6" stroke-linecap="round"/>`,
  };
  return `<svg class="codex-art" viewBox="0 0 48 48" aria-hidden="true">${map[kind] ?? map.victory}</svg>`;
}

const DEATH_ENTRIES = [
  { kind: 'explode', name: 'Explosión térmica / ignición', hint: 'Demasiado calor o reactivo derramado junto al fuego.', how: 'Superar 46 °C o derramar reactivo inflamable con el mechero encendido.' },
  { kind: 'smoke', name: 'Asfixia por vapor y humo', hint: 'Deja hervir el agua sin piedad.', how: 'Evaporar más de 22–28 mL de agua sobre 38 °C.' },
  { kind: 'radiation', name: 'Radiación verde mutante', hint: 'Un color secundario muy brillante y reactivo.', how: 'Mezcla color Verde (azul + amarillo) con más de 22 % de reactivo.' },
  { kind: 'police', name: 'Redada policial', hint: 'Una fórmula oscura o violeta demasiado sospechosa.', how: 'Color violeta u oscuro (>24 % colorante) + reactivo + glicerina.' },
  { kind: 'frozen', name: 'Congelado por la ventana', hint: 'Deja entrar demasiado aire frío.', how: 'Ventana abierta ≥ 10 s y servir agua muy fría (≤ 21,8 °C).' },
  { kind: 'fire-breath', name: 'Aliento de dragón', hint: 'Al borde de la explosión, pero aún bebible... casi.', how: 'Servir una mezcla hirviendo entre 42 °C y 46 °C.' },
  { kind: 'glue-stuck', name: 'Pegado por glicerina', hint: 'Demasiado espeso y pegajoso.', how: 'Superar el 42 % de glicerina en la mezcla.' },
  { kind: 'alien', name: 'Abducción alienígena', hint: 'Espuma media, colorante y buena dosis de reactivo.', how: 'Combinar >20 % reactivo + espuma 18–46 mL + colorante ≥ 10 %.' },
  { kind: 'flood', name: 'Inundación total', hint: '¿Quién necesita un matraz cuando tienes toda la mesa?', how: 'Derramar más de 85 mL en la mesa antes de evaluar.' },
  { kind: 'toxic', name: 'Intoxicación química', hint: 'Demasiado concentrado sin agua.', how: 'Superar 32 % de reactivo o 35 % de colorante.' },
  { kind: 'foam-blast', name: 'Erupción de espuma', hint: 'Olvidaste usar la varilla o la ventana.', how: 'Evaluar con más de 48 mL de espuma.' },
  { kind: 'empty-bacteria', name: 'Bacteria en el ojo', hint: 'Curiosidad excesiva con un matraz vacío.', how: 'Pulsar «Listo» sin nada dentro del matraz.' },
  { kind: 'empty-meh', name: 'Cara de «meh»', hint: 'Nada que beber, nada que celebrar.', how: 'Pulsar «Listo» con el matraz vacío (alterna con la bacteria).' },
  { kind: 'timeout-einstein', name: 'Einstein rompe-tiempo', hint: 'Alguien famoso vigila el reloj.', how: 'Dejar que se agote el tiempo en un encargo.' },
  { kind: 'timeout-watch', name: 'Reloj decepcionado', hint: 'El cliente no espera para siempre.', how: 'Agotar el tiempo en un encargo (alterna con Einstein).' },
];

const VICTORY_ENTRIES = [
  { kind: 'victory-shades', name: 'Lentes oscuros y confeti', hint: 'Supera un encargo con estilo.', how: 'Completar un encargo del laboratorio.' },
  { kind: 'victory-einstein', name: 'Einstein te felicita', hint: 'Rompe el récord de velocidad.', how: 'Superar un encargo sobrando más del 45 % del tiempo.' },
  { kind: 'victory-money', name: 'Lluvia de dinero', hint: 'Una fórmula digna de patente.', how: 'Superar encargos con mezcla impecable.' },
  { kind: 'victory-nobel', name: 'Premio Nobel de Química', hint: 'El máximo honor científico.', how: 'Completar encargos avanzados o los 6 encargos.' },
  { kind: 'victory', name: 'Brindis clásico', hint: 'Un experimento tranquilo en modo libre.', how: 'Servir una mezcla limpia y estable en modo libre.' },
];

const numFmt = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });
const intFmt = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 });

function formatDuration(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${String(rem).padStart(2, '0')}s`;
  return `${rem} s`;
}

export function createCodex(onReplay = () => {}) {
  const emptyState = () => ({
    evaluations: 0,
    victories: 0,
    deaths: 0,
    challengesWon: 0,
    bestScore: 0,
    playTime: 0,
    totalPouredMl: 0,
    totalEvaporatedMl: 0,
    totalSpilledMl: 0,
    spillsCleaned: 0,
    maxTemp: 20,
    maxFoam: 0,
    lettersBurned: 0,
    windowOpened: 0,
    drainsUsed: 0,
    deathCounts: {},
    victoryCounts: {},
  });

  const stats = emptyState();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === 'object') Object.assign(stats, saved);
  } catch {}

  // Seed discovered deaths/victories if player already unlocked some in achievements
  try {
    const ach = JSON.parse(localStorage.getItem('chemical-achievements-v1'));
    if (ach) {
      for (const k of ach.deaths ?? []) stats.deathCounts[k] ??= 1;
      for (const k of ach.victories ?? []) stats.victoryCounts[k] ??= 1;
    }
  } catch {}

  let saveTimer = null;
  function save(immediate = false) {
    if (immediate) {
      clearTimeout(saveTimer);
      saveTimer = null;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stats)); } catch {}
      return;
    }
    if (saveTimer) return;
    saveTimer = setTimeout(() => {
      saveTimer = null;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stats)); } catch {}
    }, 1500);
  }

  const statsDialog = document.getElementById('stats');
  const statsGrid = document.getElementById('stats-grid');
  const statsReset = document.getElementById('stats-reset');
  const codexDialog = document.getElementById('codex');
  const codexBody = document.getElementById('codex-body');
  const codexTabs = [...document.querySelectorAll('[data-codex-tab]')];
  let activeTab = 'substances';

  function renderStats() {
    if (!statsGrid) return;
    let topDeath = 'Ninguna aún';
    let topDeathCount = 0;
    for (const [kind, count] of Object.entries(stats.deathCounts)) {
      if (count > topDeathCount) {
        topDeathCount = count;
        const found = DEATH_ENTRIES.find(d => d.kind === kind);
        topDeath = found ? `${found.name} (×${count})` : `${kind} (×${count})`;
      }
    }
    const discoveredDeaths = DEATH_ENTRIES.filter(d => (stats.deathCounts[d.kind] ?? 0) > 0).length;
    const discoveredVictories = VICTORY_ENTRIES.filter(v => (stats.victoryCounts[v.kind] ?? 0) > 0).length;

    const cards = [
      { label: 'Tiempo en laboratorio', value: formatDuration(stats.playTime) },
      { label: 'Evaluaciones («Listo»)', value: intFmt.format(stats.evaluations) },
      { label: 'Victorias totales', value: intFmt.format(stats.victories), accent: 'good' },
      { label: 'Accidentes totales', value: intFmt.format(stats.deaths), accent: 'warn' },
      { label: 'Encargos completados', value: intFmt.format(stats.challengesWon) },
      { label: 'Mejor puntuación', value: `${intFmt.format(stats.bestScore)} pts`, accent: 'gold' },
      { label: 'Muertes descubiertas', value: `${discoveredDeaths} / ${DEATH_ENTRIES.length}` },
      { label: 'Victorias descubiertas', value: `${discoveredVictories} / ${VICTORY_ENTRIES.length}` },
      { label: 'Líquido vertido total', value: `${numFmt.format(stats.totalPouredMl)} mL` },
      { label: 'Agua evaporada total', value: `${numFmt.format(stats.totalEvaporatedMl)} mL` },
      { label: 'Líquido derramado', value: `${numFmt.format(stats.totalSpilledMl)} mL` },
      { label: 'Derrames limpiados', value: intFmt.format(stats.spillsCleaned) },
      { label: 'Temperatura máxima', value: `${numFmt.format(stats.maxTemp)} °C` },
      { label: 'Espuma máxima', value: `${numFmt.format(stats.maxFoam)} mL` },
      { label: 'Cartas quemadas', value: intFmt.format(stats.lettersBurned) },
      { label: 'Ventana / Drenaje', value: `${intFmt.format(stats.windowOpened)} / ${intFmt.format(stats.drainsUsed)}` },
      { label: 'Accidente más frecuente', value: topDeath, wide: true },
    ];

    statsGrid.innerHTML = cards.map(c => `
      <div class="stat-card${c.wide ? ' is-wide' : ''}${c.accent ? ` is-${c.accent}` : ''}">
        <span class="stat-label">${c.label}</span>
        <strong class="stat-value">${c.value}</strong>
      </div>
    `).join('');
  }

  function renderCodex() {
    if (!codexBody) return;
    for (const btn of codexTabs) {
      btn.setAttribute('aria-pressed', String(btn.dataset.codexTab === activeTab));
    }

    if (activeTab === 'substances') {
      codexBody.innerHTML = `<ul class="codex-grid">${SUBSTANCES.map(s => `
        <li class="codex-card">
          <div class="codex-art-box">${bottleSvg(s.color)}</div>
          <div class="codex-content">
            <div class="codex-head">
              <strong>${s.name}</strong>
              <span class="codex-tag">${s.tag}</span>
            </div>
            <p>${s.desc}</p>
            <p class="codex-tip"><strong>Nota:</strong> ${s.tip}</p>
          </div>
        </li>
      `).join('')}</ul>`;
    } else if (activeTab === 'instruments') {
      codexBody.innerHTML = `<ul class="codex-grid">${INSTRUMENTS.map(i => `
        <li class="codex-card">
          <div class="codex-art-box">${instrumentSvg(i.id)}</div>
          <div class="codex-content">
            <div class="codex-head">
              <strong>${i.name}</strong>
              <span class="codex-tag">${i.varTag}</span>
            </div>
            <p>${i.desc}</p>
            <p class="codex-tip"><strong>Uso:</strong> ${i.controls}</p>
          </div>
        </li>
      `).join('')}</ul>`;
    } else if (activeTab === 'deaths') {
      const done = DEATH_ENTRIES.filter(d => (stats.deathCounts[d.kind] ?? 0) > 0).length;
      codexBody.innerHTML = `
        <p class="codex-sub">Accidentes descubiertos: <strong>${done} / ${DEATH_ENTRIES.length}</strong></p>
        <ul class="codex-grid">${DEATH_ENTRIES.map(d => {
          const count = stats.deathCounts[d.kind] ?? 0;
          const known = count > 0;
          return `<li class="codex-card${known ? ' is-known' : ' is-locked'}">
            <div class="codex-art-box">${outcomeSvg(d.kind, known)}</div>
            <div class="codex-content">
              <div class="codex-head">
                <strong>${known ? d.name : '???'}</strong>
                <span class="codex-tag">${known ? `×${count}` : 'Sin descubrir'}</span>
              </div>
              <p>${known ? d.how : `Pista: ${d.hint}`}</p>
              ${known ? `<button type="button" class="codex-replay" data-replay="${d.kind}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 3.2 12.8 8l-8.3 4.8V3.2Z" fill="currentColor"/></svg>Reproducir</button>` : ''}
            </div>
          </li>`;
        }).join('')}</ul>`;
    } else if (activeTab === 'victories') {
      const done = VICTORY_ENTRIES.filter(v => (stats.victoryCounts[v.kind] ?? 0) > 0).length;
      codexBody.innerHTML = `
        <p class="codex-sub">Victorias descubiertas: <strong>${done} / ${VICTORY_ENTRIES.length}</strong></p>
        <ul class="codex-grid">${VICTORY_ENTRIES.map(v => {
          const count = stats.victoryCounts[v.kind] ?? 0;
          const known = count > 0;
          return `<li class="codex-card${known ? ' is-known is-victory' : ' is-locked'}">
            <div class="codex-art-box">${outcomeSvg(v.kind, known)}</div>
            <div class="codex-content">
              <div class="codex-head">
                <strong>${known ? v.name : '???'}</strong>
                <span class="codex-tag">${known ? `×${count}` : 'Sin descubrir'}</span>
              </div>
              <p>${known ? v.how : `Pista: ${v.hint}`}</p>
              ${known ? `<button type="button" class="codex-replay" data-replay="${v.kind}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 3.2 12.8 8l-8.3 4.8V3.2Z" fill="currentColor"/></svg>Reproducir</button>` : ''}
            </div>
          </li>`;
        }).join('')}</ul>`;
    }
  }

  codexBody?.addEventListener('click', event => {
    const btn = event.target.closest('[data-replay]');
    if (btn) onReplay(btn.dataset.replay);
  });

  for (const btn of codexTabs) {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.codexTab;
      renderCodex();
    });
  }

  statsReset?.addEventListener('click', () => {
    Object.assign(stats, emptyState());
    save(true);
    renderStats();
    renderCodex();
  });

  renderStats();
  renderCodex();

  return {
    addPlayTime(seconds) {
      stats.playTime += seconds;
      save(false);
    },
    addFlowSample(pouredMl, evaporatedMl, spilledMl, temp, foam) {
      if (pouredMl > 0) stats.totalPouredMl += pouredMl;
      if (evaporatedMl > 0) stats.totalEvaporatedMl += evaporatedMl;
      if (spilledMl > 0) stats.totalSpilledMl += spilledMl;
      if (temp > stats.maxTemp) stats.maxTemp = temp;
      if (foam > stats.maxFoam) stats.maxFoam = foam;
      save(false);
    },
    recordEvaluation() { stats.evaluations++; save(true); },
    recordVictory(kind) {
      stats.victories++;
      if (kind) stats.victoryCounts[kind] = (stats.victoryCounts[kind] ?? 0) + 1;
      save(true);
    },
    recordDeath(kind) {
      stats.deaths++;
      if (kind) stats.deathCounts[kind] = (stats.deathCounts[kind] ?? 0) + 1;
      save(true);
    },
    recordChallengeWin(score) {
      stats.challengesWon++;
      if (score > stats.bestScore) stats.bestScore = score;
      save(true);
    },
    recordSpillClean() { stats.spillsCleaned++; save(true); },
    recordBurnLetter() { stats.lettersBurned++; save(true); },
    recordWindowOpen() { stats.windowOpened++; save(true); },
    recordDrainUse() { stats.drainsUsed++; save(true); },
    renderStats,
    renderCodex,
  };
}
