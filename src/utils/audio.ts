/**
 * Lightweight procedural Web Audio API synthesizer for micro-UI cinema SFX.
 * Zero external MP3 dependencies.
 * Native audio for intro-enter.mp4 is handled directly by the <video> element.
 */

let sharedCtx: AudioContext | null = null;
let shutterAudio: HTMLAudioElement | null = null;

/** Preload mechanical 35mm shutter release SFX for zero-latency playback on CLICK TO FOCUS */
export function preloadFocusShutter(): void {
  if (typeof window === 'undefined' || shutterAudio) return;
  const audio = new Audio('/audio/shutter-focus.mp3');
  audio.preload = 'auto';
  audio.volume = 0.72;
  shutterAudio = audio;
}

/** Plays the real 35mm camera shutter click when entering the second intro video */
export function playFocusShutter(enabled: boolean): void {
  if (!enabled || typeof window === 'undefined') return;
  if (!shutterAudio) {
    preloadFocusShutter();
  }
  if (!shutterAudio) return;
  try {
    shutterAudio.currentTime = 0;
    shutterAudio.volume = 0.72;
    void shutterAudio.play().catch(() => {
      // Ignore autoplay restriction if blocked
    });
  } catch {
    // Ignore playback error
  }
}

function getAudioContext(requireGesture = false): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (
    requireGesture &&
    'userActivation' in navigator &&
    !(navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation
      ?.hasBeenActive
  ) {
    return null;
  }
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {
      // Ignore autoplay restriction until next user gesture
    });
  }
  return sharedCtx;
}

/** Crisp mechanical aperture tick on subtle hover / frame focus */
export function playHoverTick(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext(true);
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(2150, now);
  osc.frequency.exponentialRampToValueAtTime(780, now + 0.018);

  filter.type = 'highpass';
  filter.frequency.setValueAtTime(900, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.032, now + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.026);
}

/** Tactile mechanical toggle click for Director's Cut / Audio / Language switch */
export function playSwitchClick(enabled: boolean, isActivating = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Metallic transient body
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(isActivating ? 920 : 640, now);
  osc1.frequency.exponentialRampToValueAtTime(isActivating ? 1480 : 410, now + 0.024);

  gain1.gain.setValueAtTime(0.0001, now);
  gain1.gain.linearRampToValueAtTime(0.055, now + 0.003);
  gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);

  osc1.connect(gain1);
  gain1.connect(ctx.destination);
  osc1.start(now);
  osc1.stop(now + 0.048);

  // Subtle mechanical detent snap 14ms later
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'square';
  osc2.frequency.setValueAtTime(isActivating ? 2800 : 1900, now + 0.012);
  osc2.frequency.exponentialRampToValueAtTime(520, now + 0.03);

  const lpf = ctx.createBiquadFilter();
  lpf.type = 'bandpass';
  lpf.frequency.setValueAtTime(1800, now + 0.012);
  lpf.Q.setValueAtTime(2.5, now + 0.012);

  gain2.gain.setValueAtTime(0.0001, now + 0.012);
  gain2.gain.linearRampToValueAtTime(0.028, now + 0.014);
  gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

  osc2.connect(lpf);
  lpf.connect(gain2);
  gain2.connect(ctx.destination);
  osc2.start(now + 0.012);
  osc2.stop(now + 0.04);
}

/** Mechanical cinema iris focus lock + soft warm chord (used when procedural fallback plays) */
export function playFallbackIrisChord(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [146.83, 220.0, 293.66, 369.99]; // Warm Dmaj7 cinema pad

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 1.4);
    filter.frequency.exponentialRampToValueAtTime(420, now + 4.2);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.028, now + 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 4.5);
  });
}

