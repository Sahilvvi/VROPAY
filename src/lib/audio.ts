/**
 * AmbientAudio — a fully procedural WebAudio soundscape.
 * No audio files: a slowly-breathing harmonic drone, filtered wind,
 * and occasional temple-bell strikes. The drone's root note glides
 * to a new tone for every chapter, crossfading the music with the story.
 */

export class AmbientAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private droneGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private bellTimer: ReturnType<typeof setTimeout> | null = null;
  private currentNote = 110;
  private running = false;
  private bellMin = 9;
  private bellMax = 20;

  get isRunning() {
    return this.running;
  }

  /** Must be called from a user gesture. */
  start() {
    if (this.running) return;
    const AC: typeof AudioContext | undefined =
      typeof window !== "undefined"
        ? window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        : undefined;
    if (!AC) return;

    const ctx = new AC();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    this.master = master;

    // ---- drone: root + fifth + octave, gently detuned ----
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.16;
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.value = 640;
    droneFilter.Q.value = 0.4;
    droneGain.connect(droneFilter);
    droneFilter.connect(master);
    this.droneGain = droneGain;

    const ratios = [1, 1.5, 2, 1.002, 0.501];
    const gains = [0.5, 0.22, 0.14, 0.3, 0.25];
    ratios.forEach((ratio, i) => {
      const osc = ctx.createOscillator();
      osc.type = i < 3 ? "sine" : "triangle";
      osc.frequency.value = this.currentNote * ratio;
      const g = ctx.createGain();
      g.gain.value = gains[i];
      osc.connect(g);
      g.connect(droneGain);
      osc.start();
      this.droneOscs.push(osc);
    });

    // slow amplitude "breathing"
    const breath = ctx.createOscillator();
    breath.frequency.value = 0.06;
    const breathDepth = ctx.createGain();
    breathDepth.gain.value = 0.05;
    breath.connect(breathDepth);
    breathDepth.connect(droneGain.gain);
    breath.start();

    // ---- wind: filtered noise with a wandering bandpass ----
    const noiseLen = 4 * ctx.sampleRate;
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < noiseLen; i++) {
      // cheap pink-ish noise via one-pole lowpass of white noise
      const white = Math.random() * 2 - 1;
      last = last * 0.97 + white * 0.03;
      data[i] = last * 3.2;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    noise.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.value = 320;
    windFilter.Q.value = 0.6;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.05;
    noise.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    noise.start();
    this.windFilter = windFilter;
    this.windGain = windGain;

    const gust = ctx.createOscillator();
    gust.frequency.value = 0.045;
    const gustDepth = ctx.createGain();
    gustDepth.gain.value = 140;
    gust.connect(gustDepth);
    gustDepth.connect(windFilter.frequency);
    gust.start();

    // ---- occasional temple bell ----
    const scheduleBell = () => {
      const delay = (this.bellMin + Math.random() * (this.bellMax - this.bellMin)) * 1000;
      this.bellTimer = setTimeout(() => {
        this.strikeBell();
        scheduleBell();
      }, delay);
    };
    scheduleBell();

    master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 3.5);
    this.running = true;
  }

  private strikeBell() {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const base = this.currentNote * 4 * (Math.random() > 0.5 ? 1.5 : 2);
    const partials = [1, 2.76, 5.4];
    const t0 = ctx.currentTime;
    partials.forEach((p, i) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = base * p;
      const g = ctx.createGain();
      const peak = 0.055 / (i + 1);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 6 - i);
      osc.connect(g);
      g.connect(master);
      osc.start(t0);
      osc.stop(t0 + 6);
    });
  }

  /** Glide the drone to a new root note (crossfades music between scenes). */
  setNote(freq: number) {
    if (!this.ctx || Math.abs(freq - this.currentNote) < 0.01) return;
    this.currentNote = freq;
    const t = this.ctx.currentTime;
    const ratios = [1, 1.5, 2, 1.002, 0.501];
    this.droneOscs.forEach((osc, i) => {
      osc.frequency.cancelScheduledValues(t);
      osc.frequency.setTargetAtTime(freq * ratios[i], t, 2.4);
    });
  }

  /** Shape the soundscape to the current world: wind level, bell cadence. */
  setProfile(profile: { wind: number; bellMin: number; bellMax: number }) {
    this.bellMin = profile.bellMin;
    this.bellMax = profile.bellMax;
    if (this.ctx && this.windGain) {
      this.windGain.gain.setTargetAtTime(profile.wind, this.ctx.currentTime, 2.0);
    }
  }

  setMuted(muted: boolean) {
    if (!this.ctx || !this.master) return;
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(muted ? 0 : 0.9, t, 0.6);
  }

  dispose() {
    if (this.bellTimer) clearTimeout(this.bellTimer);
    this.ctx?.close();
    this.ctx = null;
    this.running = false;
  }
}

export const ambientAudio = new AmbientAudio();
