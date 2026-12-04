export const capacity = 250;
export const ambientTemperature = 20;
export const stepSeconds = .02;
export const ingredientIds = ['water', 'dye', 'glycerin', 'reagent'];

const sampleSteps = 10;
const historySeconds = 60;
const maxHistoryRows = 3000;
const vesselCapacity = 20;
const liquidCapacity = 4;
const burnerPower = 320;
const reagentEnergy = 80;
const heatLoss = 5;
const windowHeatLoss = 9;
const foamYield = 1.25;
const foamLifetime = 8;
const glycerinLifetime = 16;
const stirLifetime = 4;
const windowFoamLifetime = 12;
const drainRate = 42;
const wipeRate = 55;

const totalOf = values => values.reduce((sum, value) => sum + value, 0);

export function createMixtureModel() {
  const samples = [];
  const history = [];
  const events = [];
  let volumes;
  let energy;
  let foam;
  let spilled;
  let spilledReagent;
  let steps;
  let remainder;
  let previous;
  let snapshot;
  let stats;
  let revision = 0;

  function read(requested, burner, stirring, draining, wiping, windowOpen) {
    const total = totalOf(volumes);
    const composition = volumes.map(volume => total > 1e-9 ? volume / total : 0);
    const flows = [...requested];
    const inflow = totalOf(flows);
    const drainFlow = draining && total > 1e-6 ? Math.min(drainRate, total / stepSeconds) : 0;
    const remaining = Math.max(0, capacity - total);
    const overflowFlow = Math.max(0, inflow - drainFlow - remaining / stepSeconds);
    const outflow = drainFlow + overflowFlow;
    const netFlow = inflow - outflow;
    const spilling = overflowFlow > 1e-6;
    const wipeFlow = wiping && spilled > 1e-6 ? Math.min(wipeRate, spilled / stepSeconds) : 0;
    const thermalCapacity = vesselCapacity + liquidCapacity * total;
    const rise = energy / thermalCapacity;
    const heater = burner && total > 0 ? burnerPower : 0;
    const reagent = reagentEnergy * flows[3];
    const cooling = -heatLoss * rise;
    const windCooling = windowOpen ? -windowHeatLoss * rise : 0;
    const outflowHeat = -liquidCapacity * rise * outflow;
    const dilution = -liquidCapacity * rise * inflow;
    const production = foamYield * flows[3];
    const naturalDecay = -foam / (foamLifetime + glycerinLifetime * composition[2]);
    const stirDecay = stirring ? -foam / stirLifetime : 0;
    const windFoamDecay = windowOpen ? -foam / windowFoamLifetime : 0;
    const drainFoamDecay = drainFlow > 0 && total > 1e-6 ? -foam * (drainFlow / Math.max(20, total)) * .75 : 0;
    return {
      time: steps * stepSeconds, total, volumes: [...volumes], composition,
      dye: 100 * composition[1], reagentPct: 100 * composition[3],
      temperature: ambientTemperature + rise, energy, foam,
      spilled, spilledReagent, spillDangerous: spilledReagent > 1.0,
      flows, totalFlow: inflow, drainFlow, overflowFlow, netFlow,
      spilling, draining: drainFlow > 1e-6, wiping: wipeFlow > 1e-6,
      burner, stirring, windowOpen, thermalCapacity,
      heatTerms: { heater, reagent, cooling, windCooling, dilution, outflowHeat },
      foamTerms: { production, naturalDecay, stirDecay, windFoamDecay, drainFoamDecay },
      temperatureRate: (heater + reagent + cooling + windCooling + dilution) / thermalCapacity,
      foamRate: production + naturalDecay + stirDecay + windFoamDecay + drainFoamDecay,
    };
  }

  function sample() {
    const s = snapshot;
    samples.push({ time: s.time, total: s.total, temperature: s.temperature, foam: s.foam });
    if (history.length < maxHistoryRows) {
      history.push({
        time: s.time, total: s.total, volumes: [...s.volumes], dye: s.dye,
        temperature: s.temperature, energy: s.energy, foam: s.foam, spilled: s.spilled,
        burner: s.burner ? 1 : 0, stirring: s.stirring ? 1 : 0,
        draining: s.draining ? 1 : 0, windowOpen: s.windowOpen ? 1 : 0,
      });
    }
    const start = s.time - historySeconds;
    if (samples.length > 1 && samples[1].time <= start) samples.shift();
    while (events.length && events[0].time < start) events.shift();
    revision++;
  }

  function rebuild() {
    volumes = ingredientIds.map(() => 0);
    energy = foam = spilled = spilledReagent = steps = remainder = 0;
    samples.length = history.length = events.length = 0;
    stats = { maxTemp: ambientTemperature, maxFoam: 0, maxVolume: 0, totalSpilled: 0, burnerTime: 0, windowTime: 0 };
    previous = snapshot = read(volumes, false, false, false, false, false);
    sample();
  }

  function recordEvents(current) {
    const changes = [];
    for (const [index, flow] of current.flows.entries()) {
      if (Boolean(flow) !== Boolean(previous.flows[index])) {
        changes.push({ kind: 'flow', index, active: flow > 0 });
      }
    }
    if (current.burner !== previous.burner) changes.push({ kind: 'burner', active: current.burner });
    if (current.stirring !== previous.stirring) changes.push({ kind: 'stir', active: current.stirring });
    if (current.draining !== previous.draining) changes.push({ kind: 'drain', active: current.draining });
    if (current.windowOpen !== previous.windowOpen) changes.push({ kind: 'window', active: current.windowOpen });
    if (current.spilling !== previous.spilling) changes.push({ kind: 'spill', active: current.spilling });
    for (const change of changes) events.push({ time: current.time, ...change });
    previous = current;
    return changes.length > 0;
  }

  function exportCsv() {
    const header = 'tiempo_s,volumen_mL,agua_mL,colorante_mL,glicerina_mL,reactivo_mL,colorante_pct,temperatura_C,energia_J,espuma_mL,derramado_mL,fogon,agitacion,drenaje,ventana';
    const rows = history.map(r => [
      r.time.toFixed(2), r.total.toFixed(2),
      r.volumes[0].toFixed(2), r.volumes[1].toFixed(2), r.volumes[2].toFixed(2), r.volumes[3].toFixed(2),
      r.dye.toFixed(2), r.temperature.toFixed(2), r.energy.toFixed(2),
      r.foam.toFixed(2), r.spilled.toFixed(2),
      r.burner, r.stirring, r.draining, r.windowOpen,
    ].join(','));
    return [header, ...rows].join('\n');
  }

  rebuild();
  return {
    get state() { return snapshot; },
    get stats() { return stats; },
    get revision() { return revision; },
    samples,
    history,
    events,
    reset: rebuild,
    exportCsv,
    clearSpill() {
      spilled = 0;
      spilledReagent = 0;
      snapshot = read(snapshot.flows, snapshot.burner, snapshot.stirring, snapshot.draining, false, snapshot.windowOpen);
      revision++;
    },
    advance(seconds, { flows, burner, stirring, draining = false, wiping = false, windowOpen = false }) {
      remainder += seconds;
      const count = Math.floor((remainder + 1e-9) / stepSeconds);
      if (!count) return;
      remainder = Math.max(0, remainder - count * stepSeconds);
      let redraw = false;
      for (let index = 0; index < count; index++) {
        const current = read(flows, burner, stirring, draining, wiping, windowOpen);
        redraw = recordEvents(current) || redraw;
        const outflow = current.drainFlow + current.overflowFlow;
        for (const [ingredient, flow] of current.flows.entries()) {
          volumes[ingredient] = Math.max(
            0,
            volumes[ingredient] + (flow - current.composition[ingredient] * outflow) * stepSeconds
          );
        }
        const nextTotal = totalOf(volumes);
        if (nextTotal > capacity) {
          const scale = capacity / nextTotal;
          for (let i = 0; i < volumes.length; i++) volumes[i] *= scale;
        }
        if (current.overflowFlow > 0) {
          const addedSpill = current.overflowFlow * stepSeconds;
          spilled += addedSpill;
          stats.totalSpilled += addedSpill;
          spilledReagent += current.composition[3] * addedSpill;
        }
        if (wiping && spilled > 1e-6) {
          const removed = Math.min(spilled, wipeRate * stepSeconds);
          const frac = spilledReagent / spilled;
          spilled = Math.max(0, spilled - removed);
          spilledReagent = Math.max(0, spilledReagent - removed * frac);
          if (spilled < .05) spilled = spilledReagent = 0;
        }
        const { heater, reagent, cooling, windCooling, outflowHeat } = current.heatTerms;
        energy = Math.max(0, energy + (heater + reagent + cooling + windCooling + outflowHeat) * stepSeconds);
        foam = nextTotal < .1 ? 0 : Math.max(0, foam + current.foamRate * stepSeconds);
        if (current.burner && nextTotal > 0) stats.burnerTime += stepSeconds;
        if (current.windowOpen) stats.windowTime += stepSeconds;
        stats.maxVolume = Math.max(stats.maxVolume, nextTotal);
        stats.maxFoam = Math.max(stats.maxFoam, foam);
        stats.maxTemp = Math.max(stats.maxTemp, ambientTemperature + energy / (vesselCapacity + liquidCapacity * nextTotal));
        steps++;
        if (steps % sampleSteps === 0) {
          snapshot = read(flows, burner, stirring, draining, wiping, windowOpen);
          sample();
        }
      }
      snapshot = read(flows, burner, stirring, draining, wiping, windowOpen);
      redraw = recordEvents(snapshot) || redraw;
      if (redraw) revision++;
    },
  };
}
