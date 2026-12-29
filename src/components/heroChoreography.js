export const HERO_TIMING = {
  intro: 1.4,
  cycle: 4,
  activation: 0.2,
  travel: 0.9,
  response: 0.65,
  decay: 0.75,
};

const DESKTOP_ROUTES = ['nmos', 'st2110', 'ndi', 'dante'];
const MOBILE_ROUTES = ['nmos', 'dante'];

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const smoothstep = (value) => {
  const x = clamp01(value);
  return x * x * (3 - 2 * x);
};

export const getHeroChoreography = (elapsed, { mobile = false, reduced = false } = {}) => {
  const introRaw = reduced ? 1 : clamp01(elapsed / HERO_TIMING.intro);
  const state = {
    phase: reduced ? 'idle' : 'intro',
    routeId: null,
    eventIndex: 0,
    introRaw,
    intro: 1 - ((1 - introRaw) ** 4),
    introPosition: -0.2 + introRaw * 1.4,
    introStrength: reduced ? 0 : Math.sin(introRaw * Math.PI) * 0.85,
    nodeStrength: 0,
    travelProgress: 0,
    travelOpacity: 0,
    signalProgress: 0,
    signalStrength: 0,
    haloStrength: 0,
  };

  if (reduced || introRaw < 1) return state;

  const routes = mobile ? MOBILE_ROUTES : DESKTOP_ROUTES;
  const sequenceTime = Math.max(0, elapsed - HERO_TIMING.intro);
  const eventIndex = Math.floor(sequenceTime / HERO_TIMING.cycle);
  const time = sequenceTime % HERO_TIMING.cycle;
  const travelStart = HERO_TIMING.activation;
  const arrival = travelStart + HERO_TIMING.travel;
  const responseEnd = arrival + HERO_TIMING.response;
  const decayEnd = responseEnd + HERO_TIMING.decay;

  state.eventIndex = eventIndex;
  state.routeId = routes[eventIndex % routes.length];

  if (time < travelStart) {
    state.phase = 'activation';
    state.nodeStrength = smoothstep(time / travelStart);
  } else if (time < arrival) {
    state.phase = 'travel';
    state.nodeStrength = 1;
    state.travelProgress = clamp01((time - travelStart) / HERO_TIMING.travel);
    state.travelOpacity = 1;
  } else if (time < arrival + 0.15) {
    state.phase = 'arrival';
    state.nodeStrength = 1;
    state.travelProgress = 1;
    state.travelOpacity = 1 - smoothstep((time - arrival) / 0.15);
    state.signalStrength = 1;
    state.haloStrength = 1;
  }

  if (time >= arrival && time < responseEnd) {
    if (time >= arrival + 0.15) state.phase = 'response';
    state.nodeStrength = 1 - smoothstep((time - arrival) / 0.8);
    state.signalProgress = smoothstep((time - arrival) / HERO_TIMING.response);
    state.signalStrength = 1;
    state.haloStrength = 1;
  } else if (time >= responseEnd && time < decayEnd) {
    state.phase = 'decay';
    state.signalProgress = 1;
    state.signalStrength = 1 - smoothstep((time - responseEnd) / HERO_TIMING.decay);
    state.haloStrength = state.signalStrength;
  } else if (time >= decayEnd) {
    state.phase = 'idle';
  }

  return state;
};