/** Authentic wooden cinema clapperboard "CLAP!" */
export function playClapperClap(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // 1. Sharp wood-on-wood impact noise burst
  const bufferSize = Math.floor(ctx.sampleRate * 0.14);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const decay = Math.exp(-i / (ctx.sampleRate * 0.018));
    output[i] = (Math.random() * 2 - 1) * decay;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(1450, now);
  bandpass.Q.setValueAtTime(1.1, now);

  const highShelf = ctx.createBiquadFilter();
  highShelf.type = 'highshelf';
  highShelf.frequency.setValueAtTime(2400, now);
  highShelf.gain.setValueAtTime(4, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.52, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

  noise.connect(bandpass);
  bandpass.connect(highShelf);
  highShelf.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);

  // 2. Hollow wooden slate knock resonance
  const woodOsc = ctx.createOscillator();
  const woodGain = ctx.createGain();
  woodOsc.type = 'triangle';
  woodOsc.frequency.setValueAtTime(430, now);
  woodOsc.frequency.exponentialRampToValueAtTime(195, now + 0.048);

  woodGain.gain.setValueAtTime(0.24, now);
  woodGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

  woodOsc.connect(woodGain);
  woodGain.connect(ctx.destination);
  woodOsc.start(now);
  woodOsc.stop(now + 0.07);

  // 3. Subtle soundstage slapback reflection (38ms)
  const echoNoise = ctx.createBufferSource();
  echoNoise.buffer = noiseBuffer;
  const echoFilter = ctx.createBiquadFilter();
  echoFilter.type = 'lowpass';
  echoFilter.frequency.setValueAtTime(1100, now + 0.038);
  const echoGain = ctx.createGain();
  echoGain.gain.setValueAtTime(0.09, now + 0.038);
  echoGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  echoNoise.connect(echoFilter);
  echoFilter.connect(echoGain);
  echoGain.connect(ctx.destination);
  echoNoise.start(now + 0.038);
}

/* -------------------------------------------------------------------------- */
/*  Continuous 35mm Cinema Ambient Soundscape Engine (Independent Layers)     */
/* -------------------------------------------------------------------------- */

export interface AmbientSoundscapeTargets {
  tapeHissActive: boolean;
  projectorTransportActive: boolean;
  cinematicDroneActive: boolean;
}

interface AmbientGraph {
  ctx: AudioContext;
  tapeGain: GainNode;
  projectorGain: GainNode;
  droneGain: GainNode;
  nodes: AudioNode[];
  sources: AudioScheduledSourceNode[];
}

let ambientGraph: AmbientGraph | null = null;
let desiredTargets: AmbientSoundscapeTargets = {
  tapeHissActive: false,
  projectorTransportActive: false,
  cinematicDroneActive: false,
};
let gestureUnlockBound = false;

const TAPE_HISS_GAIN = 0.036;
const PROJECTOR_CLICKS_GAIN = 0.044;
const CINEMATIC_DRONE_GAIN = 0.048;

function createPinkTapeBuffer(ctx: AudioContext, seconds = 3): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  // Paul Kellet pink noise approximation with gentle tape warmth
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.085;
    b6 = white * 0.115926;

    // Crossfade loop edges slightly for seamless 3-second playback
    const fadeSamples = Math.min(2048, Math.floor(length * 0.05));
    let env = 1;
    if (i < fadeSamples) env = i / fadeSamples;
    else if (i > length - fadeSamples) env = (length - i) / fadeSamples;

    data[i] = Math.tanh(pink * 1.4) * env;
  }

  return buffer;
}

function createProjectorTransportBuffer(ctx: AudioContext, seconds = 2): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  // Subtle 35mm intermittent Geneva-drive mechanical ticks (12 pulses/sec cadence for warm clarity)
  const ticksPerSecond = 12;
  const totalTicks = ticksPerSecond * seconds;
  const stepSamples = Math.floor(length / totalTicks);

  for (let t = 0; t < totalTicks; t++) {
    const start = t * stepSamples;
    const accent = t % 4 === 0 ? 1.0 : 0.68;
    const clickLen = Math.floor(sampleRate * 0.014);

    for (let i = 0; i < clickLen && start + i < length; i++) {
      const timeSec = i / sampleRate;
      const env = Math.exp(-timeSec / 0.0028);
      const metallic =
        Math.sin(2 * Math.PI * 1680 * timeSec) * 0.45 +
        Math.sin(2 * Math.PI * 3420 * timeSec) * 0.25 +
        (Math.random() * 2 - 1) * 0.35;
      data[start + i] += metallic * env * accent * 0.65;
    }

    // Soft sprocket claw secondary tick 22ms later
    const clawOffset = Math.floor(sampleRate * 0.022);
    const clawLen = Math.floor(sampleRate * 0.008);
    for (let i = 0; i < clawLen && start + clawOffset + i < length; i++) {
      const timeSec = i / sampleRate;
      const env = Math.exp(-timeSec / 0.0018);
      data[start + clawOffset + i] += (Math.random() * 2 - 1) * env * 0.28 * accent;
    }
  }

  return buffer;
}

