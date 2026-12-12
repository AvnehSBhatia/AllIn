/**
 * Ambient lounge music, made in the browser with the Web Audio API, so the invitation ships
 * without an audio file and without licensing questions.
 *
 * Eight bars in E-flat at a slow swing: Rhodes-style electric piano (FM, with stereo tremolo),
 * upright-ish bass, brushes, an occasional vibraphone line and a little vinyl crackle, all
 * through a soft reverb. To use a real track instead, set `audio.src` in src/config.ts.
 */

const BPM = 72;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const SWING = 2 / 3;

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

interface Chord {
  beats: number;
  root: number;
  voicing: number[];
  /** pitch classes the vibes may choose from */
  scale: number[];
}

// | Ebmaj9 | Cm9 | Fm9 | Bb13 | Ebmaj9 | Abmaj9 | Gm9  C7b9 | Fm9  Bb13 |
const FORM: Chord[][] = [
  [{ beats: 4, root: 39, voicing: [55, 58, 62, 65], scale: [3, 5, 7, 10, 0, 2] }],
  [{ beats: 4, root: 36, voicing: [51, 55, 58, 62], scale: [0, 3, 5, 7, 10, 2] }],
  [{ beats: 4, root: 41, voicing: [56, 60, 63, 67], scale: [5, 7, 8, 0, 3] }],
  [{ beats: 4, root: 34, voicing: [56, 60, 62, 67], scale: [10, 0, 2, 5, 7, 8] }],
  [{ beats: 4, root: 39, voicing: [55, 58, 62, 65], scale: [3, 5, 7, 10, 0, 2] }],
  [{ beats: 4, root: 44, voicing: [55, 58, 60, 63], scale: [8, 10, 0, 3, 7] }],
  [
    { beats: 2, root: 43, voicing: [53, 57, 58, 62], scale: [7, 10, 0, 2, 5] },
    { beats: 2, root: 36, voicing: [52, 58, 61, 67], scale: [4, 7, 10, 1] },
  ],
  [
    { beats: 2, root: 41, voicing: [56, 60, 63, 67], scale: [5, 7, 8, 0, 3] },
    { beats: 2, root: 34, voicing: [56, 60, 62, 67], scale: [10, 0, 2, 5, 7, 8] },
  ],
];

const COMP_4: { at: number; len: number; vel: number }[][] = [
  [{ at: 0, len: 3.7, vel: 0.9 }],
  [
    { at: 0, len: 1.4, vel: 0.85 },
    { at: 1 + SWING, len: 2.1, vel: 0.7 },
  ],
  [
    { at: 0, len: 2.2, vel: 0.85 },
    { at: 2 + SWING, len: 1.2, vel: 0.6 },
  ],
];

const MELODY_DENSITY = [0.28, 0.38, 0.3, 0.08, 0.3, 0.4, 0.32, 0.04];

/** Schedules the music onto any audio context (real-time or offline). */
export class LoungeEngine {
  private bus: GainNode;
  private epIn: GainNode;
  private vibesIn: GainNode;
  private drums: GainNode;
  private noise: AudioBuffer;
  private crackle: AudioBuffer;
  private crackleSource: AudioBufferSourceNode | null = null;
  private lfos: OscillatorNode[] = [];
  private melodyIndex = 6;
  private out: GainNode;
  readonly ctx: BaseAudioContext;

  constructor(ctx: BaseAudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.noise = this.makeNoise(1.5);
    this.crackle = this.makeCrackle(4);

    // ── shared chain: bus → (dry + reverb) → compressor → destination
    this.bus = ctx.createGain();
    this.bus.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.knee.value = 18;
    comp.ratio.value = 3;
    comp.attack.value = 0.01;
    comp.release.value = 0.3;
    const master = ctx.createGain();
    master.gain.value = 0.9;
    const reverb = ctx.createConvolver();
    reverb.buffer = this.makeImpulse(2.6);
    const wet = ctx.createGain();
    wet.gain.value = 0.32;
    this.bus.connect(comp);
    this.bus.connect(reverb).connect(wet).connect(comp);
    comp.connect(master).connect(destination);
    this.out = master;

    // ── electric piano: stereo tremolo, warm low-pass
    this.epIn = ctx.createGain();
    const pan = ctx.createStereoPanner();
    const panLfo = this.lfo(3.1, 0.42, pan.pan);
    const epTone = ctx.createBiquadFilter();
    epTone.type = "lowpass";
    epTone.frequency.value = 2600;
    epTone.Q.value = 0.4;
    this.epIn.connect(pan).connect(epTone).connect(this.bus);

    // ── vibraphone: motor tremolo and a dotted-eighth echo
    this.vibesIn = ctx.createGain();
    const trem = ctx.createGain();
    trem.gain.value = 0.8;
    const tremLfo = this.lfo(5.4, 0.2, trem.gain);
    const echo = ctx.createDelay(2);
    echo.delayTime.value = BEAT * 0.75;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.28;
    const echoOut = ctx.createGain();
    echoOut.gain.value = 0.35;
    const vibesPan = ctx.createStereoPanner();
    vibesPan.pan.value = 0.25;
    this.vibesIn.connect(trem).connect(vibesPan).connect(this.bus);
    trem.connect(echo);
    echo.connect(feedback).connect(echo);
    echo.connect(echoOut).connect(this.bus);

    // ── brushes
    this.drums = ctx.createGain();
    const drumPan = ctx.createStereoPanner();
    drumPan.pan.value = -0.2;
    this.drums.connect(drumPan).connect(this.bus);

    this.lfos.push(panLfo, tremLfo);
  }

