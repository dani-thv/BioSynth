export const capacity = 250;
export const ambientTemperature = 20;
export const stepSeconds = .02;
export const ingredientIds = ['water', 'dye', 'glycerin', 'reagent'];

const sampleSteps = 10;
const historySeconds = 60;
const vesselCapacity = 20;
const liquidCapacity = 4;
const burnerPower = 320;
const reagentEnergy = 80;
const heatLoss = 5;
const foamYield = 1.25;
const foamLifetime = 8;
const glycerinLifetime = 16;
const stirLifetime = 4;
const drainRate = 42;
const wipeRate = 55;

const totalOf = values => values.reduce((sum, value) => sum + value, 0);

export function createMixtureModel() {
  const samples = [];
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
  let revision = 0;

  function read(requested, burner, stirring, draining, wiping) {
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
    const outflowHeat = -liquidCapacity * rise * outflow;
    const dilution = -liquidCapacity * rise * inflow;
    const production = foamYield * flows[3];
    const naturalDecay = -foam / (foamLifetime + glycerinLifetime * composition[2]);
    const stirDecay = stirring ? -foam / stirLifetime : 0;
    const drainFoamDecay = drainFlow > 0 && total > 1e-6 ? -foam * (drainFlow / Math.max(20, total)) * .75 : 0;
    return {
      time: steps * stepSeconds, total, volumes: [...volumes], composition,
      dye: 100 * composition[1], reagentPct: 100 * composition[3],
      temperature: ambientTemperature + rise, energy, foam,
      spilled, spilledReagent, spillDangerous: spilledReagent > 1.0,
      flows, totalFlow: inflow, drainFlow, overflowFlow, netFlow,
      spilling, draining: drainFlow > 1e-6, wiping: wipeFlow > 1e-6,
      burner, stirring, thermalCapacity,
      heatTerms: { heater, reagent, cooling, dilution, outflowHeat },
      foamTerms: { production, naturalDecay, stirDecay, drainFoamDecay },
      temperatureRate: (heater + reagent + cooling + dilution) / thermalCapacity,
      foamRate: production + naturalDecay + stirDecay + drainFoamDecay,
    };
  }

  function sample() {
    const { time, total, temperature, foam } = snapshot;
    samples.push({ time, total, temperature, foam });
    const start = time - historySeconds;
    if (samples.length > 1 && samples[1].time <= start) samples.shift();
    while (events.length && events[0].time < start) events.shift();
    revision++;
  }

  function rebuild() {
    volumes = ingredientIds.map(() => 0);
    energy = foam = spilled = spilledReagent = steps = remainder = 0;
    samples.length = events.length = 0;
    previous = snapshot = read(volumes, false, false, false, false);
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
    if (current.spilling !== previous.spilling) changes.push({ kind: 'spill', active: current.spilling });
    for (const change of changes) events.push({ time: current.time, ...change });
    previous = current;
    return changes.length > 0;
  }

  rebuild();
  return {
    get state() { return snapshot; },
    get revision() { return revision; },
    samples,
    events,
    reset: rebuild,
    clearSpill() {
      spilled = 0;
      spilledReagent = 0;
      snapshot = read(snapshot.flows, snapshot.burner, snapshot.stirring, snapshot.draining, false);
      revision++;
    },
    advance(seconds, { flows, burner, stirring, draining = false, wiping = false }) {
      remainder += seconds;
      const count = Math.floor((remainder + 1e-9) / stepSeconds);
      if (!count) return;
      remainder = Math.max(0, remainder - count * stepSeconds);
      let redraw = false;
      for (let index = 0; index < count; index++) {
        const current = read(flows, burner, stirring, draining, wiping);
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
          spilled += current.overflowFlow * stepSeconds;
          spilledReagent += current.composition[3] * current.overflowFlow * stepSeconds;
        }
        if (wiping && spilled > 1e-6) {
          const removed = Math.min(spilled, wipeRate * stepSeconds);
          const frac = spilledReagent / spilled;
          spilled = Math.max(0, spilled - removed);
          spilledReagent = Math.max(0, spilledReagent - removed * frac);
          if (spilled < .05) spilled = spilledReagent = 0;
        }
        const { heater, reagent, cooling, outflowHeat } = current.heatTerms;
        energy = Math.max(0, energy + (heater + reagent + cooling + outflowHeat) * stepSeconds);
        foam = nextTotal < .1 ? 0 : Math.max(0, foam + current.foamRate * stepSeconds);
        steps++;
        if (steps % sampleSteps === 0) {
          snapshot = read(flows, burner, stirring, draining, wiping);
          sample();
        }
      }
      snapshot = read(flows, burner, stirring, draining, wiping);
      redraw = recordEvents(snapshot) || redraw;
      if (redraw) revision++;
    },
  };
}