function ensureAmbientGraph(ctx: AudioContext): AmbientGraph {
  if (ambientGraph && ambientGraph.ctx === ctx) {
    return ambientGraph;
  }

  const now = ctx.currentTime;
  const nodes: AudioNode[] = [];
  const sources: AudioScheduledSourceNode[] = [];

  /* Layer 1: Ambient 35mm Analog Tape Hiss */
  const tapeSource = ctx.createBufferSource();
  tapeSource.buffer = createPinkTapeBuffer(ctx, 3);
  tapeSource.loop = true;

  const tapeHpf = ctx.createBiquadFilter();
  tapeHpf.type = 'highpass';
  tapeHpf.frequency.setValueAtTime(360, now);

  const tapeLpf = ctx.createBiquadFilter();
  tapeLpf.type = 'lowpass';
  tapeLpf.frequency.setValueAtTime(4400, now);
  tapeLpf.Q.setValueAtTime(0.7, now);

  // Subtle wow/flutter modulation on tape filter
  const tapeLfo = ctx.createOscillator();
  const tapeLfoGain = ctx.createGain();
  tapeLfo.type = 'sine';
  tapeLfo.frequency.setValueAtTime(0.24, now);
  tapeLfoGain.gain.setValueAtTime(520, now);
  tapeLfo.connect(tapeLfoGain);
  tapeLfoGain.connect(tapeLpf.frequency);

  const tapeGain = ctx.createGain();
  tapeGain.gain.setValueAtTime(0, now);

  tapeSource.connect(tapeHpf);
  tapeHpf.connect(tapeLpf);
  tapeLpf.connect(tapeGain);
  tapeGain.connect(ctx.destination);

  tapeSource.start(now);
  tapeLfo.start(now);
  sources.push(tapeSource, tapeLfo);
  nodes.push(tapeHpf, tapeLpf, tapeLfoGain, tapeGain);

  /* Layer 2: Mechanical 35mm Projector Transport Clicks */
  const projectorSource = ctx.createBufferSource();
  projectorSource.buffer = createProjectorTransportBuffer(ctx, 2);
  projectorSource.loop = true;

  const projectorBandpass = ctx.createBiquadFilter();
  projectorBandpass.type = 'bandpass';
  projectorBandpass.frequency.setValueAtTime(1650, now);
  projectorBandpass.Q.setValueAtTime(0.95, now);

  const projectorGain = ctx.createGain();
  projectorGain.gain.setValueAtTime(0, now);

  projectorSource.connect(projectorBandpass);
  projectorBandpass.connect(projectorGain);
  projectorGain.connect(ctx.destination);

  projectorSource.start(now);
  sources.push(projectorSource);
  nodes.push(projectorBandpass, projectorGain);

  /* Layer 3: Soft Warm Cinematic Drone (D2 + A2 + D3 detuned analog pad) */
  const droneFilter = ctx.createBiquadFilter();
  droneFilter.type = 'lowpass';
  droneFilter.frequency.setValueAtTime(240, now);
  droneFilter.Q.setValueAtTime(1.4, now);

  const droneLfo = ctx.createOscillator();
  const droneLfoGain = ctx.createGain();
  droneLfo.type = 'sine';
  droneLfo.frequency.setValueAtTime(0.075, now);
  droneLfoGain.gain.setValueAtTime(95, now);
  droneLfo.connect(droneLfoGain);
  droneLfoGain.connect(droneFilter.frequency);

  const droneGain = ctx.createGain();
  droneGain.gain.setValueAtTime(0, now);

  const voiceSpecs: Array<{ freq: number; type: OscillatorType; detune: number; level: number }> = [
    { freq: 73.42, type: 'sine', detune: 0, level: 0.55 },
    { freq: 110.0, type: 'triangle', detune: 3.5, level: 0.28 },
    { freq: 146.83, type: 'sine', detune: -4.2, level: 0.22 },
  ];

  for (const spec of voiceSpecs) {
    const osc = ctx.createOscillator();
    const voiceGain = ctx.createGain();
    osc.type = spec.type;
    osc.frequency.setValueAtTime(spec.freq, now);
    osc.detune.setValueAtTime(spec.detune, now);
    voiceGain.gain.setValueAtTime(spec.level, now);
    osc.connect(voiceGain);
    voiceGain.connect(droneFilter);
    osc.start(now);
    sources.push(osc);
    nodes.push(voiceGain);
  }

  droneFilter.connect(droneGain);
  droneGain.connect(ctx.destination);
  droneLfo.start(now);
  sources.push(droneLfo);
  nodes.push(droneFilter, droneLfoGain, droneGain);

  ambientGraph = {
    ctx,
    tapeGain,
    projectorGain,
    droneGain,
    nodes,
    sources,
  };

  return ambientGraph;
}