  /** Fades the band in at time t. */
  begin(t: number, fade = 1.6) {
    for (const o of this.lfos) {
      try {
        o.start(t);
      } catch {
        /* already running */
      }
    }
    const g = this.bus.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(Math.max(g.value, 0.0001), t);
    g.linearRampToValueAtTime(0.85, t + fade);

    const src = this.ctx.createBufferSource();
    src.buffer = this.crackle;
    src.loop = true;
    const tone = this.ctx.createBiquadFilter();
    tone.type = "bandpass";
    tone.frequency.value = 2200;
    tone.Q.value = 0.5;
    const level = this.ctx.createGain();
    level.gain.value = 0.55;
    src.connect(tone).connect(level).connect(this.bus);
    src.start(t);
    this.crackleSource = src;
  }

  /** Fades out and silences everything already scheduled. */
  end(t: number, fade = 0.6) {
    const g = this.bus.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + fade);
    this.crackleSource?.stop(t + fade + 0.05);
    this.crackleSource = null;
    for (const o of this.lfos) {
      try {
        o.stop(t + fade + 0.05);
      } catch {
        /* never started */
      }
    }
  }

  /** Unhooks the band from the speakers once it has faded out. */
  dispose() {
    this.out.disconnect();
  }

  scheduleBar(index: number, t: number) {
    const bar = FORM[index % FORM.length];
    const next = FORM[(index + 1) % FORM.length][0];
    let beat = 0;
    bar.forEach((chord, ci) => {
      const ct = t + beat * BEAT;
      const following = bar[ci + 1] ?? next;
      this.comp(chord, ct);
      this.bassLine(chord, following, ct);
      beat += chord.beats;
    });
    this.brushes(t);
    this.melody(index, t);
  }

  // ───────────────────────── parts

  private comp(chord: Chord, t: number) {
    const pattern = chord.beats === 4 ? COMP_4[Math.floor(Math.random() * COMP_4.length)] : [{ at: 0, len: 1.85, vel: 0.85 }];
    for (const hit of pattern) {
      const start = t + hit.at * BEAT + rand(0, 0.012);
      chord.voicing.forEach((m, i) => {
        // a gentle roll from the bottom note up
        this.ep(m, start + i * rand(0.008, 0.02), hit.len * BEAT, hit.vel * rand(0.85, 1));
      });
    }
  }

  private bassLine(chord: Chord, following: Chord, t: number) {
    this.bass(chord.root, t, BEAT * 1.7, 1);
    if (chord.beats === 4) {
      const fifth = chord.root + 7 > 50 ? chord.root - 5 : chord.root + 7;
      this.bass(fifth, t + 2 * BEAT, BEAT * 1.2, 0.85);
      if (Math.random() < 0.55) {
        const approach = following.root + (Math.random() < 0.5 ? 1 : -1);
        this.bass(approach, t + (3 + SWING) * BEAT, BEAT * 0.3, 0.7);
      }
    }
  }

  private brushes(t: number) {
    for (let b = 0; b < 4; b++) {
      this.swish(t + b * BEAT + rand(-0.01, 0.01), b % 2 === 0 ? 0.9 : 0.7);
      if (b % 2 === 1) this.tap(t + b * BEAT, 1);
      if (Math.random() < 0.45) this.tap(t + (b + SWING) * BEAT, 0.45);
    }
  }

  private melody(index: number, t: number) {
    const density = MELODY_DENSITY[index % MELODY_DENSITY.length];
    const bar = FORM[index % FORM.length];
    let played = 0;
    for (let slot = 0; slot < 8 && played < 4; slot++) {
      if (Math.random() > density) continue;
      const beatPos = Math.floor(slot / 2) + (slot % 2 ? SWING : 0);
      let acc = 0;
      const chord = bar.find((c) => (acc += c.beats) > beatPos) ?? bar[0];
      const notes: number[] = [];
      for (let m = 67; m <= 84; m++) if (chord.scale.includes(m % 12)) notes.push(m);
      const step = Math.round(rand(-2, 2));
      this.melodyIndex = Math.max(0, Math.min(notes.length - 1, Math.min(this.melodyIndex, notes.length - 1) + step));
      this.vibes(notes[this.melodyIndex], t + beatPos * BEAT + rand(0, 0.02), rand(0.55, 0.85));
      played++;
    }
  }

  // ───────────────────────── voices

  private ep(midi: number, t: number, len: number, vel: number) {
    const c = this.ctx;
    const f = mtof(midi);
    const carrier = c.createOscillator();
    carrier.frequency.value = f;

    // body: 1:1 modulator whose index settles quickly (the "bark" fades into a round tone)
    const body = c.createOscillator();
    body.frequency.value = f;
    const bodyDepth = c.createGain();
    bodyDepth.gain.setValueAtTime(f * 1.3 * vel, t);
    bodyDepth.gain.exponentialRampToValueAtTime(f * 0.12, t + 1.2);
    body.connect(bodyDepth).connect(carrier.frequency);

    // tine: a high, very short modulator for the bell-like strike
    const tine = c.createOscillator();
    tine.frequency.value = f * 14;
    const tineDepth = c.createGain();
    tineDepth.gain.setValueAtTime(f * 2.2 * vel, t);
    tineDepth.gain.exponentialRampToValueAtTime(0.5, t + 0.08);
    tine.connect(tineDepth).connect(carrier.frequency);

    const amp = c.createGain();
    const peak = 0.085 * vel;
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(peak, t + 0.006);
    amp.gain.setTargetAtTime(peak * 0.28, t + 0.006, 0.55);
    amp.gain.setTargetAtTime(0, t + len, 0.22);
    carrier.connect(amp).connect(this.epIn);

    const stop = t + len + 1.4;
    for (const o of [carrier, body, tine]) {
      o.start(t);
      o.stop(stop);
    }
  }

  private bass(midi: number, t: number, len: number, vel: number) {
    const c = this.ctx;
    const f = mtof(midi);
    const sine = c.createOscillator();
    sine.frequency.value = f;
    const tri = c.createOscillator();
    tri.type = "triangle";
    tri.frequency.value = f * 2;
    const triLevel = c.createGain();
    triLevel.gain.value = 0.28;
    const tone = c.createBiquadFilter();
    tone.type = "lowpass";
    tone.Q.value = 0.8;
    tone.frequency.setValueAtTime(1100, t);
    tone.frequency.exponentialRampToValueAtTime(420, t + 0.35);
    const amp = c.createGain();
    const peak = 0.34 * vel;
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(peak, t + 0.012);
    amp.gain.setTargetAtTime(peak * 0.35, t + 0.012, 0.3);
    amp.gain.setTargetAtTime(0, t + len, 0.09);
    sine.connect(tone);
    tri.connect(triLevel).connect(tone);
    tone.connect(amp).connect(this.bus);
    for (const o of [sine, tri]) {
      o.start(t);
      o.stop(t + len + 0.6);
    }
  }

  private vibes(midi: number, t: number, vel: number) {
    const c = this.ctx;
    const f = mtof(midi);
    const fundamental = c.createOscillator();
    fundamental.frequency.value = f;
    const overtone = c.createOscillator();
    overtone.frequency.value = f * 4;
    const overtoneAmp = c.createGain();
    overtoneAmp.gain.setValueAtTime(0.18 * vel, t);
    overtoneAmp.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    const amp = c.createGain();
    const peak = 0.05 * vel;
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(peak, t + 0.004);
    amp.gain.setTargetAtTime(0, t + 0.004, 0.9);
    fundamental.connect(amp);
    overtone.connect(overtoneAmp).connect(amp);
    amp.connect(this.vibesIn);
    for (const o of [fundamental, overtone]) {
      o.start(t);
      o.stop(t + 4.5);
    }
  }

  private noiseHit(t: number, opts: { type: BiquadFilterType; freq: number; q: number; attack: number; peak: number; decay: number; len: number }) {
    const c = this.ctx;
    const src = c.createBufferSource();
    src.buffer = this.noise;
    const filter = c.createBiquadFilter();
    filter.type = opts.type;
    filter.frequency.value = opts.freq;
    filter.Q.value = opts.q;
    const amp = c.createGain();
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(opts.peak, t + opts.attack);
    amp.gain.setTargetAtTime(0, t + opts.attack, opts.decay);
    src.connect(filter).connect(amp).connect(this.drums);
    src.start(t, rand(0, this.noise.duration - opts.len - 0.05));
    src.stop(t + opts.len);
  }

  private swish(t: number, vel: number) {
    this.noiseHit(t, { type: "bandpass", freq: rand(2800, 4200), q: 0.6, attack: 0.09, peak: 0.022 * vel, decay: 0.12, len: 0.6 });
  }

  private tap(t: number, vel: number) {
    this.noiseHit(t, { type: "highpass", freq: 4200, q: 0.5, attack: 0.002, peak: 0.05 * vel, decay: 0.045, len: 0.3 });
  }

  // ───────────────────────── buffers

  private lfo(freq: number, depth: number, target: AudioParam) {
    const osc = this.ctx.createOscillator();
    osc.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.value = depth;
    osc.connect(gain).connect(target);
    return osc;
  }

  private makeNoise(seconds: number) {
    const rate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, Math.floor(rate * seconds), rate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  private makeCrackle(seconds: number) {
    const rate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, Math.floor(rate * seconds), rate);
    const data = buffer.getChannelData(0);
    let pop = 0;
    for (let i = 0; i < data.length; i++) {
      if (Math.random() < 0.00022) pop = rand(0.08, 0.35) * (Math.random() < 0.5 ? -1 : 1);
      if (Math.random() < 0.000012) pop = rand(0.4, 0.6);
      data[i] = (Math.random() * 2 - 1) * 0.0035 + pop;
      pop *= 0.82;
    }
    return buffer;
  }

  private makeImpulse(seconds: number) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const buffer = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let smooth = 0;
      for (let i = 0; i < length; i++) {
        // low-passed noise with an exponential tail: a dark, velvety room
        smooth = smooth * 0.6 + (Math.random() * 2 - 1) * 0.4;
        data[i] = smooth * Math.pow(1 - i / length, 2.6);
      }
    }
    return buffer;
  }
}

// ───────────────────────── real-time players

export interface Ambience {
  play(): Promise<void>;
  pause(): void;
}

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };
type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

function newContext() {
  const Ctor = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
  if (!Ctor) throw new Error("Web Audio is not supported");
  // iOS: play even when the ringer switch is set to silent
  const nav = navigator as AudioSessionNavigator;
  if (nav.audioSession) {
    try {
      nav.audioSession.type = "playback";
    } catch {
      /* older Safari */
    }
  }
  return new Ctor();
}

/** The generated lounge loop. */
export class LoungeAmbience implements Ambience {
  private ctx: AudioContext | null = null;
  private engine: LoungeEngine | null = null;
  private timer = 0;
  private bar = 0;
  private nextBar = 0;
  private suspendTimer = 0;

  async play() {
    if (!this.ctx) this.ctx = newContext();
    const ctx = this.ctx;
    clearTimeout(this.suspendTimer);
    await ctx.resume();
    // a fresh band each time, so notes scheduled before a pause never play late
    this.engine = new LoungeEngine(ctx, ctx.destination);
    this.engine.begin(ctx.currentTime + 0.05);
    this.nextBar = ctx.currentTime + 0.1;
    this.tick();
    clearInterval(this.timer);
    this.timer = window.setInterval(() => this.tick(), 200);
  }