function applyAmbientGains(graph: AmbientGraph, targets: AmbientSoundscapeTargets): void {
  const now = graph.ctx.currentTime;
  const tau = 0.16;
  graph.tapeGain.gain.setTargetAtTime(targets.tapeHissActive ? TAPE_HISS_GAIN : 0, now, tau);
  graph.projectorGain.gain.setTargetAtTime(
    targets.projectorTransportActive ? PROJECTOR_CLICKS_GAIN : 0,
    now,
    tau,
  );
  graph.droneGain.gain.setTargetAtTime(
    targets.cinematicDroneActive ? CINEMATIC_DRONE_GAIN : 0,
    now,
    tau,
  );
}

function handleFirstUserGesture(): void {
  unbindGestureUnlock();
  const anyWanted =
    desiredTargets.tapeHissActive ||
    desiredTargets.projectorTransportActive ||
    desiredTargets.cinematicDroneActive;
  if (!anyWanted) return;

  const ctx = getAudioContext(false);
  if (!ctx) return;
  const graph = ensureAmbientGraph(ctx);
  applyAmbientGains(graph, desiredTargets);
}

function bindGestureUnlock(): void {
  if (gestureUnlockBound || typeof window === 'undefined') return;
  gestureUnlockBound = true;
  window.addEventListener('pointerdown', handleFirstUserGesture, { passive: true });
  window.addEventListener('keydown', handleFirstUserGesture, { passive: true });
}

function unbindGestureUnlock(): void {
  if (!gestureUnlockBound || typeof window === 'undefined') return;
  gestureUnlockBound = false;
  window.removeEventListener('pointerdown', handleFirstUserGesture);
  window.removeEventListener('keydown', handleFirstUserGesture);
}

/**
 * Synchronizes continuous 35mm ambient audio layers with smooth fades.
 * Respects browser autoplay policies by waiting for the first user gesture before starting AudioContext.
 */
export function syncAmbientAudioLayers(
  targets: AmbientSoundscapeTargets,
  allowImmediateGestureStart = false,
): void {
  desiredTargets = targets;
  if (typeof window === 'undefined') return;

  const anyWanted =
    targets.tapeHissActive ||
    targets.projectorTransportActive ||
    targets.cinematicDroneActive;

  if (!anyWanted) {
    unbindGestureUnlock();
    if (ambientGraph) {
      applyAmbientGains(ambientGraph, targets);
    }
    return;
  }

  const ctx = getAudioContext(!allowImmediateGestureStart);
  if (!ctx) {
    bindGestureUnlock();
    return;
  }

  unbindGestureUnlock();
  const graph = ensureAmbientGraph(ctx);
  applyAmbientGains(graph, targets);
}

/** Disposes continuous ambient oscillators & buffers cleanly on app unmount */
export function disposeAmbientAudioLayers(): void {
  unbindGestureUnlock();
  if (!ambientGraph) return;
  for (const source of ambientGraph.sources) {
    try {
      source.stop();
      source.disconnect();
    } catch {
      // Already stopped
    }
  }
  for (const node of ambientGraph.nodes) {
    try {
      node.disconnect();
    } catch {
      // Ignore disconnect errors
    }
  }
  ambientGraph = null;
}