  pause() {
    clearInterval(this.timer);
    this.timer = 0;
    const ctx = this.ctx;
    if (!ctx || !this.engine) return;
    const engine = this.engine;
    engine.end(ctx.currentTime);
    this.engine = null;
    this.suspendTimer = window.setTimeout(() => {
      engine.dispose();
      void ctx.suspend();
    }, 800);
  }

  private tick() {
    const ctx = this.ctx;
    if (!ctx || !this.engine) return;
    if (this.nextBar < ctx.currentTime) this.nextBar = ctx.currentTime + 0.05;
    while (this.nextBar < ctx.currentTime + 1.5) {
      this.engine.scheduleBar(this.bar, this.nextBar);
      this.nextBar += BAR;
      this.bar++;
    }
  }
}

/** A track supplied in the config, faded through Web Audio (iOS ignores element volume). */
export class FileAmbience implements Ambience {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private el: HTMLAudioElement;

  constructor(src: string) {
    this.el = new Audio(src);
    this.el.loop = true;
    this.el.preload = "none";
    this.el.crossOrigin = "anonymous";
  }

  async play() {
    if (!this.ctx) {
      this.ctx = newContext();
      this.gain = this.ctx.createGain();
      this.gain.gain.value = 0;
      this.ctx.createMediaElementSource(this.el).connect(this.gain).connect(this.ctx.destination);
    }
    await this.ctx.resume();
    await this.el.play();
    const g = this.gain!.gain;
    const now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0.8, now + 1.5);
  }

  pause() {
    if (!this.ctx || !this.gain) return;
    const g = this.gain.gain;
    const now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0, now + 0.6);
    window.setTimeout(() => this.el.pause(), 650);
  }
}
